import crypto from "crypto";
import path from "path";
import express, { Router, type Request, type Response } from "express";
import { prisma } from "./db";
import { memberForChapter } from "./access";
import { appUrl, forHandSending, renderMessage } from "./messageTemplates";
import { childLabel } from "./childName";
import { isLiving } from "./storyPages";

// A chapter link for anyone in the family, signed in or not (VSB-153). The
// owner makes it on the Send screen; it opens that one chapter's words and
// pictures, nothing else. The passphrase comes after the # in the link, so the
// page sends it here to check, and a wrong one is asked for again.

const router: Router = express.Router();

// Easy to read aloud: two plain words and a number (maple-otter-42).
const WORDS = (
  "acorn amber apple aspen badger basil beach berry birch bloom bluebird breeze brook bubble bunny butter cactus candle canyon cedar cherry cider clover cloud cocoa comet coral cotton cricket daisy dawn dewdrop dolphin dove ember fern finch firefly fjord flower fox garden ginger glow hazel heron hill honey ivy jasmine juniper kettle kite koala lake lantern lemon lilac lily maple meadow melon mint moon moss nest nutmeg oak ocean olive orchid otter owl panda peach pebble pepper pine plum pond poppy puffin quail rabbit rain raven reed river robin rose sage sail seal shell sky snow sparrow spruce star stone sun swan thistle thyme tide tulip turtle valley violet walnut wave willow wren"
).split(" ");
const pick = () => WORDS[crypto.randomInt(WORDS.length)];
export const newPassphrase = () => {
  const a = pick();
  let b = pick();
  while (b === a) b = pick();
  return `${a}-${b}-${crypto.randomInt(10, 100)}`;
};
// Lowercase letters and digits: nothing a phone or a person can get wrong.
const CODE_CHARS = "abcdefghijkmnpqrstuvwxyz23456789";
const newCode = () => Array.from({ length: 12 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join("");
// What people type: case, spaces and stray dashes don't matter.
const normalize = (s: unknown) =>
  String(s ?? "")
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
const same = (a: string, b: string) => {
  const x = Buffer.from(normalize(a));
  const y = Buffer.from(normalize(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export const linkUrl = (link: { code: string; passphrase: string }) => appUrl(`/s/${link.code}#${link.passphrase}`);

const liveLink = (chapterId: string) => prisma.chapterLink.findFirst({ where: { chapterId, turnedOffAt: null }, orderBy: { createdAt: "desc" } });

// --- The owner, from the Send screen ---

async function ownerChapter(req: Request, res: Response) {
  const member = await memberForChapter(req, res, String(req.params.id), { owner: true });
  if (!member) return null;
  if (member.chapter.status !== "published") {
    res.status(400).json({ error: "A chapter can be shared once it's in the book." });
    return null;
  }
  return member;
}

// The message to send yourself: the usual new-chapter words, with this link.
async function linkView(member: NonNullable<Awaited<ReturnType<typeof ownerChapter>>>, link: Awaited<ReturnType<typeof liveLink>>) {
  if (!link) return { link: null };
  const url = linkUrl(link);
  const words = await renderMessage("chapter_ready", {
    child_name: childLabel(member.storybook.child.displayName),
    storybook_title: member.storybook.title,
    chapter_title: member.chapter.title,
    chapter_url: url,
  });
  return {
    link: { url, passphrase: link.passphrase, opened: link.opened, lastOpenedAt: link.lastOpenedAt, createdAt: link.createdAt, message: words ? forHandSending(words) : url },
  };
}

router.get("/chapters/:id/link", async (req, res) => {
  const member = await ownerChapter(req, res);
  if (member) res.json(await linkView(member, await liveLink(member.chapter.id)));
});

// Make the link, or hand back the one that's on. { renew: true } stops the old
// link and makes a new passphrase.
router.post("/chapters/:id/link", async (req, res) => {
  const member = await ownerChapter(req, res);
  if (!member) return;
  const existing = await liveLink(member.chapter.id);
  if (existing && !req.body?.renew) return res.json(await linkView(member, existing));
  if (existing) await prisma.chapterLink.update({ where: { id: existing.id }, data: { turnedOffAt: new Date() } });
  const link = await prisma.chapterLink.create({ data: { chapterId: member.chapter.id, code: newCode(), passphrase: newPassphrase(), createdBy: member.me.id } });
  res.json(await linkView(member, link));
});

router.delete("/chapters/:id/link", async (req, res) => {
  const member = await ownerChapter(req, res);
  if (!member) return;
  await prisma.chapterLink.updateMany({ where: { chapterId: member.chapter.id, turnedOffAt: null }, data: { turnedOffAt: new Date() } });
  res.json({ link: null });
});

// --- Anyone with the link ---

// 10 wrong passphrases from one network for one link in an hour pauses it for an hour there.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_WRONG = 10;
const wrong = new Map<string, { count: number; since: number }>();
const networkOf = (req: Request) => crypto.createHash("sha256").update(`link:${req.get("fly-client-ip") || req.ip || "unknown"}`).digest("hex").slice(0, 24);
const tries = (key: string) => {
  const t = wrong.get(key);
  if (t && Date.now() - t.since > WINDOW_MS) {
    wrong.delete(key);
    return null;
  }
  return t ?? null;
};
setInterval(() => {
  for (const [key, t] of wrong) if (Date.now() - t.since > WINDOW_MS) wrong.delete(key);
}, WINDOW_MS).unref();

// Pictures are served through the link once the passphrase has checked out: a
// short-lived signed cookie for this link, so <img> tags need no passphrase.
const SIGNING_KEY = crypto.randomBytes(32);
const COOKIE_HOURS = 12;
const cookieName = (code: string) => `sb_link_${code}`;
const sign = (code: string, linkId: string, exp: number) => crypto.createHmac("sha256", SIGNING_KEY).update(`${code}.${linkId}.${exp}`).digest("base64url");
const cookieOk = (req: Request, code: string, linkId: string) => {
  const [exp, sig] = String(req.cookies?.[cookieName(code)] ?? "").split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const want = Buffer.from(sign(code, linkId, Number(exp)));
  const got = Buffer.from(sig);
  return want.length === got.length && crypto.timingSafeEqual(want, got);
};

const findLink = (code: string) =>
  /^[A-Za-z0-9_-]{6,20}$/.test(code)
    ? prisma.chapterLink.findUnique({
        where: { code },
        include: {
          chapter: {
            include: {
              pages: { orderBy: { pageNumber: "asc" }, include: { assets: { where: { status: "ready" }, orderBy: { version: "desc" }, take: 1 } } },
              storybook: { include: { child: true } },
            },
          },
        },
      })
    : null;
type FoundLink = NonNullable<Awaited<ReturnType<typeof findLink>>>;

// Why a link doesn't open, in words for whoever tapped it.
const closed = (link: FoundLink | null) =>
  !link ? "missing" : link.turnedOffAt ? "turned_off" : link.chapter.status !== "published" || ["archived", "guest"].includes(link.chapter.storybook.status) ? "missing" : null;

const noIndex = (res: Response) => res.set({ "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" });
const childOf = (link: FoundLink) => childLabel(link.chapter.storybook.child.displayName);

// Before the passphrase: only whose story it is, so the page can ask for it.
router.get("/s/:code", async (req, res) => {
  noIndex(res);
  const link = await findLink(String(req.params.code));
  const why = closed(link);
  if (why) return res.status(why === "turned_off" ? 410 : 404).json({ error: why });
  res.json({ childName: childOf(link!) });
});

// With the passphrase: the chapter's words and pictures. No recordings, no other chapters, no family.
router.post("/s/:code/open", async (req, res) => {
  noIndex(res);
  const code = String(req.params.code);
  const link = await findLink(code);
  const why = closed(link);
  if (why) return res.status(why === "turned_off" ? 410 : 404).json({ error: why });
  const key = `${networkOf(req)}|${code}`;
  const t = tries(key);
  if (t && t.count >= MAX_WRONG) return res.status(429).json({ error: "Too many tries. Try again in an hour." });
  if (!same(String(req.body?.passphrase ?? ""), link!.passphrase)) {
    wrong.set(key, { count: (t?.count ?? 0) + 1, since: t?.since ?? Date.now() });
    return res.status(403).json({ error: "That passphrase doesn't match. Check the link you were sent." });
  }
  wrong.delete(key);
  await prisma.chapterLink.update({ where: { id: link!.id }, data: { opened: { increment: 1 }, lastOpenedAt: new Date() } });
  const exp = Date.now() + COOKIE_HOURS * 3600 * 1000;
  res.cookie(cookieName(code), `${exp}.${sign(code, link!.id, exp)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: `/api/s/${code}`, expires: new Date(exp) });

  const chapter = link!.chapter;
  // A chapter that grows a page per message shows only its published pages (VSB-134).
  const pages = isLiving(chapter.generationSnapshot) ? chapter.pages.filter((p) => p.approvedAt) : chapter.pages;
  res.json({
    code,
    title: chapter.title,
    childName: childOf(link!),
    pages: pages.map((p) => ({
      id: p.id,
      pageNumber: p.pageNumber,
      text: p.text,
      pictureSize: p.pictureSize,
      visibleAction: p.visibleAction,
      image: p.assets[0]?.imagePath ? `api/s/${code}/pictures/${p.pageNumber}` : null,
    })),
  });
});

// Page pictures stay private under /uploads; a linked chapter's are served here.
router.get("/s/:code/pictures/:pageNumber", async (req, res) => {
  noIndex(res);
  const link = await findLink(String(req.params.code));
  if (closed(link) || !cookieOk(req, String(req.params.code), link!.id)) return res.status(404).end();
  const page = link!.chapter.pages.find((p) => p.pageNumber === Number(String(req.params.pageNumber)));
  if (!page || (isLiving(link!.chapter.generationSnapshot) && !page.approvedAt)) return res.status(404).end();
  const image = page.assets[0]?.imagePath;
  if (!image) return res.status(404).end();
  res.set("Cache-Control", "private, max-age=3600").sendFile(path.join(process.cwd(), image));
});

export default router;

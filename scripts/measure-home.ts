// Measures GET /api/storybooks/:id for a 3-year family (150 chapters x 10
// pages, 1,000 memories) on a scratch database. Run from the repo root:
//   npx tsx scripts/measure-home.ts
// Prints on-wire sizes and p50/p99 over 50 interleaved identity, gzip and
// progress requests.
import { execFileSync, spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vambie-measure-"));
process.env.DATABASE_URL = `file:${path.join(dir, "measure.db")}`;
execFileSync("npx", ["prisma", "migrate", "deploy"], { env: process.env, stdio: "ignore" });
const { prisma } = await import("../server/db");

const user = await prisma.user.create({ data: { name: "Parent", phone: "+15555550199" } });
const token = crypto.randomBytes(32).toString("hex");
await prisma.session.create({ data: { userId: user.id, token, expiresAt: new Date(Date.now() + 86_400_000) } });
const household = await prisma.household.create({ data: { ownerUserId: user.id } });
const child = await prisma.child.create({ data: { householdId: household.id, displayName: "Theo", stage: "born", birthDate: new Date("2023-01-01") } });
const storybook = await prisma.storybook.create({ data: { childId: child.id, title: "Theo's story", status: "active" } });
const me = await prisma.contributor.create({ data: { householdId: household.id, userId: user.id, name: "Parent", role: "owner", relationship: "Mom" } });
const words = "We went to the park and the ducks followed us all the way home. ".repeat(24);
await prisma.memory.createMany({ data: Array.from({ length: 1000 }, (_, i) => ({ id: `mem${i}`, storybookId: storybook.id, contributorId: me.id, title: `Memory ${i}`, status: "ready", storyUseConsent: true })) });
await prisma.transcriptVersion.createMany({ data: Array.from({ length: 1000 }, (_, i) => ({ memoryId: `mem${i}`, source: "recorded", text: words })) });
await prisma.memory.update({ where: { id: "mem0" }, data: { status: "transcribing" } });
for (let c = 0; c < 150; c++) {
  await prisma.chapter.create({
    data: {
      storybookId: storybook.id, sequence: c + 1, title: `Chapter ${c + 1}`, content: "A page of the story. ".repeat(40), status: "published", publishedAt: new Date(),
      pages: { create: Array.from({ length: 10 }, (_, p) => ({ pageNumber: p + 1, storyMoment: "", characters: "[]", setting: "", visibleAction: "", emotionalTone: "", continuity: "", text: "Words.", interpretationNote: "", approvedAt: new Date(), assets: { create: [{ imagePath: `uploads/pages/c${c}p${p}.jpg`, status: "ready", version: 1, prompt: "" }] } })) },
    },
  });
}
await prisma.$disconnect();

const port = 3900 + Math.floor(Math.random() * 90);
const server = spawn(process.execPath, ["--import", "tsx", "server.ts"], { env: { ...process.env, PORT: String(port), NODE_ENV: "test" }, stdio: "ignore" });
const base = `http://127.0.0.1:${port}`;
try {
  for (let i = 0; !(await fetch(`${base}/api/health`).then((r) => r.ok).catch(() => false)); i++) {
    if (i > 150) throw new Error("server didn't start");
    await new Promise((r) => setTimeout(r, 100));
  }
  const modes = ["identity", "gzip", "progress"] as const;
  const times: Record<(typeof modes)[number], number[]> = { identity: [], gzip: [], progress: [] };
  let bytes = 0;
  const wireBytes: Record<(typeof modes)[number], number> = { identity: 0, gzip: 0, progress: 0 };
  for (let i = 0; i < 50; i++) {
    const order = modes.slice(i % modes.length).concat(modes.slice(0, i % modes.length));
    for (const mode of order) {
      const t = performance.now();
      const route = mode === "progress" ? "progress" : "";
      const acceptEncoding = mode === "gzip" ? "gzip" : "identity";
      const res = await fetch(`${base}/api/storybooks/${storybook.id}${route ? `/${route}` : ""}`, {
        headers: { cookie: `sb_session=${token}`, "accept-encoding": acceptEncoding },
      });
      const body = await res.text();
      const elapsed = performance.now() - t;
      if (res.status !== 200) throw new Error(`status ${res.status}: ${body.slice(0, 200)}`);
      const parsed = JSON.parse(body);
      if (mode === "progress") {
        if (parsed.busy !== true || Object.keys(parsed).length !== 1) throw new Error("progress response was not the expected minimal busy signal");
      } else if (parsed.id !== storybook.id || parsed.memories.length !== 1000 || parsed.chapters.length !== 150) {
        throw new Error("home response did not contain the complete seeded family");
      }
      const encodingHeader = res.headers.get("content-encoding");
      if (mode === "gzip" && encodingHeader !== "gzip") throw new Error("gzip was requested but not returned");
      if (mode !== "gzip" && encodingHeader) throw new Error(`${mode} response unexpectedly used ${encodingHeader}`);
      const wire = Number(res.headers.get("content-length")) || Buffer.byteLength(body);
      times[mode].push(elapsed);
      wireBytes[mode] = wire;
      if (mode !== "progress") bytes = Buffer.byteLength(body);
    }
  }
  const percentile = (values: number[], p: number) => [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor((p / 100) * values.length))];
  for (const mode of modes) {
    console.log(
      `${mode}: ${mode === "progress" ? `${wireBytes[mode]} bytes` : `${(wireBytes[mode] / 1024).toFixed(1)} KB`} on wire; p50 ${percentile(times[mode], 50).toFixed(0)} ms, p99 ${percentile(times[mode], 99).toFixed(0)} ms (50 interleaved requests per mode)`
    );
  }
  console.log(`decoded home response: ${(bytes / 1024).toFixed(0)} KB; gzip saved ${((1 - wireBytes.gzip / wireBytes.identity) * 100).toFixed(1)}%`);
} finally {
  server.kill("SIGTERM");
  fs.rmSync(dir, { recursive: true, force: true });
}

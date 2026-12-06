import "dotenv/config";
import cookieParser from "cookie-parser";
import express from "express";
import fs from "fs";
import path from "path";
import authRoutes from "./server/authRoutes";
import { requireAdmin } from "./server/admin";
import { prisma, useWriteAheadLog } from "./server/db";
import { errorHandler } from "./server/errors";
import storybookRoutes from "./server/storybookRoutes";
import familyRoutes from "./server/familyRoutes";
import promptRoutes from "./server/promptRoutes";
import messageRoutes from "./server/messageRoutes";
import aiInstructionRoutes from "./server/aiInstructionRoutes";
import pageRoutes from "./server/pageRoutes";
import characterRoutes from "./server/characterRoutes";
import familyCharacterRoutes from "./server/familyCharacterRoutes";
import { failInterruptedIllustrations } from "./server/storyPages";
import { resumeUnfinishedMemories } from "./server/memoryPipeline";
import { publishWaitingChapters } from "./server/autoPublish";
import { addNewDefaultRules } from "./server/guideBook";
import { startWeeklyChapters } from "./server/weeklyChapters";
import guardianRoutes from "./server/guardianRoutes";
import exportRoutes, { failInterruptedExports } from "./server/exportRoutes";
import accountRoutes from "./server/accountRoutes";
import jobRoutes, { asJob } from "./server/jobs";
import { guardUploads } from "./server/uploadAccess";
import { usageFromRequest } from "./server/aiUsage";
import costRoutes from "./server/costRoutes";
import guestRoutes, { startGuestCleanup } from "./server/guests";
import textRoutes from "./server/textRoutes";
import textSettingsRoutes from "./server/textSettings";
import feedbackRoutes from "./server/feedbackRoutes";
import promptAnswerRoutes from "./server/promptAnswers";
import featuredStoryRoutes from "./server/featuredStories";
import teacherRoutes from "./server/teachers";
import chapterLinkRoutes from "./server/chapterLinks";
import { startWeeklyDigest } from "./server/feedbackAnalysis";
import { startHeldTexts, startTextCleanup } from "./server/texts";
import { startReminders } from "./server/reminders";
import planRoutes from "./server/planRoutes";
import referralRoutes, { captureReferral, referralLanding } from "./server/referrals";
import funnelRoutes, { captureAttribution } from "./server/funnel";
import { checkModels } from "./server/modelCheck";
import { compressJson } from "./server/compression";

const production = process.env.NODE_ENV === "production";

const app = express();
app.disable("x-powered-by");
if (production) {
  // Behind Fly.io's proxy: requests arrive over HTTPS at the edge.
  app.set("trust proxy", 1);
  app.use((_req, res, next) => {
    res.setHeader("Strict-Transport-Security", "max-age=15552000");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
}
app.use(express.json());
app.use(compressJson);
// Twilio's webhooks post form fields (server/textRoutes.ts).
app.use("/api/twilio", express.urlencoded({ extended: false }));
app.use(cookieParser());
app.get("/r/:code", referralLanding);
app.use(captureReferral);
app.use(captureAttribution);

// Fly restarts a machine that fails this check, so it asks the database too:
// a wedged query path shouldn't look healthy. It reads a real table, because
// `SELECT 1` never touches the file and passes on a damaged database.
app.get("/api/health", async (_req, res) => {
  const db = await Promise.race([
    prisma.session.findFirst({ select: { id: true } }).then(() => true, () => false),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 3000)),
  ]);
  res.status(db ? 200 : 503).json({ ok: db });
});

// Recordings, exports and reference photos are never served directly, and a
// family's pictures only to its members (server/uploadAccess.ts).
app.use("/uploads", guardUploads);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// AI calls made while answering a request record who asked (server/aiUsage.ts).
app.use("/api", usageFromRequest("family"));
app.use("/api/admin", usageFromRequest("admin"));

app.use("/api/admin", requireAdmin);
app.use("/api/prompts", (req, res, next) => (req.method === "GET" ? next() : requireAdmin(req, res, next)));

// Actions that can take longer than a proxy keeps a quiet connection open
// answer right away and finish in the background (server/jobs.ts).
app.post(
  [
    "/api/admin/chapters/:id/request-revision",
    "/api/admin/chapters/:id/run-guardian",
    "/api/admin/ai-instructions/:key/test",
    "/api/admin/characters/:id/art/generate",
    "/api/admin/characters/:id/art/restyle",
    "/api/admin/characters/:id/art/expressions",
    "/api/admin/flags/:id/redraw",
    "/api/admin/flags/:id/replan-redraw",
    "/api/designs/:designId/proposals",
    "/api/prompts/:id/artwork/generate",
    "/api/pages/:pageId/revise",
    "/api/chapters/:id/people",
    "/api/chapters/:id/pages/recheck",
    "/api/chapters/:id/reflection/rewrite",
    "/api/storybooks/:id/chapters",
  ],
  asJob
);
app.put("/api/pages/:pageId/text", asJob);

app.use("/api", authRoutes);
app.use("/api", storybookRoutes);
app.use("/api", familyRoutes);
app.use("/api", promptRoutes);
app.use("/api", messageRoutes);
app.use("/api", aiInstructionRoutes);
app.use("/api", pageRoutes);
app.use("/api", characterRoutes);
app.use("/api", familyCharacterRoutes);
app.use("/api", guardianRoutes);
app.use("/api", exportRoutes);
app.use("/api", accountRoutes);
app.use("/api", costRoutes);
app.use("/api", guestRoutes);
app.use("/api", jobRoutes);
app.use("/api", textRoutes);
app.use("/api", textSettingsRoutes);
app.use("/api", feedbackRoutes);
app.use("/api", promptAnswerRoutes);
app.use("/api", featuredStoryRoutes);
app.use("/api", teacherRoutes);
app.use("/api", referralRoutes);
app.use("/api", funnelRoutes);
app.use("/api", planRoutes);
app.use("/api", chapterLinkRoutes);

// In production this server also serves the built web app (npm run build);
// in development Vite serves it.
if (production) {
  const dist = path.join(process.cwd(), "dist");
  app.use("/assets", express.static(path.join(dist, "assets"), { immutable: true, maxAge: "1y" }));
  app.use(express.static(dist, { index: false, maxAge: "1h" }));
  // A chapter link (VSB-153): previews show no picture or name, and search engines skip it.
  let linkPage: string | null = null;
  app.get(/^\/s\/[^/]+\/?$/, (_req, res) => {
    linkPage ??= fs
      .readFileSync(path.join(dist, "index.html"), "utf8")
      .replace(/<title>[^<]*<\/title>/, '<title>A chapter from a Vambie storybook</title>\n    <meta name="robots" content="noindex, nofollow" />');
    res.set({ "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-cache" }).type("html").send(linkPage);
  });
  app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => res.sendFile(path.join(dist, "index.html"), { headers: { "Cache-Control": "no-cache" } }));
}

app.use(errorHandler);

// One failed request shouldn't take the whole server down.
process.on("unhandledRejection", (error) => console.error("Unhandled error:", error));

const PORT = process.env.PORT ? Number(process.env.PORT) : 3002;
await useWriteAheadLog();
await checkModels();
app.listen(PORT, () => {
  console.log(`Storybook Generator 3000 backend listening on http://localhost:${PORT}`);
  void failInterruptedIllustrations();
  void resumeUnfinishedMemories();
  // Once: chapters waiting for a review or Publish tap go into the book quietly (VSB-137).
  void publishWaitingChapters().catch((e) => console.error("Auto-publish backfill:", e?.message));
  // Guide Book rules the app added since the team last saved it (server/guideBook.ts).
  void addNewDefaultRules().catch((e) => console.error("Guide Book defaults:", e?.message));
  void failInterruptedExports();
  startGuestCleanup();
  startTextCleanup();
  startHeldTexts();
  // Memory reminder texts, like weekly chapters, only go out from the hosted app
  // unless asked (TEXT_REMINDERS=on), so two copies never both text a family.
  if (production || process.env.TEXT_REMINDERS === "on") startReminders();
  // The weekly feedback digest (Monday morning), likewise only from the hosted app.
  if (production || process.env.FEEDBACK_DIGEST === "on") startWeeklyDigest();
  // Weekly chapters are made by the hosted app. A development copy only makes
  // them when asked (WEEKLY_CHAPTERS=on), so two copies don't both spend on one.
  if (production || process.env.WEEKLY_CHAPTERS === "on") startWeeklyChapters();
  else console.log("Weekly chapters are off in development (set WEEKLY_CHAPTERS=on to turn them on).");
});

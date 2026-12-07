// Run with the isolated worktree's node --import tsx, never against the real DB.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const repo = process.cwd();
if (!repo.startsWith("/private/tmp/vambie-review-")) throw new Error("Use the isolated review worktree.");
if (process.env.DATABASE_URL !== `file:${repo}/review.db`) throw new Error("Wrong review database.");
if (fs.existsSync(path.join(repo, "review.db"))) throw new Error("Review DB exists; do not overwrite it.");
execFileSync("npx", ["prisma", "migrate", "deploy"], { stdio: "inherit" });
const { prisma, useWriteAheadLog } = await import(pathToFileURL(`${repo}/server/db.ts`).href);
await useWriteAheadLog();
const user = await prisma.user.create({ data: { id: "review-parent", name: "Alex (test family)", phone: "+15555550199" } });
await prisma.session.create({ data: { userId: user.id, token: "vambie-local-review-only-not-a-real-account", expiresAt: new Date("2027-01-01") } });
const hh = await prisma.household.create({ data: { id: "review-household", ownerUserId: user.id, name: "Synthetic review family", grandfathered: true } });
const child = await prisma.child.create({ data: { id: "review-child", householdId: hh.id, displayName: "Theo", stage: "born", birthDate: new Date("2023-01-01") } });
await prisma.storybook.create({ data: { id: "review-book", childId: child.id, title: "Theo's story", status: "active" } });
await prisma.contributor.create({ data: { id: "review-me", householdId: hh.id, userId: user.id, name: "Alex", role: "owner", relationship: "Mom" } });
await prisma.prompt.create({ data: { id: "review-prompt", question: "What made you smile today?", supportingText: "Tell it in your own words.", audience: "Everyone", category: "Little joys", cardColor: "gold", childStage: "All stages", status: "published" } });
await prisma.memory.createMany({ data: Array.from({ length: 1000 }, (_, i) => ({
  id: `review-memory-${i}`, storybookId: "review-book", contributorId: "review-me",
  title: i === 0 ? "The ducks followed us" : `A little moment ${i + 1}`, eventDate: new Date("2026-12-01"),
  visibility: "household", status: "ready", storyUseConsent: true, promptText: "What made you smile today?"
})) });
await prisma.transcriptVersion.createMany({ data: Array.from({ length: 1000 }, (_, i) => ({
  memoryId: `review-memory-${i}`, source: "typed",
  text: "We went to the park and the ducks followed us all the way home. ".repeat(24) + (i === 7 ? " needle-zebra" : "")
})) });
fs.mkdirSync(`${repo}/uploads/pages`, { recursive: true });
fs.copyFileSync(`${repo}/public/art/how/book.jpg`, `${repo}/uploads/pages/review-standin.jpg`);
for (let c = 0; c < 150; c++) {
  await prisma.chapter.create({ data: {
    id: `review-chapter-${c + 1}`, storybookId: "review-book", sequence: c + 1,
    title: c === 149 ? "The ducks followed us home" : `A chapter of little moments ${c + 1}`,
    content: "A page of the story. ".repeat(40), status: "published", pagesStatus: "ready", guardianStatus: "approved",
    publishedAt: new Date("2026-12-01"), reflection: "What made you smile together?",
    pages: { create: Array.from({ length: 10 }, (_, p) => ({
      pageNumber: p + 1, storyMoment: "A walk home", characters: "[]", setting: "Park",
      visibleAction: "Walking home", emotionalTone: "Joy", continuity: "", text: "Baby Vambie waved to the ducks. They waddled all the way home.",
      interpretationNote: "", pictureSize: "framed", approvedAt: new Date(), checkStatus: "ok",
      assets: { create: [{ imagePath: "uploads/pages/review-standin.jpg", status: "ready", version: 1, prompt: "Existing repository artwork used as a test stand-in." }] }
    })) }
  } });
}
const newHh = await prisma.household.create({ data: { id: "review-new-household", ownerUserId: user.id, grandfathered: false } });
await prisma.contributor.create({ data: { id: "review-new-me", householdId: newHh.id, userId: user.id, name: "Alex", role: "owner", relationship: "Mom" } });
await prisma.child.create({ data: { id: "review-new-child", householdId: newHh.id, displayName: "Mia", stage: "born", birthDate: new Date("2025-01-01") } });
await prisma.storybook.create({ data: { id: "review-new-book", childId: "review-new-child", title: "Mia's story" } });
await prisma.memory.create({ data: { id: "review-new-memory", storybookId: "review-new-book", contributorId: "review-new-me", title: "A little laugh", status: "ready", storyUseConsent: true, transcripts: { create: { source: "typed", text: "Mia laughed when we played peekaboo." } } } });
await prisma.creditEntry.create({ data: { householdId: newHh.id, delta: -1, pool: "allowance", reason: "chapter_spend", refType: "Generation", refId: "review-free-chapter" } });
await prisma.funnelEvent.createMany({ data: [
  { name: "landing_view", visitorId: "review-visitor", source: "review", campaign: "synthetic" },
  { name: "signup_verified", visitorId: "review-visitor", source: "review", campaign: "synthetic", householdId: hh.id }
] });
console.log("Seeded synthetic family: 150 chapters, 1,500 pages, 1,000 memories; new family with used free chapter.");
await prisma.$disconnect();

# Scrapbook: product brief

Draft for Genesis to decide on. Nothing here is built or agreed. Assumptions are marked **Assumption**.

## 1. Problem, user and moment

Chapters are polished, arrive once a week and leave most of what the family said off the page. The memories themselves sit in a plain list in Memories, and the pictures sit inside chapters, one per screen. Nothing shows a stretch of the child's life at a glance: the pictures, the words people said, who said them and the questions they answered, together. The scrapbook is that view. It is for any family member who can open the storybook, most often a parent or grandparent on a phone in a quiet moment: after a chapter arrives, at the end of a month, or when they want to look back at "when she was two". It is also the one place a Free family's memories keep showing up after their one chapter, since their memories wait while no new chapter is made.

## 2. Where it lives

**Recommendation: inside the Book tab, as a second view.** A `Segmented` control under the "Peanut's book." masthead (Peanut is an example name) switches between **Chapters** (today's list) and **Scrapbook**. Reasons:

- The bottom bar stays at four tabs (VSB-136).
- Book is where people go to look back. Memories is a working list for finding and playing one memory.
- Most of a scrapbook page is pictures from published chapters, which already live in Book.

Other options are in question 1.

## 3. What a scrapbook page holds, and what it never shows

One scrapbook page per calendar month (see question 7). It holds only things the viewer can already see elsewhere in the app:

- **Pictures** from that month's published chapters that the viewer may read (the newest ready `PageAsset` of each page).
- **Memory notes**: the memory's title, who it's from (their Vambie look, or initials), the date, and a short line of their words. Only memories that `canSeeMemory` already lets this viewer see in Memories.
- **Voice tags**: a play button on a memory note, only when the recording was kept and the viewer may hear it.
- **Question cards**: the question a memory answered (`promptText`), as the prompt card showed it.
- **Family notes** (new): short written notes left on the page by a family member (see question 3).
- **Baby Vambie art** from `public/art/book/` as page decoration, and a month heading.

It never shows:

- another person's memory set to "only them", in any form: not its title, words, audio, or the fact that it exists;
- chapters that are unpublished, held, taken out of the book, or not shared with this viewer;
- reference photos of family members (they are never served as files today);
- Guardian findings, "Check this page" notes, Story Review flags, or admin data;
- the question for the grown-ups (out of scope for a first version);
- anything to someone outside the family. There is no scrapbook link and no public page.

**Assumption:** `visibility: "story"` exists in the schema but the server never writes it. The scrapbook treats it like `contributor_only` for words and audio.

Open point on consent: a memory shared with the family but not allowed in stories is already readable in Memories. Whether it may also appear in the scrapbook is question 4.

## 4. Core phone screens (390 × 844)

**A. Book → Scrapbook (the shelf of months)**
1. `TopBar` with wordmark and avatar.
2. Masthead "Peanut's book." in Fraunces.
3. `Segmented`: Chapters | **Scrapbook**.
4. A vertical list of month cards, newest first, on card paper. Each card is about 358 × 200: the month name in Fraunces ("March 2027"), a strip of three small taped pictures from that month, and a line in Nunito ("4 pictures · 6 memories · 2 notes").
5. Before the birth, the list splits into "You're here" and "Before you arrive", like Book.
6. Empty state: `Mascot` closedbook, "Your scrapbook starts with a memory", and the **Record a memory** button.
Primary action: tap a month card.

**B. Month page (the collage)**
1. `TopBar` with back and the month as title.
2. A two-column collage on cream paper, in date order, top to bottom. Pictures are taped on with washi-tape strips in the four wash colors and tilted between −2° and 2°. Memory notes are paper cards with the person's Vambie look in a corner. Question cards use a wash color and the card's Baby Vambie pose. Family notes look like small handwritten-style stickies (Nunito, not a script font).
3. Item positions come from a fixed rule based on item ids, so the page looks the same on every visit and only grows as items arrive.
4. At the foot: "From Chapters 12 and 13" with links into the reader.
5. A sticky **Add a note** button (aqua, `btn--lime`) above the bottom bar.
Primary action: Add a note. Tapping any item opens screen C.

**C. Item sheet (`BottomSheet`)**
- Picture: the picture at full width (`PagePicture`), the page's words under it, "Chapter 12 · page 3", and **Read this page** (opens the reader at that page).
- Memory note: title, who and when, the question if any, the short excerpt, `AudioPlayer` if allowed, and **Open memory** (opens the memory's page).
- Family note: the note, who and when, and **Delete** for its author or the owner.
Primary action: Read this page, or Open memory.

**D. Add a note (`BottomSheet`)**
1. Title "Add a note to March".
2. A text field, up to 280 characters, with a counter.
3. A line: "Everyone who can open this storybook will see your note. It won't be used in stories."
4. A small preview of the sticky.
5. **Add to the scrapbook** (aqua) and Cancel.
Primary action: Add to the scrapbook.

Motion follows the design system: one `vambie-enter` per month card, no stagger inside the collage, and a reduced-motion fallback. No animation on the Segmented switch beyond the existing clip overlay.

## 5. Reuse, new work and cost

**Reused:** `Memory` with `canSeeMemory`, `TranscriptVersion` (excerpt), `promptText`, the contributor Vambie looks from the Memories list (VSB-135), `Chapter` with `canSeeChapter`, `StoryPage` and its newest ready `PageAsset`, the family-only picture serving rules, the audio stream route and `useInlineAudio`, and the components `TopBar`, `BottomNav`, `Segmented`, `BottomSheet`, `PagePicture`, `AudioPlayer`, `Avatar`, `Mascot`, `Note`.

**New:**
- Schema: one `ScrapbookNote` model (id, storybookId, contributorId, month as "YYYY-MM", text, createdAt, deletedAt). Notes are deleted with the author's account, like memories. Nothing else changes.
- API: `GET /api/storybooks/:id/scrapbook` (month list with counts and three cover pictures) and `GET /api/storybooks/:id/scrapbook/:month` (that month's items, filtered for the viewer on the server). `POST` and `DELETE` for notes. The month list matters because the storybook view today carries only each chapter's cover, and a family three years in has about 36 months.
- UI: the Scrapbook view in Book, the month page, two bottom sheets, and the collage layout rule.
- AI cost: none. The scrapbook only reuses pictures that were already drawn and Baby Vambie art that already exists. No new picture, text or check step.

**Rough effort (assumption, for one engineer who knows the code):** API and note model 2–3 days, screens and collage 4–6 days, privacy and access tests 2 days. About two weeks.

## 6. Free or Family plan

**Recommendation: free for every family.** It costs nothing in AI, it shows the family's own memories back to them, and for a Free family it is the place their memories appear while they wait for a chapter. The Family plan stays the way to get new chapters. Options are in question 6.

## 7. Out of scope for a first version

- Uploading photos of any kind, and any photo of the child.
- New AI pictures, stickers or month covers.
- Dragging, resizing or hand-arranging items.
- Clipping a short snippet out of a recording (the play button plays the whole recording).
- Printing, PDF, or adding the scrapbook to the data export.
- Sharing a scrapbook page by link or text.
- Notes recorded as voice, or notes feeding into chapters.
- The tablet two-page spread (the month page just widens on a tablet).

## 8. Decisions for Genesis

1. **Where does the scrapbook live?** (a) A Chapters | Scrapbook switch in Book, (b) a switch in Memories, (c) a fifth tab. *Recommended: (a).*
2. **Who arranges a page?** (a) Automatic layout only, (b) automatic, and the owner can hide an item for everyone, (c) anyone can move items. *Recommended: (a) for v1, then (b).*
3. **Family notes in v1?** (a) No notes, (b) short written notes the whole family sees, (c) written and voice notes. *Recommended: (b).*
4. **A memory shared with the family but not allowed in stories:** (a) show it, since Memories already shows it to the same people, (b) leave it out of the scrapbook too. *Recommended: (a). The recorder's "used in stories" choice stays about chapters only.*
5. **Photos?** (a) None in v1, (b) family members may add photos to a note, but never of the child, (c) any photo. *Recommended: (a). Photos would be the first family images the app serves, and they cut against Baby Vambie standing in for the child.*
6. **Plan:** (a) free for all, (b) Family plan only, (c) free shows the last three months, Family shows everything. *Recommended: (a).*
7. **What is one scrapbook page?** (a) A calendar month, (b) one chapter's week, (c) a season or a year of age. *Recommended: (a).*
8. **Can a scrapbook page leave the app?** (a) No, not in v1, (b) include it in the data export, (c) a passphrase link like chapters (VSB-153). *Recommended: (a).*

## 9. Acceptance criteria for v1

1. Book shows a Chapters | Scrapbook switch. Chapters stays the default and is unchanged.
2. Scrapbook lists one card per month that has at least one item the viewer can see, newest first, with correct counts.
3. A month page shows only pictures from published chapters the viewer can read, and only memories the viewer can see in Memories today. A server test proves that another person's "only them" memory never appears in either scrapbook response, not even as a count.
4. A chapter that is held, taken out of the book or not shared with the viewer adds nothing to the scrapbook. A deleted memory disappears from it at once.
5. A memory's play button appears only when the recording was kept and the viewer may hear it. Audio uses the existing checked stream route.
6. A family member can add a note of up to 280 characters to a month. Everyone who can open the storybook sees it. Its author and the owner can delete it. Notes never reach any AI step.
7. Opening the scrapbook makes no AI calls and records no AI cost.
8. Layout is the same on every visit for the same items. Tapping a picture opens the reader at that page; tapping a memory opens its memory page.
9. At 390 × 844 nothing overflows or overlaps the bottom bar, text is at least 16 px, tap targets are at least 44 px, and `npm run check:motion` passes.
10. The month list for a family three years in loads within the same budget `npm run measure:home` uses for Home. **Assumption:** that budget is the right bar.
11. Empty, pre-birth ("Before you arrive") and Free-plan families all see a working scrapbook.

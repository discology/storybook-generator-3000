# How it works

From a voice memory to a published, illustrated chapter.

## The idea

Families record short voice memories about their child. Each week, those memories become a new chapter in the child's storybook.

The child never appears as themselves. **Baby Vambie stands in for the child on every page**, doing what the child did and feeling what they felt. That keeps the child's likeness out of AI-generated pictures and gives them a little distance to explore big feelings. Baby Vambie is called just "Vambie" from age 4 by default, and families can change that age. Family members appear as themselves, drawn from designs the parent approved.

## Home

Home is just the actions (VSB-129). At the top, **Baby Vambie asks** one question in a speech bubble, standing in that card's pose (the same one the recorder shows): this week's question until you've answered it, then the next card in your deck you haven't answered ("A question for you"); a question someone in the family passed on to you comes before both ("Anna asked you"). It falls back to "What would you like to remember?" (the recorder's "Just talk" card) if no card fits. One big **Record a memory** button opens the recorder on that card. A brand-new storybook ("Every story starts somewhere") asks the same real card, so the first memory is saved against it; there is no sample prompt (VSB-130). Under it, one **chapter slot** shows whatever needs you most: for the owner, a chapter that needs them (a yellow row: "Who's who?" or "A picture needs another try", with Tell us or Open; there is no review step, VSB-137), otherwise the newest chapter in the book with **Read** (or a note that the first one is on its way). Family members other than the owner always see Read. Before the birth (VSB-134), a chapter page that a check held comes first in the slot ("A page needs a look"), a chapter still being written says so with its count ("Still being written · 5 of 8 voices", and a "5 of 8 voices" tag on its cover), and there is no "Next chapter" line, since messages become pages right away. **Chapters** shows the chapters as a row of covers, each tagged with what it is: "To review", "Who's who?", "Drawing", "Needs a redraw" or "To publish" for the owner's unfinished ones (which come first and open where they need attention), and "New" or "Finished" for chapters in the book (which open the reader). "See all" opens the **Book** tab, and a line under the covers says when the next chapter is made. In Book, the owner sees chapters that aren't in the book yet first, under "Waiting for you" (ready to review, Who's who?, drawing the pictures, ready to publish), and the finished ones below. The bottom bar has four tabs (VSB-136): **Home**, **Book** (the chapters, with date and Favorites filters), **Memories** (every memory the family may hear, with who it's from, search and filters) and **Family**. A link to the old chapter list inside Memories opens Book.

## 0. Trying it first

New visitors see the value before they sign up. "Start their story" on the splash screen asks only for the child's name or nickname, their age (a birthday, or "on the way" with an optional due date) and the visitor's relationship. Then the visitor records or types one memory.

- From that memory, the app writes one complete chapter and shows its first three pages as a swipeable preview. The preview opens as soon as the words are ready (about 40 seconds), and each picture fades in as it's drawn (the last one about 2 to 3 minutes in). The rest of the pages are drawn only after the visitor saves.
- Once texting is live, the wait screen also offers "Want a text when it's ready?". Verifying their number there saves the story straight away, and we text them when it's ready. Until the app can send texts, the offer is hidden.
- **Save my story and text me a link** verifies their phone number. That creates the account (or signs in to an existing one) and keeps everything they made. Weekly reminders are a separate choice afterwards, off until they turn them on.
- Until then, the draft lives only on that device, for 7 days, and then it's deleted.
- Each device and network gets one preview and one retry a day. There's also a daily cap across all visitors, set under Admin → Settings → Visitors (default 100). Past it, visitors can still record and save, and their story is made once they verify.
- A relative who opens an invitation can record first too. Their memory joins the family's storybook once they verify their number.

### From the landing page (VSB-139)

The landing page is built in Framer. It shows two things from the app, and Vambie's database stays the one source for both.

- **Teach Baby Vambie a lesson** (VSB-140). The lesson box and its modal are a Framer code component; its source is `framer/LessonBox.tsx`. The visitor types a lesson, then the child's name and birthday, and lands on `/try?lesson=…&name=…&birthday=…`. With all three, the app skips the details and memory steps: "You are their…" is Parent, the lesson is saved as a typed memory answering "What do you want to teach Baby Vambie?", and the preview starts by itself. If the name or birthday is missing or doesn't work, the details step opens with what the link had, and the lesson becomes the story once it's done. A lesson link replaces an unsaved draft on that device, and a saved story isn't touched.
- **A lesson story.** There's no event to stay true to, so the planner makes up one small, ordinary scene where Baby Vambie finds the lesson out by doing, without a moral. The rules are the **Lesson stories** block under Admin → AI instructions; they travel with the lesson to Plan pages, Check pages and Revise page, and each chapter keeps its version. Everything else, from the voice to the reading level and the shot list, applies as usual.
- **A teacher replies first** (VSB-147). Before a lesson story is planned, the active teacher under Admin → Teachers whose ideas fit the lesson best (leaning away from the family's last one) replies to Baby Vambie and names the lesson underneath. The story is planned from that reply. Families never see a teacher's name: after the story, the "For the grown-ups" page shows the lesson in plain words above the usual question. With no active teacher, lesson stories use the Lesson stories rules alone.
- **Stories from other families** (VSB-141). These are the team's own sample stories, chosen under Admin → Featured stories. Anyone can read one at `/stories/<name>` without signing in, in the app's reader: no bookmarks, reading marks or grown-ups page, ending with "Make your own story". The landing page reads the list from `/api/public/stories`. On the landing page, the StoryShelf component (`framer/StoryShelf.tsx`, VSB-148) shows them as cards with each story's first picture, opens each in a reading modal, and ends with "Make your own story", which opens the lesson box's modal on the same page (or the app's `/try` when the page has no lesson box).

## 1. Recording a memory

- Anyone in the family can record, for up to 15 minutes, usually in answer to a prompt card such as "What made you smile today?". Or they can **type it** instead (up to about 4,000 characters): a typed memory skips transcription, but otherwise goes through the same steps. Its words can be edited later.
- **The Memories list** shows who each memory is from: their Vambie look on the left (the approved look of the family character saved under their name, as "You, in the pictures" saves it, cropped to the face), and their name ("You" for your own) with the date under the title. Someone without an approved Vambie look yet shows their initials. A recording has its play button on the right (VSB-135).
- When saving, they choose **who can hear the original recording**: only them, or everyone in the family. They also choose **whether the memory may be used in stories**. The storybook's privacy settings set the defaults.
- The question they answered is saved with the memory, so later edits to the prompt card don't change it. It shows at the top of the memory's page ("The question"), above the words; free-form ("Just talk") memories show none (VSB-133).
- **Question of the week.** The first card in the deck is the family's question for the week, the same for everyone in the family. On cards meant to be answered once, the deck shows who in the family has answered ("You, Emma and Sue answered"), never what they said, and only for answers shared with the family. Once you've answered such a card, it moves to the back of your deck.
- **Ask someone else (VSB-131).** After saving an answer to a card, the Saved screen (and that memory's page) offers "Ask someone else". You pick family members who have joined and can add a note. Each one is texted from Vambie ("Question sent to you", editable in admin) with the question and a link; anyone who can't be texted is listed with the message to send yourself. Until they answer, Baby Vambie asks that question on their home ("Anna asked you") and it is the first card in their deck, even if the card isn't usually for them. They get the question, never your answer: your memory keeps its own privacy setting, and you only see "Already answered" for answers shared with the family. Any family member can ask, but only about a question they've answered themselves. Asking the same person again before they've answered re-sends the text and keeps one request.

## 2. Preparing the memory

This happens on the server as soon as the recording is uploaded. Nobody presses a button.

1. **Transcribe.** OpenAI's speech-to-text turns the recording into words.
2. **Interpret.** The `interpret` AI step gives the memory a short title, and notes what happened, the feelings in it and possible themes. Anything uncertain is phrased as "may have been", never as fact.
3. **Keep or delete the audio.** If the family chose not to keep recordings, the audio file is deleted once it's transcribed, and only the words stay.

The person who recorded a memory can correct its words at any time, and the memory is interpreted again. If a step fails, the memory shows "We couldn't make out the words" with a **Try again** button.

## 3. The weekly chapter

- **When.** At 6 AM in the family's time zone, on the morning after their weekly reminder day. Sunday reminders mean a Monday-morning chapter, so memories recorded in answer to the reminder still make it in. The storybook's owner can also choose **Make it now** on This week's chapter. (A development copy only makes weekly chapters with `WEEKLY_CHAPTERS=on`.)
- **What goes in.** Every prepared memory that's allowed in stories and isn't in a chapter yet, plus any Vambies the parent picked for the next chapter.
- **A snapshot of the rules.** Each chapter stores what it was made with: the page rules version, reading stage, AI instructions, the Vambie characters and the family's approved designs. Later changes in the admin panel only affect new chapters, so a book never changes under a family.

### Planning the pages

The `page_plan` AI step plans the chapter page by page. Its voice comes from **The Vambie world**, a block of text under Admin → Settings → AI instructions: who Baby Vambie is, Parts as tiny people with intentions (from the Early reader stage up), the band as background music, and the voice for each reading stage. Facts come only from the memories; texture (light, sound, a refrain, a drum far off) is free. For each page it writes:

- the story moment, characters, setting, visible action, mood and what must carry over from neighboring pages;
- a camera shot (wide, medium, close-up and so on) with an angle and a focus;
- a picture size;
- the exact words printed under the picture;
- which memory the page draws on, and what on the page is imagined rather than reported.

It follows these rules:

- **The memories are the only source of facts.** Who was there, what happened, where, and how it ended stay exactly as told.
- **How much may be imagined** is set in Page Rules: minimal, moderate (the default) or imaginative.
- **The reading stage** sets the number of pages, words per page and sentence length (see [Reading stages](#reading-stages)).
- **Shots change** from page to page, so no two pages in a row repeat the same view.
- **The Shot list** in Page Rules says which seven shot types exist and which shots don't work on a Vambie (feet or legs as the focus, a camera below waist height). A planned shot that breaks it is replanned once before any picture is drawn.
- **People.** Family members are referred to by permanent references, never by name alone, because two people can both be called "Grandma". If the AI can't tell who someone is, or someone hasn't been designed yet, it asks the parent a question (**Who's who?**) instead of guessing. No pictures are drawn until the parent answers.

### Checking the words

- **Code** checks word and sentence limits and repeated shots on every page, and notes a shot that still breaks the Shot list after one replan.
- The **`page_check`** AI step checks that each page is faithful to the memories, consistent with its neighbors, and that the words fit the picture.
- The **`reflection`** AI step writes the question for the grown-ups that follows the last page (VSB-126). It's one general question that grows out of what the story is about underneath, widened to the reader's own life and relationships, in one sentence of at most 25 words. It never quizzes the plot, gives advice or judges anyone's parenting, and it's shown the family's earlier questions so it doesn't repeat them. Only chapters after the birth get one; nobody answers it.
- The **Guardian** AI step reviews the whole chapter for continuity with earlier chapters, fit for the reader's stage, and private adult details. It also reads the question for the grown-ups, for private details only. A chapter with an issue is held for the Vambie team in Story Review.

### Drawing the pictures

- **One art direction.** Every picture uses the same style: expressive pen-and-ink line with watercolor washes, on warm cream paper, where the Vambies' own colors are the only bright ones. It's set in Page Rules.
- **Camera and acting.** Page pictures follow the planned camera (close-ups crop boldly, wide shots make the characters small, angles tilt), compose off-center, catch the moment mid-movement and show the feeling on faces and bodies. It's the "Camera and acting" text in Page Rules; the planner writes each page as its peak moment and varies what each picture is about.
- **A character sheet first.** A reference sheet of the chapter's characters is drawn first. The pages are then drawn three at a time.
- **References attached to every picture,** up to five (the per-minute limit), most important first:
  1. the reference art of each Vambie on the page, or, when the Vambie has book-style expressions, the one matching the page's mood (happy, sad, scared, excited, angry, surprised, tender, laughing or sleepy);
  2. the approved portrait of each family member on the page;
  3. the chapter's character sheet (left out for close-ups, where its full-body lineup would pull the picture back to whole figures);
  4. family members' reference sheets;
  5. when a Vambie's reference art is one of its official 3D renders, the render that matches the page's mood and camera angle.
- **Pacing.** OpenAI limits how many reference images an account may send per minute. Requests wait their turn instead of failing, are retried after a rate limit, and are retried once after a timeout.
- **Learning from what went wrong.** The team flags pictures and words in Story Review; parents' feedback joins the queue ("Something's off" on a page in page review, chapter feedback from the reader, and automatic signals when they redraw a picture or ask for a change); and Admin → Feedback analyzes the flags against the Guide Book, suggests exact wording fixes, and can try a picture-rule change on the flagged pictures before anyone edits the live rules. See the admin guide.
- **Texts.** The app texts people who verified their own number: a welcome, the weekly memory reminder, a new chapter, a chapter sent to them, someone joining, a download ready, pictures that need another try, a memory that couldn't be transcribed, and a new-link request. Invitations are texted only to numbers already verified in the app. Everything goes through one sending path that logs delivery and respects STOP (server/texts.ts); the wording is editable under Admin → Settings → Text messages.
- **Checking each picture.** The `illustration_check` AI step compares the picture with the page plan. It flags missing characters or actions, written words in the picture, anyone not drawn the way the page rules draw people (for example a person drawn as a human), and family members who don't match their approved design. A family member who doesn't match is redrawn automatically once; after that, the page is flagged for the parent.

### Publishing

Chapters go into the book on their own (VSB-137); there is no page review and no Publish button.

1. **It publishes itself** as soon as its pictures are drawn, nobody in it is left to identify, and the Guardian has passed it. A page a check flagged goes in anyway: its "Check this page" note stays on the chapter's pages for the owner. Everyone in the family who can read it, the owner included, gets the new-chapter text.
2. **Who's who still asks.** Pictures wait for the owner's answer; once they're drawn the chapter publishes itself. A picture that fails waits for a redraw.
3. **The Vambie team reviews held chapters** in Story Review. They see the draft with flagged passages highlighted and can mark findings resolved, request a full revision, approve or keep the chapter on hold. Approving it publishes it.
4. **The owner can still fix a page** after it's in the book: "Edit pages" at the end of the chapter (with how many pages have a note to check) opens the pages to edit the words, redraw or revise, and the book shows the fix. The question for the grown-ups can be edited there too.

On the release that brought this in, chapters already waiting for review or a Publish tap went into the book once, without texting anyone. Chapters before the birth keep their own flow (a page at a time, VSB-134).

## Before the birth

While a family is expecting, a chapter is a collection of the family's words for the baby rather than a story about events (VSB-116).

- **One page per message.** Each page is one person's message, named as the child will call them and cut to one or two sentences in their own words: "Grandma Rose says: Call me whenever the house is too quiet." The specific thing they said stays; nothing is added, and there's no storybook voice, refrain or moral. Chapters made the weekly way, before VSB-134, open with a short page about the waiting. The last page is always the family's closing line ("We can't wait to meet you." unless the team changes it), never words the AI writes, so a chapter can't end on a recap of everyone's messages (VSB-125).
- **A page as soon as it arrives (VSB-134).** There are no weekly chapters before the birth. Within minutes of a message being transcribed, it becomes its own page, with its picture, in the chapter that's still being written, and the person who recorded it gets a "Your page is in the book" text. A family's messages are placed one at a time, oldest first.
- **One page per person, eight voices.** A growing chapter holds one page per person. It finishes at eight pages, or as soon as someone who already has a page in it records again, and their message starts the next chapter. The birthday finishes it too, whatever its count. When it finishes, the closing line is added, the Guardian reads the whole chapter, and the family gets the new-chapter text. The chapter is named with a phrase from its first message.
- **Pages publish on their own.** A page goes live as soon as its checks pass. A page a check flags waits for the parent in page review, and the pages after it carry on. The reader shows a growing chapter as "Still being written", with how many voices it has and when it finishes. Chapters made before VSB-134 stay as they were.
- **Their own limits.** Pages may run to about 45 words in two sentences, whatever the reading stage. The page check expects a faithful trim of what was said, and the Guardian checks continuity and private details but not reader fit.
- **No Baby Vambie yet.** Pre-birth pictures show the family saying their words; a page with nobody on it shows the place or the objects. The picture check flags a Baby Vambie on a pre-birth page.
- **Their voices.** While expecting, new messages default to everyone in the family, and recordings are kept even when "Keep voice recordings" is off. In the reader, a page made from a recording shows "Hear Grandma Rose say it" for anyone allowed to hear it.
- **No name needed yet.** Setup and the try-it form ask for a name only when the child is born. Until a name is given, pages speak to the child as "you" and never invent a name, the parents' screens and texts say "your baby", and everyone else's say "the baby". The book is called "The baby's growing story" until a name arrives (VSB-121).
- **One book, two parts.** The chapter list shows "Before you arrive" and, once there are chapters after the birth, "You're here". Entering the birthday under Story preferences marks the child born, and asks for their name if the family hadn't given one; earlier chapters stay as they are, and the next chapter opens with Baby Vambie's arrival ("Baby Vambie chose you").

**Checking the words (VSB-127).** Before a pre-birth chapter is ready, Check pages tests every page. A message has to keep the person's own words: at least 70% of its words must sit in runs of three or more words in a row from their recording (or the question they answered), so a faithful trim passes and a rewrite into fragments ("Too quiet? Call. Good blanket comes.") is flagged, with the words that aren't theirs. Any line the planner wrote itself is judged against a written rule: plain sense with no riddles or things that "know" or "wait", nothing that looks back as if the baby were already here, no recap of the messages, and no refrains or morals. An opening that echoes an earlier chapter's is flagged too. The family's exact closing line is never flagged. Flags show as "Check this page" on the review screen. In a chapter that grows page by page, a flagged page waits for the parent before it joins the book (VSB-134).

The wording the planner follows is **Before you arrive** under AI instructions, and the last page's words are **Before you arrive: closing line**.

## Reading stages

A storybook either **grows with the child**, with the stage following their age, or stays at a stage the family picks. These are the defaults; each is editable in Page Rules.

| Stage | Ages | Pages | Words per page | Words per sentence | Pictures |
| --- | --- | --- | --- | --- | --- |
| Read to me | 0–3 | 4–6 | 15 | 8 | A big picture on every page, and one wordless page for the most meaningful moment |
| Picture book | 3–5 | 7–8 | 55 | 20 | A picture on every page: a vignette to open, framed pictures as the feeling builds, a full page for the biggest moment |
| Early reader | 5–7 | 7–8 | 80 | 14 | Mostly small vignettes and framed pictures, so the words have room |
| Chapter book | 7–9 | 6–10 | 110 | 18 | Small spot pictures on about every other page; the pages between are words only |
| Big kid | 9–12 | 4–8 | 230 | 24 | One opening picture, then full pages of words |

At Picture book and Early reader, a chapter tells a real story (VSB-152): the first pages make the reader love what the memory is about, the trouble is slowed down, the feeling is shown in faces and actions, and if it is still there at the end the story says so plainly, next to the comfort that came. The voice is modeled on The Snowy Day. Plan pages aims for 35–55 words a page at Picture book and 50–80 at Early reader.

Changing the stage, or the age at which Baby Vambie becomes "Vambie", only affects new chapters.

## Picture sizes

| Size | Shape | Used for |
| --- | --- | --- |
| Vignette | Square, fading into the paper | Quiet openings and endings |
| Framed | Square, in a thin ink frame | As the feeling builds |
| Full | Tall, edge to edge | The biggest moments |
| Wordless | Tall, with no words on the page | The chapter's single most meaningful moment |
| None | No picture | Pages of words in the later stages |

Pages made before picture sizes existed keep their original wide format.

## Characters

- **The Vambies** live in the Character Library in the admin panel. Each has a permanent key (for example `<baby_vambie>`), a locked look, "never" rules, a personality, a role in stories, reference art and labeled 3D renders. Casting decides when they appear: in every chapter, when the memory fits their casting notes, or only when a parent picks them.
- **Family members** are added under Family → Who's in the pictures. The parent who starts a storybook (from setup or after saving a guest preview), and each relative who accepts an invitation, is asked once to add themselves with the "You, in the pictures" step: what the child calls them, picked from words that fit the relationship they chose (never guessed from their name), and an optional private photo. With a photo, their Vambie look is drawn and approved for them in the background, then the reference sheet (about $0.42 a person, VSB-115); they can change it later with "Change appearance". Photos uploaded under Family keep the propose-and-approve flow. The step is skipped when the family has already added someone with that name. Each family member has a permanent ID, the names people call them ("Grandma", "Nana"), and approved looks for different ages, such as "today" and "as a child". A look can be designed from a description or from an optional private photo. Everyone is drawn as a Vambie in their own skin tone, recognizable by their hair, glasses, clothes and accessories; pets keep their own coat with the Vambie eyes and fangs. Looks approved as people before this (VSB-86) stay until the parent presses "Redraw as a Vambie". Changing a look creates a new version, and pages that are already published keep the version they were drawn with.

## Reading and sharing

![A chapter in the reader on a tablet held sideways: the picture on the left page, the words on the right](images/reader-tablet.jpg)

- **The reader** shows one page per screen on a phone and a two-page spread on a tablet held sideways. Readers can change the text size, choose cream, white or dark paper, and hide the controls. The screen stays on while a chapter is open. Bookmarks and reading progress are saved for each person.
- **Sharing.** Each chapter can be readable by everyone in the family, by selected family members, or only by the storybook's owner. Sending a chapter link to someone also gives them access.
- **A link for anyone in the family (VSB-153).** On a published chapter's Send screen, the owner can make a link under **Anyone with the link**, for family who don't use Vambie. It looks like `/s/<code>#maple-otter-42`: the code says which link it is, and the passphrase after the # is two plain words and a number, so it can be read out over the phone. Tapping the whole link opens the chapter in the reader with no sign-in: its words and pictures only, ending with "Make your own story" and a line suggesting they ask the family for an invitation. Without the passphrase, or with a wrong one, the page asks for it (case, spaces and dashes don't matter); 10 wrong tries from one network in an hour pause that link there for an hour. A chapter has one link at a time. The Send screen shows how many times it was opened, with **New passphrase** (the old link stops at once) and **Turn off**. A link also stops if the chapter leaves the book. Making a link doesn't change who can read the chapter inside the app.
- **For the grown-ups.** A chapter made after the birth has one more page after its end screen, reached with one more swipe or the "For the grown-ups" link: one reflective question for the adult who read it, a place to pause with nothing to fill in. Sending the chapter to family and story feedback live there too, so the end screen stays the child's (VSB-128). Chapters without a question keep those links on the end screen.
- **Story feedback.** At the end of a chapter, grown-ups can say what felt off. The feedback appears in Story Review, and the chapter stays available meanwhile.

## Text messages

The app texts families for the moments that matter: the welcome, memory reminders, a new chapter or page in the book, a chapter or question someone sends you, someone joining, something that needs a fix, and a download that's ready. Every text starts "Vambie Storybook:", and admins set the wording of each one (see the [admin guide](admin-guide.md#text-messages)).

**Each person chooses their own texts** (VSB-138). Settings → **Text messages**, for parents and family members alike, has:

- **Texts from Vambie**: off stops every text except sign-in codes and things the person asked to be texted about (their download, their storybook being ready).
- **Text me when**: a switch for each kind, all on to start. *A new chapter or page*; *Family sends me something* (a chapter or a question someone picks for you); *Someone joins the family* (parents only, with new invite link requests); *Something needs a fix* (a picture that didn't finish, a memory we couldn't hear).
- **Memory reminders** (parents): on or off for each storybook they run, with the schedule and a link to change it in Reminders.
- **Quiet hours**: "Hold texts overnight", on to start, 9 PM to 8 AM Pacific; the start, end and time zone can be changed. A text that comes during quiet hours waits until they end, and the person's settings are checked again before it goes. Memory reminders keep the time the parent picked, and the welcome and things the person asked for are never held.

Changes save as they're made. If the person replied STOP, the page says their phone is blocking Vambie texts and that replying START turns them back on.

**The link in texts.** The `<subscription_preferences>` variable, available in every message, becomes a link to that person's own Text messages page (`/t/<key>`). It opens without signing in and shows only their text settings. The memory reminder and new chapter texts end with "Change your texts: <link>" by default. When a parent copies a message to send by hand (an invite, a chapter, a question), the link and its label are left out, since the link belongs to whoever the app texts.

## Measuring the funnel

So ads and referrals can be read in numbers (GitHub #2): a tagged link's first landing drops two first-party cookies, `sb_vid` (a visitor id, 400 days) and `sb_attr` (the utm tags and click id, 180 days), and each step a visitor or family takes is a row in `FunnelEvent`: arriving, teaching a lesson, starting and watching a preview, signing up, the first memory, the first chapter in the book, invites sent and accepted, subscribing, canceling. Steps the server can't see (the arrival, watching the preview pages) are reported by the browser, once per visitor; the rest are recorded where they happen. Steps with no visitor request of their own, like a chapter that publishes itself or a subscription set by an admin, borrow the family's attribution from their earliest recorded step. Admin → Overview reads the table back as the funnel, overall and by source and campaign. The Framer landing page's code components (framer/LessonBox.tsx, framer/StoryShelf.tsx) pass the page's tags through to /try, so a visitor keeps their campaign across the two sites.

For ad platforms: if a Meta pixel is loaded on the page, the app fires `ViewContent` when a preview starts, `CompleteRegistration` when a story is saved, and has `Subscribe` ready for when checkout exists (src/lib/funnel.ts). Nothing is sent anywhere without the pixel present.

## Running costs

These are estimates from measured token usage at OpenAI's prices in October 2026, for gpt-image-2 at medium quality with GPT-5.5 for every text step.

| | 7-page chapter | 10-page chapter |
| --- | --- | --- |
| Default settings | about $1.00 | about $1.35 |
| Picture checks on `gpt-5.4-mini` | about $0.80 | about $1.05 |
| Low-quality pictures and checks on `gpt-5.4-mini` | about $0.47 | about $0.60 |

Pictures are most of the cost: about $0.05 to draw each one, plus about $0.008 for each reference image attached. Redrawing a picture costs about $0.09, and revising a page about $0.12. Designing a family member's look costs about $0.40, once. The image model and quality are set in Page Rules, and each AI step's model under AI instructions.

The real costs are recorded for every AI call. Admin → Costs shows them per chapter, per family and week by week (see the [admin guide](admin-guide.md#costs)).

## Plans and extra chapters

A family is the customer; relatives who join never pay. Plans are rows in the database, read only through `server/entitlements.ts`:

- **Free:** the first full chapter. A saved visitor preview is that chapter.
- **Family ($20 a month):** 5 chapters a calendar month, up to 12 pages, every reading stage, any number of family members and children. Billing isn't built yet (GitHub #1); an admin can set a subscription by hand.
- **Families saved before plans existed** are grandfathered and keep making chapters as before. So is the sample family.
- **Extra chapters (credits)** are used once the month's chapters are made. Every grant is a row in an append-only ledger with a reason (a comp from Admin → Families, a top-up, a referral reward later); the same grant is never written twice.
- **Payment overdue:** the plan keeps working for 7 days, then only extra chapters can be used.

A chapter is paid for when it starts and given back if writing it fails. When a family has no chapter left, the weekly chapter is skipped until the next week (its memories wait), "Make it now" answers with the reason, and the owner's home says it in place of "Next chapter". Admin rewrites of an existing chapter, and pages before the birth, aren't counted.

**Referral links.** Every family has a link, `/r/<code>`, under Family → Know another family, and a relative sees "Start your own for your child" at the end of a chapter. Someone who starts a storybook within 30 days of opening it is counted as that family's referral (never the family's own owner starting another one). A relative joining the storybook is an invite, not a referral.

## Not built yet

- Stories in languages other than English.

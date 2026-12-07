import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./auth/AuthContext";
const Home = lazy(() => import("./pages/Home"));
const SignIn = lazy(() => import("./pages/SignIn"));
const StorybookHome = lazy(() => import("./pages/StorybookHome"));
const Setup = lazy(() => import("./pages/Setup"));
const ThisWeek = lazy(() => import("./pages/ThisWeek"));
const Book = lazy(() => import("./pages/Book"));
const Memories = lazy(() => import("./pages/Memories"));
const MemoryDetail = lazy(() => import("./pages/MemoryDetail"));
const MemoryDelete = lazy(() => import("./pages/MemoryDelete"));
const Recorder = lazy(() => import("./pages/Recorder"));
const Reader = lazy(() => import("./pages/Reader"));
const PublicStory = lazy(() => import("./pages/Reader").then((module) => ({ default: module.PublicStory })));
const ReadLatest = lazy(() => import("./pages/Reader").then((module) => ({ default: module.ReadLatest })));
const StoryFeedback = lazy(() => import("./pages/StoryFeedback"));
const Family = lazy(() => import("./pages/Family"));
const AskQuestion = lazy(() => import("./pages/AskQuestion"));
const ShareChapter = lazy(() => import("./pages/ShareChapter"));
const ChapterAccess = lazy(() => import("./pages/ShareChapter").then((module) => ({ default: module.ChapterAccess })));
const ChapterPages = lazy(() => import("./pages/ChapterPages"));
const OurCharacters = lazy(() => import("./pages/OurCharacters"));
const FamilyCharacterDetail = lazy(() => import("./pages/FamilyCharacterDetail"));
const InvitationAccept = lazy(() => import("./pages/InvitationAccept"));
const Settings = lazy(() => import("./pages/Settings"));
const SettingsReminders = lazy(() => import("./pages/SettingsReminders"));
const SettingsTextsSignedIn = lazy(() => import("./pages/SettingsTexts").then((module) => ({ default: module.SettingsTextsSignedIn })));
const SettingsTextsByLink = lazy(() => import("./pages/SettingsTexts").then((module) => ({ default: module.SettingsTextsByLink })));
const LinkedChapter = lazy(() => import("./pages/LinkedChapter"));
const SettingsStoryPreferences = lazy(() => import("./pages/SettingsStoryPreferences"));
const SettingsPrivacy = lazy(() => import("./pages/SettingsPrivacy"));
const ExportMemories = lazy(() => import("./pages/Export"));
const ExportStatus = lazy(() => import("./pages/Export").then((module) => ({ default: module.ExportStatus })));
const Account = lazy(() => import("./pages/Account"));
const DeleteAccount = lazy(() => import("./pages/Account").then((module) => ({ default: module.DeleteAccount })));
const Help = lazy(() => import("./pages/Account").then((module) => ({ default: module.Help })));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Terms = lazy(() => import("./pages/Legal").then((module) => ({ default: module.Terms })));
const Privacy = lazy(() => import("./pages/Legal").then((module) => ({ default: module.Privacy })));
const AdminFeedback = lazy(() => import("./pages/admin/AdminFeedback"));
const AdminGuideBook = lazy(() => import("./pages/admin/AdminGuideBook"));
const YourStorybooks = lazy(() => import("./pages/YourStorybooks"));
const NotFound = lazy(() => import("./pages/NotFound"));
const TryStory = lazy(() => import("./pages/TryStory"));
const TrySave = lazy(() => import("./pages/TryStory").then((module) => ({ default: module.TrySave })));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminReviewQueue = lazy(() => import("./pages/admin/AdminReviewQueue"));
const AdminChapterReview = lazy(() => import("./pages/admin/AdminChapterReview"));
const AdminPromptLibrary = lazy(() => import("./pages/admin/AdminPromptLibrary"));
const AdminPromptEdit = lazy(() => import("./pages/admin/AdminPromptEdit"));
const AdminMessages = lazy(() => import("./pages/admin/AdminMessages"));
const AdminMessageEdit = lazy(() => import("./pages/admin/AdminMessageEdit"));
const AdminAiInstructions = lazy(() => import("./pages/admin/AdminAiInstructions"));
const AdminAiInstructionEdit = lazy(() => import("./pages/admin/AdminAiInstructionEdit"));
const AdminPageRules = lazy(() => import("./pages/admin/AdminPageRules"));
const AdminCharacters = lazy(() => import("./pages/admin/AdminCharacters"));
const AdminCharacterEdit = lazy(() => import("./pages/admin/AdminCharacterEdit"));
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));
const AdminFamilies = lazy(() => import("./pages/admin/AdminOverview").then((module) => ({ default: module.AdminFamilies })));
const AdminSettings = lazy(() => import("./pages/admin/AdminOverview").then((module) => ({ default: module.AdminSettings })));
const AdminVisitors = lazy(() => import("./pages/admin/AdminOverview").then((module) => ({ default: module.AdminVisitors })));
const AdminCosts = lazy(() => import("./pages/admin/AdminCosts"));
const AdminFeaturedStories = lazy(() => import("./pages/admin/AdminFeaturedStories"));
const AdminTeachers = lazy(() => import("./pages/admin/AdminTeachers"));

const ReaderTurnPrototype = import.meta.env.DEV ? lazy(() => import("./pages/ReaderTurnPrototype")) : null;

// New screens start at the top; back and forward keep the position the browser restores.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType === "POP" || hash || pathname.startsWith("/admin")) return;
    window.scrollTo(0, 0);
  }, [pathname, hash, navigationType]);
  return null;
}
export default function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Toaster
        position="bottom-center"
        offset={24}
        mobileOffset={20}
        toastOptions={{
          className: "vambie-toast",
          style: {
            background: "var(--cream)",
            color: "var(--ink)",
            border: "1.5px solid var(--sheet-edge)",
            borderRadius: "16px",
            fontFamily: "var(--font-body)",
            fontSize: "15px",
            fontWeight: 700,
            boxShadow: "0 10px 30px rgba(59, 46, 36, 0.16)",
          },
        }}
      />
      <Suspense fallback={<div className="loading" role="status">Loading…</div>}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="families" element={<AdminFamilies />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="review" element={<AdminReviewQueue />} />
            <Route path="review/:chapterId" element={<AdminChapterReview />} />
            <Route path="prompts" element={<AdminPromptLibrary />} />
            <Route path="prompts/:id" element={<AdminPromptEdit />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="messages/:key" element={<AdminMessageEdit />} />
            <Route path="ai" element={<AdminAiInstructions />} />
            <Route path="ai/:key" element={<AdminAiInstructionEdit />} />
            <Route path="page-rules" element={<AdminPageRules />} />
            <Route path="characters" element={<AdminCharacters />} />
            <Route path="featured" element={<AdminFeaturedStories />} />
            <Route path="teachers" element={<AdminTeachers />} />
            <Route path="characters/:id" element={<AdminCharacterEdit />} />
            <Route path="costs" element={<AdminCosts />} />
            <Route path="visitors" element={<AdminVisitors />} />
            <Route path="feedback" element={<AdminFeedback />} />
            <Route path="guide" element={<AdminGuideBook />} />
          </Route>

          <Route
            path="*"
            element={
              <div className="shell">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/sign-in" element={<SignIn />} />
                  <Route path="/start" element={<Setup />} />
                  <Route path="/invitations/:token" element={<InvitationAccept />} />
                  <Route path="/storybooks/:id" element={<StorybookHome />} />
                  <Route path="/storybooks/:id/record" element={<Recorder />} />
                  <Route path="/storybooks/:id/ask/:promptId" element={<AskQuestion />} />
                  <Route path="/storybooks/:id/this-week" element={<ThisWeek />} />
                  <Route path="/storybooks/:id/book" element={<Book />} />
                  <Route path="/storybooks/:id/memories" element={<Memories />} />
                  <Route path="/storybooks/:id/memories/:memoryId" element={<MemoryDetail />} />
                  <Route path="/storybooks/:id/memories/:memoryId/delete" element={<MemoryDelete />} />
                  <Route path="/storybooks/:id/read" element={<ReadLatest />} />
                  <Route path="/storybooks/:id/read/:chapterId" element={<Reader />} />
                  <Route path="/storybooks/:id/chapters/:chapterId/feedback" element={<StoryFeedback />} />
                  <Route path="/storybooks/:id/family" element={<Family />} />
                  <Route path="/storybooks/:id/chapters/:chapterId/share" element={<ShareChapter />} />
                  <Route path="/storybooks/:id/chapters/:chapterId/access" element={<ChapterAccess />} />
                  <Route path="/storybooks/:id/chapters/:chapterId/pages" element={<ChapterPages />} />
                  <Route path="/storybooks/:id/characters" element={<OurCharacters />} />
                  <Route path="/storybooks/:id/characters/:characterId" element={<FamilyCharacterDetail />} />
                  <Route path="/storybooks/:id/settings" element={<Settings />} />
                  <Route path="/storybooks/:id/settings/reminders" element={<SettingsReminders />} />
                  <Route path="/storybooks/:id/settings/texts" element={<SettingsTextsSignedIn />} />
                  <Route path="/storybooks/:id/settings/story-preferences" element={<SettingsStoryPreferences />} />
                  <Route path="/storybooks/:id/settings/privacy" element={<SettingsPrivacy />} />
                  <Route path="/storybooks/:id/settings/export" element={<ExportMemories />} />
                  <Route path="/storybooks/:id/settings/export/:exportId" element={<ExportStatus />} />
                  <Route path="/storybooks/:id/settings/account" element={<Account />} />
                  <Route path="/storybooks/:id/settings/delete-account" element={<DeleteAccount />} />
                  <Route path="/help" element={<Help />} />
                  <Route path="/how-it-works" element={<HowItWorks />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/storybooks" element={<YourStorybooks />} />
                  <Route path="/try" element={<TryStory />} />
                  <Route path="/try/save" element={<TrySave />} />
                  <Route path="/stories/:slug" element={<PublicStory />} />
                  <Route path="/t/:key" element={<SettingsTextsByLink />} />
                  <Route path="/s/:code" element={<LinkedChapter />} />
                  <Route path="*" element={<NotFound />} />
                  {import.meta.env.DEV && ReaderTurnPrototype && <Route path="/prototypes/reader-turn" element={<ReaderTurnPrototype />} />}
                </Routes>
              </div>
            }
          />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

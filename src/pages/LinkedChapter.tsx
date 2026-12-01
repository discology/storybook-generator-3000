import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import TopBar from "../components/TopBar";
import { Chev, Loading, Masthead, Note, Sheet } from "../components/ui";
import { apiGet, apiSend, ApiError } from "../lib/api";
import { capitalize, possessive } from "../lib/format";
import Reader, { type SharedChapter } from "./Reader";

// A chapter someone in the family sent as a link (VSB-153). The passphrase
// comes after the # in the link, so it opens straight away; without it, or with
// a wrong one, this page asks for it. No sign-in, and nothing but this chapter.

const fromHash = () => {
  try {
    return decodeURIComponent(window.location.hash.replace(/^#/, "")).trim();
  } catch {
    return "";
  }
};

export default function LinkedChapter() {
  const { code = "" } = useParams();
  const [childName, setChildName] = useState<string | null>(null);
  const [closed, setClosed] = useState<"turned_off" | "missing" | null>(null);
  const [chapter, setChapter] = useState<SharedChapter | null>(null);
  const [passphrase, setPassphrase] = useState(fromHash);
  const [checking, setChecking] = useState(false);
  const [asked, setAsked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = async (value: string) => {
    setChecking(true);
    setError(null);
    try {
      const data: SharedChapter = await apiSend(`/api/s/${encodeURIComponent(code)}/open`, "POST", { passphrase: value });
      // Keep the passphrase in the address, so a refresh opens it again.
      window.history.replaceState(null, "", `${window.location.pathname}#${encodeURIComponent(value.trim())}`);
      setChapter(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 410) setClosed("turned_off");
      else if (err instanceof ApiError && err.status === 404) setClosed("missing");
      else setError(err instanceof ApiError ? err.message : "Couldn't open the chapter. Try again.");
      setAsked(true);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    apiGet(`/api/s/${encodeURIComponent(code)}`)
      .then((d: { childName: string }) => {
        setChildName(d.childName);
        const value = fromHash();
        if (value) void open(value);
        else setAsked(true);
      })
      .catch((err) => setClosed(err instanceof ApiError && err.status === 410 ? "turned_off" : "missing"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (chapter) return <Reader shared={chapter} />;

  if (closed)
    return (
      <div className="page">
        <TopBar wordmark />
        <Masthead title={closed === "turned_off" ? <>This link was<br />turned off.</> : <>This link<br />doesn't work.</>} style={{ paddingTop: 0 }} />
        <Sheet grow>
          <p>Ask the family for a new one.</p>
          <Link className="btn btn--outline" to="/try" style={{ marginTop: 18 }}>
            Make your own story <Chev />
          </Link>
        </Sheet>
      </div>
    );

  if (!childName || !asked) return <Loading />;

  return (
    <div className="page">
      <TopBar wordmark />
      <Masthead title={<>A chapter from<br />{possessive(childName)} story.</>} style={{ paddingTop: 0 }} />
      <Sheet grow>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (passphrase.trim()) void open(passphrase);
          }}
        >
          <div className="field">
            <label className="field__label field__label--strong" htmlFor="passphrase">
              Passphrase
            </label>
            <input
              id="passphrase"
              className="input"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="maple-otter-42"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="off"
            />
            <p className="field__hint">It's in the link you were sent, after the #. Or ask whoever sent it.</p>
          </div>
          {error && <Note kind="warn" style={{ marginTop: 12 }}>{error}</Note>}
          <button className="btn btn--lime btn--caps" style={{ marginTop: 18 }} disabled={checking || !passphrase.trim()}>
            {checking ? "Opening…" : "Read the chapter"} <Chev />
          </button>
        </form>
        <p className="t-small t-muted" style={{ marginTop: 16 }}>{capitalize(possessive(childName))} family sent you this chapter from their Vambie storybook.</p>
      </Sheet>
    </div>
  );
}

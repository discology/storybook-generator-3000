import { Link } from "react-router-dom";
import TopBar from "../components/TopBar";
import { Chev, Masthead, Sheet } from "../components/ui";

export default function NotFound() {
  return (
    <>
      <TopBar wordmark />
      <Masthead title="This page isn't in the book." sub="The link may be old, or the address may have a typo." art="magnifier" />
      <Sheet grow>
        <Link to="/" className="btn btn--lime">
          Go to the start <Chev />
        </Link>
      </Sheet>
    </>
  );
}

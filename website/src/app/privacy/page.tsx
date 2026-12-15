/**
 * privacy/page.tsx — what Chord Ava and sharpee.net collect about a person.
 *
 * The statements in `content.mdx` are claims about code, so each one has a
 * source to re-read before it is changed:
 *   - the app sends nothing: `tools/ide/PaneHost` holds no HTTP client, update
 *     feed or telemetry, and its one server is the loopback origin in
 *     `Hosting/LocalOrigin.cs`;
 *   - the author line of a new story: `Shell/StoryScaffold.cs`, `DefaultAuthor`;
 *   - what the site records: `src/components/analytics-beacon.tsx` (what the
 *     browser sends) and `src/app/api/p/route.ts` (what the server keeps);
 *   - the web server's access log: `deploy/sharpee.net-le-ssl.conf`
 *     (`CustomLog … combined`) and the server's own log rotation.
 * A change to any of those that the page does not follow makes the page false.
 *
 * Deliberately at the site's root and outside the navigation model: the page
 * speaks for the app and the whole site, not for one documentation section,
 * and a page under `/chord-writer` would also be bundled into the app's
 * Documentation tab (tools/ide/web/docs-tab/build.mjs). The download page
 * links to it.
 *
 * Public interface: the default-exported route component for `/privacy`.
 *
 * Owner context: website.
 */
import { DocPage } from "@/components/doc-page";
import Content from "./content.mdx";

export default function Page() {
  return (
    <DocPage title="Privacy">
      <Content />
    </DocPage>
  );
}

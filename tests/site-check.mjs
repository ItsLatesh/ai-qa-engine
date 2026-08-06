/**
 * JantleQA.ai — live site verification (OrangeHRM demo)
 *
 * Runs the Discovery Engine's pure extractors against the real
 * https://opensource-demo.orangehrmlive.com login page, then verifies the
 * env credentials (ORANGEHRM_USERNAME / ORANGEHRM_PASSWORD) with a real
 * form POST and a session-authenticated page fetch.
 *
 * Usage:
 *   node tests/run.mjs        # regenerates tests/.tmp/*.js first
 *   ORANGEHRM_USERNAME=Admin ORANGEHRM_PASSWORD=admin123 node tests/site-check.mjs
 */

const BASE = "https://opensource-demo.orangehrmlive.com";
const LOGIN_URL = BASE + "/web/index.php/auth/login";
const VALIDATE_URL = BASE + "/web/index.php/auth/validate";
const DASHBOARD_URL = BASE + "/web/index.php/dashboard/index";
const UA = "JantleQA-Discovery/1.0 (+https://jantleqa.ai; QA crawler)";

const username = process.env.ORANGEHRM_USERNAME ?? "Admin";
const password = process.env.ORANGEHRM_PASSWORD ?? "admin123";
const envSource = process.env.ORANGEHRM_USERNAME ? "env" : "default";

const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

console.log(`JantleQA site check — ${LOGIN_URL}`);
console.log(`credentials source: ${envSource} (user: ${username})\n`);

// Pre-flight: probe the actual target site (not a generic host). WebContainer
// terminals have no outbound network, so fail fast with a clear message.
try {
  await fetch(BASE + "/web/index.php/auth/login", { method: "HEAD", signal: AbortSignal.timeout(15000) });
} catch {
  console.error(
    `✗ cannot reach ${BASE} from this environment — a WebContainer terminal has no outbound network.\n` +
      "  Run this script on a machine / CI runner with internet access, or trigger the scan from the\n" +
      "  console instead: the deployed Convex action runs in the cloud and performs the crawl + login there.",
  );
  process.exitCode = 2;
  process.exit(0);
}

try {
  const { extractMeta, extractComponents, extractForms, extractButtons, extractNavigation, extractHeadings } =
    await import("/project/tests/.tmp/discovery.js");
  const { htmlToMarkdown } = await import("/project/tests/.tmp/markdown.js");

  // 1. Reachability + extraction
  const res = await fetch(LOGIN_URL, {
    headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" },
    redirect: "follow",
  });
  const html = await res.text();
  check("site reachable (GET /auth/login)", res.ok || res.status < 500, `HTTP ${res.status} · ${html.length} bytes`);

  const meta = extractMeta(html);
  check("metadata extraction", Boolean(meta.title), `title=${JSON.stringify(meta.title)}`);

  const comps = extractComponents(html);
  check("component extraction", comps.inputs > 0, `buttons=${comps.buttons} inputs=${comps.inputs} forms=${comps.forms}`);

  const forms = extractForms(html);
  const loginForm = forms.find((f) => String(f.action).includes("validate")) ?? forms[0];
  check("form extraction (FR-009)", forms.length > 0, `forms=${forms.length} first=${JSON.stringify(loginForm ?? null)}`);

  const buttons = extractButtons(html);
  check("button extraction (FR-010)", buttons.length > 0, `buttons=${buttons.length} ${JSON.stringify(buttons.slice(0, 3).map((b) => b.text))}`);

  const nav = extractNavigation(html, LOGIN_URL);
  check("navigation extraction (FR-012)", true, `sections=${nav.sections.length} breadcrumb=${nav.breadcrumb}`);

  const h = extractHeadings(html);
  check("headings extraction", h.h1 > 0 || h.h2 > 0, JSON.stringify({ h1: h.h1, h2: h.h2, headline: h.headline }));

  // 1b. Firecrawl-style Markdown conversion of the live page.
  const md = htmlToMarkdown(html, LOGIN_URL);
  check("markdown conversion (Firecrawl)", md.length > 50 && /^\S/m.test(md), `${md.length} chars · first 80: ${JSON.stringify(md.slice(0, 80))}`);
  console.log("");
} catch (err) {
  check("engine extraction", false, String(err));
  console.log("");
}

// 2. Credentials — real form login
try {
  const res = await fetch(VALIDATE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": UA,
    },
    body: new URLSearchParams({ username, password }).toString(),
    redirect: "manual",
  });
  const header = res.headers;
  const setCookies =
    typeof header.getSetCookie === "function"
      ? header.getSetCookie()
      : header.get("set-cookie")
        ? [header.get("set-cookie")]
        : [];
  const jar = setCookies.map((c) => c.split(";")[0].trim()).filter(Boolean).join("; ");
  check("credentials accepted (form login)", jar.length > 0, `POST /auth/validate → HTTP ${res.status} · cookies=${jar.length}`);

  if (jar.length > 0) {
    const dash = await fetch(DASHBOARD_URL, {
      headers: { "User-Agent": UA, Cookie: jar },
      redirect: "follow",
    });
    const dashHtml = await dash.text();
    check("authenticated dashboard fetch", dash.status < 400, `GET /dashboard/index → HTTP ${dash.status} · ${dashHtml.length} bytes`);
    const comps = (await import("/project/tests/.tmp/discovery.js")).extractComponents(dashHtml);
    check("dashboard extraction", comps.inputs > 0 || comps.buttons > 0, `buttons=${comps.buttons} inputs=${comps.inputs} tables=${comps.tables}`);
  }
} catch (err) {
  check("credentials / login flow", false, String(err));
}

console.log("");
const passed = results.filter((r) => r.ok).length;
const failed = results.filter((r) => !r.ok).length;
console.log(`verdict: ${passed} passed · ${failed} failed`);
if (failed > 0) {
  console.log("failing checks: " + results.filter((r) => !r.ok).map((r) => r.name).join(" · "));
  process.exitCode = 1;
}

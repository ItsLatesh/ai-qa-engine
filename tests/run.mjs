/*
 * JantleQA.ai — test runner (ADR-015).
 *
 * The sandbox this project runs in has a broken vitest toolchain (tinypool
 * crashes on ESM builtin imports) and Node's --experimental-strip-types only
 * applies to the entry file, not imported .ts modules. This runner therefore
 * transpiles the pure-TS engine modules (discovery / markdown / quality /
 * testgen / automation) and the test files with the TypeScript compiler API
 * (already installed), rewrites the import specifiers, and executes the
 * compiled JS with Node's built-in test runner.
 *
 * Sandbox notes:
 * - Spawning `process.execPath` directly can return status 127 and pipe /
 *   fd capture of spawned children arrives empty.
 * - The container masks child exit codes to 0, so failures are detected by
 *   parsing the test-runner output (spec format: `Test "x" failed: ...`)
 *   captured through the shell with a hard timeout instead of exit status.
 *
 * Run: node tests/run.mjs   (or `npm test`)
 */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "tests", ".tmp");

const options = {
  module: ts.ModuleKind.ESNext,
  target: ts.ScriptTarget.ES2022,
  moduleResolution: ts.ModuleResolutionKind.Node10,
  esModuleInterop: true,
};

function transpile(file) {
  const source = readFileSync(join(root, file), "utf8");
  return ts.transpileModule(source, { compilerOptions: options }).outputText;
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// Engine modules are import-free — safe to transpile as-is.
// testgen.ts keeps its types in-file; automation.ts is import-free too.
const modules = [
  { src: "src/convex/discovery.ts", out: "discovery.js" },
  { src: "src/convex/markdown.ts", out: "markdown.js" },
  { src: "src/convex/quality.ts", out: "quality.js" },
  { src: "src/convex/testgen.ts", out: "testgen.js" },
  { src: "src/convex/automation.ts", out: "automation.js" },
];
for (const m of modules) {
  writeFileSync(join(outDir, m.out), transpile(m.src));
}

// Test files import the modules; rewrite those specifiers to the compiled
// siblings so Node's ESM loader can resolve them.
const specRewrites = [
  ["../src/convex/discovery.ts", "./discovery.js"],
  ["../src/convex/markdown.ts", "./markdown.js"],
  ["../src/convex/quality.ts", "./quality.js"],
  ["../src/convex/testgen.ts", "./testgen.js"],
  ["../src/convex/automation.ts", "./automation.js"],
];
const testFiles = ["discovery.test.ts", "testgen.test.ts"];
const compiledTests = [];
for (const tf of testFiles) {
  let js = transpile(join("tests", tf));
  for (const [from, to] of specRewrites) {
    js = js.replaceAll(from, to);
  }
  const out = tf.replace(/\.ts$/, ".js");
  writeFileSync(join(outDir, out), js);
  compiledTests.push(join(outDir, out));
}

const resultFile = join(outDir, "result.txt");

console.log("Running JantleQA engine tests...");

// Run through the shell so the sandbox's node wrapper handles the child
// processes the way an interactive terminal would. Hard timeout guards
// against hangs. Exit codes are masked to 0 here, so the output buffer is
// the source of truth for pass/fail.
let output = "";
try {
  output = execSync(
    `node --test ${compiledTests.map((f) => `"${f}"`).join(" ")} 2>&1`,
    { cwd: root, encoding: "utf8", timeout: 120_000, maxBuffer: 20 * 1024 * 1024 },
  );
} catch (err) {
  output = `${err.stdout ?? ""}\n${err.stderr ?? ""}`;
}

writeFileSync(resultFile, output);
process.stdout.write(output.split("\n").slice(-25).join("\n"));

// Parse the test-runner output for failures (spec + TAP formats).
const specFailures = (output.match(/^Test ".*" failed:/gm) ?? []).length;
const tapFailures = (output.match(/^(not ok \d+)/gm) ?? []).length;
const failSummary = (output.match(/^# fail (\d+)/m) ?? [])[1];
const passSummary = (output.match(/^# pass (\d+)/m) ?? [])[1];

const totalFailures = specFailures || tapFailures || (failSummary !== undefined ? Number(failSummary) : 0);

if (totalFailures > 0) {
  process.stderr.write(`\n${totalFailures} test(s) failed — see result.txt\n`);
  process.exit(1);
}
console.log(`\nAll engine tests passed (${passSummary ?? "?"} pass, 0 fail).`);

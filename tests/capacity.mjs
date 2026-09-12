/*
 * JantleQA.ai — capacity probe.
 *
 * Answers: "how many test cases can the platform generate per page?"
 * Contract: MIN_CASES_PER_PAGE (1,000) floor · MAX_CASES_PER_PAGE (2,000)
 * cap per page, scaling with page richness. Run: node tests/capacity.mjs
 */
import {
  MAX_CASES_PER_PAGE,
  MIN_CASES_PER_PAGE,
  generateTestCases,
  perPageTarget,
} from "./.tmp/testgen.js";

function simplePage(url) {
  return {
    url,
    title: "Simple",
    headings: { h1: 1, h2: 0, headline: "Simple" },
    forms: [],
    tables: [],
    navigation: { sections: [] },
  };
}

function richPage(url) {
  return {
    url,
    title: "Rich",
    headings: { h1: 1, h2: 4, headline: "Rich" },
    forms: [
      {
        action: "/save",
        method: "post",
        fields: 8,
        requiredFields: 3,
        hasValidation: true,
        hasLabels: true,
        fieldNames: ["a", "b", "c"],
      },
    ],
    tables: [{ headerCells: 6, rows: 20, sortable: true, filterable: true }],
    navigation: { sections: [{ section: "nav", links: [{ href: url + "/x", text: "X" }] }] },
    interactive: 60,
  };
}

function extremePage(url) {
  return {
    url,
    title: "Extreme",
    headings: { h1: 1, h2: 8, headline: "Extreme" },
    forms: Array.from({ length: 6 }, () => ({
      action: "/s",
      method: "post",
      fields: 10,
      requiredFields: 4,
      hasValidation: true,
      hasLabels: true,
      fieldNames: ["a", "b"],
    })),
    tables: Array.from({ length: 4 }, () => ({
      headerCells: 8,
      rows: 30,
      sortable: true,
      filterable: true,
    })),
    navigation: { sections: [{ section: "nav", links: [{ href: url + "/y", text: "Y" }] }] },
    interactive: 150,
  };
}

console.log(`contract per page: min=${MIN_CASES_PER_PAGE} max=${MAX_CASES_PER_PAGE}`);
for (const [name, page] of [
  ["simple", simplePage("https://example.com/simple")],
  ["rich", richPage("https://example.com/rich")],
  ["extreme", extremePage("https://example.com/extreme")],
]) {
  const t0 = performance.now();
  const { cases, stats } = generateTestCases([page]);
  const ms = Math.round(performance.now() - t0);
  const s = stats[0];
  console.log(
    `${name}: target=${s.target} generated=${cases.length} ` +
      `(structural=${s.structural} interactions=${s.interactions} responsive=${s.responsive} resilience=${s.resilience} matrix=${s.matrix}) ` +
      `uniqueIds=${new Set(cases.map((c) => c.id)).size} in ${ms}ms`,
  );
}

const sets = [
  ["10 mixed pages", ["simple", "rich", "extreme", "simple", "rich", "simple", "rich", "simple", "rich", "simple"]],
];
for (const [label, kinds] of sets) {
  const pages = kinds.map((k, i) =>
    k === "simple"
      ? simplePage(`https://example.com/${k}-${i}`)
      : k === "rich"
        ? richPage(`https://example.com/${k}-${i}`)
        : extremePage(`https://example.com/${k}-${i}`),
  );
  const t0 = performance.now();
  const { cases, stats } = generateTestCases(pages);
  const ms = Math.round(performance.now() - t0);
  const per = stats.map((s) => s.generated).join(",");
  console.log(
    `${label}: total=${cases.length} perPage=[${per}] uniqueIds=${new Set(cases.map((c) => c.id)).size} in ${ms}ms`,
  );
}

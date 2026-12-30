import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch({ headless: true });
const base = "http://127.0.0.1:5180";
let total = 0;
for (const direction of ["paper", "graphite"]) {
  for (const [label, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto(`${base}/?direction=${direction}`, { waitUntil: "networkidle" });
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    console.log(`\n=== ${direction}/${label}: ${results.violations.length} violations ===`);
    for (const violation of results.violations) {
      total += violation.nodes.length;
      console.log(`- [${violation.impact}] ${violation.id}: ${violation.help} (${violation.nodes.length})`);
      for (const node of violation.nodes.slice(0, 4)) {
        console.log(`    ${node.target.join(" ")} :: ${node.failureSummary?.replace(/\n/g, " ").slice(0, 180)}`);
      }
    }
    await context.close();
  }
}
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.locator(".mobile-agenda .toolbar .btn--primary, .mobile-agenda .toolbar .btn--secondary").first().click();
  await page.locator("dialog[open]").waitFor();
  const results = await new AxeBuilder({ page }).include("dialog[open]").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  console.log(`\n=== mobile dialog: ${results.violations.length} violations ===`);
  for (const violation of results.violations) {
    total += violation.nodes.length;
    console.log(`- [${violation.impact}] ${violation.id}: ${violation.help} (${violation.nodes.length})`);
    for (const node of violation.nodes.slice(0, 4)) console.log(`    ${node.target.join(" ")} :: ${node.failureSummary?.replace(/\n/g, " ").slice(0, 180)}`);
  }
  await context.close();
}
await browser.close();
console.log(`\nTotal violating nodes: ${total}`);

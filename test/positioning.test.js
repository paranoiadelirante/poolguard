import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Winner-positioning guard: two doors in the hero, exit alerts promoted,
// questions as headings, scout chip on cards, plain language EN+PT,
// and no generic-AI visual tells creeping back in.
const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");

test("hero has two doors: check before buying, know when to get out", () => {
  assert.match(html, /hero-doors/);
  assert.match(html, /id="hero-watch"/);
  assert.match(app, /Know when to get out/);
  assert.match(app, /Saiba quando sair/);
  assert.match(app, /never a buy signal/);
  assert.match(app, /nunca sinal de compra/);
});

test("exit alerts tab comes before brief and track record", () => {
  assert.ok(html.indexOf('id="tab-watch"') < html.indexOf('id="tab-brief"'));
  assert.ok(html.indexOf('id="tab-watch"') < html.indexOf('id="tab-journal"'));
});

test("detail asks plain questions and puts watch action up top", () => {
  assert.match(app, /question-grid/);
  assert.match(app, /Can you sell\?/);
  assert.match(app, /Dá pra vender\?/);
  assert.match(app, /watch-pool-top/);
  assert.match(app, /scout-chip/);
});

test("no generic AI visual tells", () => {
  assert.doesNotMatch(css, /linear-gradient|backdrop-filter|blur\(/);
  assert.doesNotMatch(css, /#8b5cf6|#a855f7|purple/i);
});

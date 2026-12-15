import { test } from "node:test";
import assert from "node:assert/strict";
import { agentCard } from "../lib/agent-card.js";

test("agent card lists callable endpoints with absolute URLs", () => {
  const card = agentCard("https://example.test");
  assert.equal(card.name, "PoolGuard");
  assert.ok(card.endpoints.length >= 6);
  for (const e of card.endpoints) {
    assert.equal(e.method, "GET");
    assert.ok(e.url.startsWith("https://example.test/api/"), e.url);
  }
  assert.ok(card.endpoints.some((e) => e.path === "/api/brief"));
});

test("agent card declares read-only safety", () => {
  const card = agentCard();
  assert.equal(card.safety.readOnly, true);
  assert.equal(card.safety.wallet, false);
  assert.equal(card.safety.investmentAdvice, false);
});

test("agent card exposes the scoring model for other agents", () => {
  const card = agentCard();
  assert.equal(card.scoring.factors.reduce((sum, f) => sum + f.maxPoints, 0), 100);
  assert.equal(card.scoring.bands.length, 3);
  assert.match(card.scoring.missingData, /never become real zeros/);
});

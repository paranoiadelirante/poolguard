import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseMintAccount,
  holderConcentration,
  buildTokenChecks,
  fetchTokenChecks,
  drainTest,
} from "../lib/token-checks.js";

const MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

function mintAccount({ mintAuthority = null, freezeAuthority = null, supply = "1000000" } = {}) {
  return {
    data: {
      parsed: {
        type: "mint",
        info: { mintAuthority, freezeAuthority, supply, decimals: 6, isInitialized: true },
      },
    },
  };
}

test("parseMintAccount reads authorities and supply", () => {
  const mint = parseMintAccount(mintAccount({ mintAuthority: "Auth111" }));
  assert.equal(mint.mintAuthority, "Auth111");
  assert.equal(mint.freezeAuthority, null);
  assert.equal(mint.supplyRaw, "1000000");
  assert.equal(parseMintAccount(null), null);
  assert.equal(parseMintAccount({ data: { parsed: { type: "account", info: {} } } }), null);
});

test("active mint/freeze authority are danger, revoked are ok", () => {
  const risky = buildTokenChecks({
    mint: parseMintAccount(mintAccount({ mintAuthority: "A", freezeAuthority: "B" })),
    largestAccounts: [{ amount: "1000" }],
  });
  assert.equal(risky.checks.find((c) => c.key === "mint-authority").severity, "danger");
  assert.equal(risky.checks.find((c) => c.key === "freeze-authority").severity, "danger");
  assert.match(risky.en, /red flags/);
  assert.match(risky.pt, /sinais de alerta/);

  const clean = buildTokenChecks({
    mint: parseMintAccount(mintAccount()),
    largestAccounts: Array.from({ length: 20 }, () => ({ amount: "1000" })),
  });
  assert.ok(clean.checks.every((c) => c.severity === "ok"));
  assert.match(clean.en, /does not make the token safe/);
});

test("holder concentration thresholds and account caveat", () => {
  const concentrated = holderConcentration(
    [{ amount: "600000" }, { amount: "300000" }],
    "1000000",
  );
  assert.equal(concentrated.top1Pct, 60);
  assert.equal(concentrated.top10Pct, 90);

  const built = buildTokenChecks({
    mint: parseMintAccount(mintAccount()),
    largestAccounts: [{ amount: "600000" }, { amount: "300000" }],
  });
  const check = built.checks.find((c) => c.key === "holder-concentration");
  assert.equal(check.severity, "danger");
  assert.match(check.en, /accounts, not people/);
  assert.match(check.pt, /contas, não pessoas/);

  assert.equal(holderConcentration(null, "100"), null);
  assert.equal(holderConcentration([{ amount: "1" }], "0"), null);
  assert.equal(holderConcentration([{ amount: "x" }], "100"), null);
});

test("missing concentration data is a warning, never ok", () => {
  const built = buildTokenChecks({ mint: parseMintAccount(mintAccount()), largestAccounts: null });
  const check = built.checks.find((c) => c.key === "holder-concentration");
  assert.equal(check.severity, "warn");
  assert.match(check.en, /could not be read/);
});

test("fetchTokenChecks calls RPC per method and builds checks", async () => {
  const methods = [];
  const fakeFetch = async (url, options) => {
    const { method } = JSON.parse(options.body);
    methods.push(method);
    const value = method === "getAccountInfo"
      ? mintAccount({ freezeAuthority: "Freezer" })
      : method === "getTokenLargestAccounts" ? [{ amount: "10000" }]
      : { amount: "1000000", decimals: 6 };
    return { ok: true, json: async () => ({ result: { value } }) };
  };
  const result = await fetchTokenChecks(MINT, fakeFetch);
  assert.deepEqual(methods, [
    "getAccountInfo",
    "getTokenLargestAccounts",
  ]);
  assert.equal(result.status, "checked");
  assert.equal(result.mintAddress, MINT);
  assert.equal(result.checks.find((c) => c.key === "freeze-authority").severity, "danger");
});

test("fetchTokenChecks never throws and never calls unknown safe", async () => {
  const down = await fetchTokenChecks(MINT, async () => { throw new Error("boom"); });
  assert.equal(down.status, "unavailable");
  assert.match(down.en, /could not check/);
  assert.match(down.en, /not the same as safe/);

  const http = await fetchTokenChecks(MINT, async () => ({ ok: false, status: 429 }));
  assert.equal(http.status, "unavailable");
  assert.match(http.en, /could not check/);

  const missing = await fetchTokenChecks(MINT, async () => ({
    ok: true,
    json: async () => ({ result: { value: null } }),
  }));
  assert.equal(missing.status, "unavailable");

  let called = false;
  const invalid = await fetchTokenChecks("not an address!", async () => { called = true; });
  assert.equal(invalid.status, "unavailable");
  assert.equal(called, false);
});

test("concentration falls back to the next endpoint when the first rate-limits", async () => {
  const seen = [];
  const fakeFetch = async (url, options) => {
    const { method } = JSON.parse(options.body);
    seen.push(`${url} ${method}`);
    if (method === "getAccountInfo") {
      return { ok: true, json: async () => ({ result: { value: mintAccount() } }) };
    }
    if (url.includes("magicblock")) return { ok: false, status: 403 };
    if (url.includes("mainnet-beta")) return { ok: false, status: 429 };
    return { ok: true, json: async () => ({ result: { value: [{ amount: "600000" }] } }) };
  };
  const result = await fetchTokenChecks(MINT, fakeFetch);
  const check = result.checks.find((c) => c.key === "holder-concentration");
  assert.equal(check.severity, "danger");
  assert.equal(check.top1Pct, 60);
  assert.ok(seen.some((s) => s.includes("magicblock") && s.includes("getTokenLargestAccounts")));
  assert.ok(seen.some((s) => s.includes("publicnode") && s.includes("getTokenLargestAccounts")));
});

test("concentration falls back to getProgramAccounts when largest-accounts is rate-limited everywhere", async () => {
  const amountB64 = (n) => {
    const bytes = new Uint8Array(8);
    new DataView(bytes.buffer).setBigUint64(0, BigInt(n), true);
    return Buffer.from(bytes).toString("base64");
  };
  const fakeFetch = async (url, options) => {
    const { method } = JSON.parse(options.body);
    if (method === "getAccountInfo") {
      return {
        ok: true,
        json: async () => ({
          result: { value: { ...mintAccount(), owner: "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb" } },
        }),
      };
    }
    if (method === "getTokenLargestAccounts") return { ok: false, status: 429 };
    assert.equal(method, "getProgramAccounts");
    return {
      ok: true,
      json: async () => ({
        result: [600000, 300000, 100000].map((n) => ({
          account: { data: [amountB64(n), "base64"] },
        })),
      }),
    };
  };
  const result = await fetchTokenChecks(MINT, fakeFetch, undefined, {
    reserveInUsd: "10000", fdvUsd: "100000",
  });
  assert.equal(result.concentration.top1Pct, 60);
  assert.equal(result.concentration.top10Pct, 100);
  const drain = result.checks.find((c) => c.key === "drain-test");
  assert.equal(drain.multiple, 6);
});

test("drain test compares largest account paper value with pool liquidity", () => {
  const concentration = { top1Pct: 60, top10Pct: 90, accountsChecked: 2 };
  const drain = drainTest(concentration, { reserveInUsd: "10000", fdvUsd: "100000" });
  assert.equal(drain.top1PaperUsd, 60000);
  assert.equal(drain.multiple, 6);
  assert.equal(drainTest(concentration, { reserveInUsd: null, fdvUsd: 100 }), null);
  assert.equal(drainTest(null, { reserveInUsd: 100, fdvUsd: 100 }), null);

  const built = buildTokenChecks({
    mint: parseMintAccount(mintAccount()),
    largestAccounts: [{ amount: "600000" }, { amount: "300000" }],
    poolContext: { reserveInUsd: "10000", fdvUsd: "100000" },
  });
  const check = built.checks.find((c) => c.key === "drain-test");
  assert.equal(check.severity, "danger");
  assert.match(check.en, /Drain test/);
  assert.match(check.pt, /Teste de drenagem/);
  assert.match(check.pt, /cofre do próprio pool/);

  const noContext = buildTokenChecks({
    mint: parseMintAccount(mintAccount()),
    largestAccounts: [{ amount: "1000" }],
  });
  assert.equal(noContext.checks.find((c) => c.key === "drain-test"), undefined);
});

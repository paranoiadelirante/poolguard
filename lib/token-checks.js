// Token contract checks — read-only, straight from Solana mainnet RPC.
//
// PoolGuard's score reads pool market data (CoinGecko). This module adds
// the contract layer the score cannot see, in plain language:
//   - Can someone still create more of this token? (mint authority)
//   - Can someone freeze your tokens so you cannot sell? (freeze authority)
//   - Do a few wallets hold most of the supply? (largest token accounts)
//
// Rules, same as the rest of PoolGuard: deterministic, bilingual, and
// honest about missing data. If the RPC cannot answer, the result says
// "could not check" — it never guesses "safe". Checks are warnings next
// to the report; they do not change the 0-100 score, so scores stay
// comparable over time. No wallet, no signing, no orders.

export const SOLANA_RPC_URL = "https://api.mainnet-beta.solana.com";
const ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function unavailable(reasonEn, reasonPt) {
  return {
    status: "unavailable",
    source: "Solana mainnet RPC (read-only)",
    checks: [],
    en: `Token contract checks: could not check — ${reasonEn}. Unknown is not the same as safe.`,
    pt: `Checagem do contrato do token: não deu pra conferir — ${reasonPt}. Desconhecido não é o mesmo que seguro.`,
  };
}

/** Parse a jsonParsed mint account into the fields the checks need. */
export function parseMintAccount(accountValue) {
  const parsed = accountValue?.data?.parsed;
  const info = parsed?.info;
  if (!info || (parsed.type !== "mint" && info.mintAuthority === undefined && info.supply === undefined)) {
    return null;
  }
  return {
    mintAuthority: info.mintAuthority ?? null,
    freezeAuthority: info.freezeAuthority ?? null,
    supplyRaw: info.supply ?? null,
    decimals: typeof info.decimals === "number" ? info.decimals : null,
    isInitialized: info.isInitialized !== false,
  };
}

/**
 * Share of supply held by the largest token accounts.
 * Note: these are token accounts, not people — a pool vault or an
 * exchange wallet counts as one account. The report says so plainly.
 */
export function holderConcentration(largestAccounts, supplyRaw) {
  const supply = Number(supplyRaw);
  if (!Array.isArray(largestAccounts) || !Number.isFinite(supply) || supply <= 0) return null;
  const amounts = largestAccounts
    .map((a) => Number(a?.amount))
    .filter((n) => Number.isFinite(n) && n >= 0)
    .sort((a, b) => b - a);
  if (!amounts.length) return null;
  const pct = (n) => Math.min(100, (n / supply) * 100);
  return {
    accountsChecked: amounts.length,
    top1Pct: pct(amounts[0]),
    top10Pct: pct(amounts.slice(0, 10).reduce((s, n) => s + n, 0)),
  };
}

function fmtUsd(n) {
  if (!Number.isFinite(n)) return "n/a";
  if (n >= 1000) return `$${Math.round(n).toLocaleString("en-US")}`;
  return `$${n.toFixed(2)}`;
}

/**
 * Drain test: what the largest account's tokens are worth on paper
 * (its share of supply x headline value) versus the money actually in
 * this pool. If one account holds paper value many times the pool's
 * liquidity, its exit alone can empty the pool. Caveat stated in the
 * report: the largest account may be the pool's own vault or an
 * exchange wallet, not a person about to sell.
 */
export function drainTest(concentration, poolContext) {
  const reserve = Number(poolContext?.reserveInUsd);
  const fdv = Number(poolContext?.fdvUsd);
  if (!concentration || !Number.isFinite(reserve) || reserve <= 0
    || !Number.isFinite(fdv) || fdv <= 0) return null;
  const top1PaperUsd = (concentration.top1Pct / 100) * fdv;
  return { top1PaperUsd, reserveInUsd: reserve, multiple: top1PaperUsd / reserve };
}

/** Build the plain-language checks from already-fetched RPC facts. */
export function buildTokenChecks({ mint, largestAccounts, supplyRaw, poolContext } = {}) {
  if (!mint) return unavailable("the token account could not be read", "a conta do token não pôde ser lida");
  const checks = [];

  if (mint.mintAuthority) {
    checks.push({
      key: "mint-authority",
      severity: "danger",
      en: "Someone can still create more of this token (mint authority is active). New supply can be printed at any time and dilute holders.",
      pt: "Alguém ainda pode criar mais deste token (a autoridade de emissão, mint authority, está ativa). Nova oferta pode ser impressa a qualquer momento e diluir quem detém.",
    });
  } else {
    checks.push({
      key: "mint-authority",
      severity: "ok",
      en: "Nobody can create more of this token (mint authority is revoked). The supply cannot be inflated by printing.",
      pt: "Ninguém pode criar mais deste token (a autoridade de emissão, mint authority, foi revogada). A oferta não pode ser inflada imprimindo mais.",
    });
  }

  if (mint.freezeAuthority) {
    checks.push({
      key: "freeze-authority",
      severity: "danger",
      en: "Someone can freeze token accounts (freeze authority is active). A frozen account cannot sell — your exit can be switched off.",
      pt: "Alguém pode congelar contas do token (a autoridade de congelamento, freeze authority, está ativa). Conta congelada não vende — sua saída pode ser desligada.",
    });
  } else {
    checks.push({
      key: "freeze-authority",
      severity: "ok",
      en: "Nobody can freeze your tokens (freeze authority is revoked). Your ability to sell cannot be switched off that way.",
      pt: "Ninguém pode congelar seus tokens (a autoridade de congelamento, freeze authority, foi revogada). Sua capacidade de vender não pode ser desligada desse jeito.",
    });
  }

  const concentration = holderConcentration(largestAccounts, supplyRaw ?? mint.supplyRaw);
  if (!concentration) {
    checks.push({
      key: "holder-concentration",
      severity: "warn",
      en: "Holder concentration could not be read, so we cannot tell whether a few wallets hold most of the supply.",
      pt: "A concentração de detentores não pôde ser lida, então não dá pra saber se poucas carteiras detêm a maior parte da oferta.",
    });
  } else {
    const { top1Pct, top10Pct, accountsChecked } = concentration;
    const severity = top10Pct >= 80 || top1Pct >= 50 ? "danger" : top10Pct >= 50 ? "warn" : "ok";
    const tailEn = severity === "ok"
      ? "No small group obviously controls the supply."
      : "If those accounts sell, the price can collapse; if they coordinate, they control the market.";
    const tailPt = severity === "ok"
      ? "Nenhum grupo pequeno controla a oferta de forma óbvia."
      : "Se essas contas venderem, o preço pode desabar; se agirem juntas, controlam o mercado.";
    checks.push({
      key: "holder-concentration",
      severity,
      top1Pct,
      top10Pct,
      accountsChecked,
      en: `The 10 largest token accounts hold ${top10Pct.toFixed(1)}% of all tokens (largest single account: ${top1Pct.toFixed(1)}%). These are accounts, not people — a pool vault or exchange wallet counts as one. ${tailEn}`,
      pt: `As 10 maiores contas do token detêm ${top10Pct.toFixed(1)}% de todos os tokens (maior conta sozinha: ${top1Pct.toFixed(1)}%). São contas, não pessoas — o cofre de um pool ou a carteira de uma corretora conta como uma. ${tailPt}`,
    });
  }

  const drain = drainTest(concentration, poolContext);
  if (drain) {
    const severity = drain.multiple >= 2 ? "danger" : drain.multiple >= 0.5 ? "warn" : "ok";
    const mult = drain.multiple >= 10 ? drain.multiple.toFixed(0) : drain.multiple.toFixed(1);
    checks.push({
      key: "drain-test",
      severity,
      top1PaperUsd: drain.top1PaperUsd,
      reserveInUsd: drain.reserveInUsd,
      multiple: drain.multiple,
      en: `Drain test: the largest account's tokens are worth ${fmtUsd(drain.top1PaperUsd)} on paper, ${mult}x the ${fmtUsd(drain.reserveInUsd)} actually in this pool. ${severity === "ok" ? "One account exiting would not by itself empty this pool." : drain.multiple >= 1 ? "If that account is a person and sells here, there is not enough money in the pool to pay them — the price collapses on the way out." : "If that account is a person and sells here, it would take a large share of the pool's money and move the price hard on the way out."} The largest account can also be the pool's own vault or an exchange wallet, which is why this is a warning to read, not proof.`,
      pt: `Teste de drenagem: os tokens da maior conta valem ${fmtUsd(drain.top1PaperUsd)} no papel, ${mult}x os ${fmtUsd(drain.reserveInUsd)} que realmente estão neste pool. ${severity === "ok" ? "Uma conta saindo, sozinha, não esvaziaria este pool." : drain.multiple >= 1 ? "Se essa conta for uma pessoa e vender aqui, não há dinheiro suficiente no pool pra pagar — o preço desaba na saída." : "Se essa conta for uma pessoa e vender aqui, leva uma fatia grande do dinheiro do pool e derruba o preço na saída."} A maior conta também pode ser o cofre do próprio pool ou a carteira de uma corretora, por isso isto é um aviso pra ler, não uma prova.`,
    });
  }

  const worst = checks.some((c) => c.severity === "danger")
    ? "danger"
    : checks.some((c) => c.severity === "warn") ? "warn" : "ok";
  return {
    status: "checked",
    source: "Solana mainnet RPC (read-only)",
    mintAuthority: mint.mintAuthority,
    freezeAuthority: mint.freezeAuthority,
    concentration,
    checks,
    en: worst === "danger"
      ? "Token contract checks: red flags found below. They do not change the score — read them before trusting the number."
      : worst === "warn"
        ? "Token contract checks: mostly clear, with a warning below. They do not change the score."
        : "Token contract checks: no contract red flags found. That removes some traps; it does not make the token safe.",
    pt: worst === "danger"
      ? "Checagem do contrato do token: sinais de alerta abaixo. Eles não mudam a nota — leia antes de confiar no número."
      : worst === "warn"
        ? "Checagem do contrato do token: quase tudo limpo, com um aviso abaixo. Eles não mudam a nota."
        : "Checagem do contrato do token: nenhum sinal de alerta no contrato. Isso remove algumas armadilhas; não torna o token seguro.",
  };
}

async function rpcCall(rpcUrl, method, params, fetchImpl) {
  const response = await fetchImpl(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: method, method, params }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const body = await response.json();
  if (body.error) throw new Error(body.error.message || `RPC error ${body.error.code}`);
  return body.result;
}

// Keyless public endpoints. Observed live 2026-12-22: mainnet-beta and
// PublicNode rate-limit getTokenLargestAccounts (429), dRPC answers
// "chain is not available on free plan", and MagicBlock's public
// endpoint is the keyless one that serves that method — so it goes
// first for the concentration call below, not for mint reads.
export const SOLANA_RPC_FALLBACKS = [
  "https://rpc.magicblock.app/mainnet",
  "https://solana-rpc.publicnode.com",
];

export const TOKEN_PROGRAMS = [
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
];

/**
 * Decode getProgramAccounts token accounts whose data was sliced to
 * the 8-byte little-endian amount at offset 64 (token account layout:
 * mint 0-32, owner 32-64, amount 64-72). Returns [{amount}] like
 * getTokenLargestAccounts, or null when nothing usable came back.
 */
export function parseProgramTokenAccounts(result) {
  if (!Array.isArray(result) || !result.length) return null;
  const accounts = [];
  for (const entry of result) {
    const b64 = entry?.account?.data?.[0];
    if (typeof b64 !== "string") continue;
    try {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      if (bytes.length < 8) continue;
      const amount = Number(new DataView(bytes.buffer).getBigUint64(0, true));
      if (Number.isFinite(amount)) accounts.push({ amount });
    } catch { /* skip undecodable account */ }
  }
  return accounts.length ? accounts : null;
}

/**
 * Last-resort concentration read: every token account for the mint via
 * getProgramAccounts, amount bytes only. Observed live 2026-12-22:
 * this answers on mainnet-beta while getTokenLargestAccounts 429s on
 * every keyless endpoint tried (MagicBlock 403 from datacenter IPs).
 * A popular token has 100k+ accounts (42 MB) — read with a hard byte
 * cap and give up honestly past it; long-tail pools, PoolGuard's
 * focus, are far below the cap.
 */
async function largestViaProgramAccounts(rpcUrl, mintAddress, programId, fetchImpl) {
  if (!TOKEN_PROGRAMS.includes(programId)) return null;
  const MAX_BYTES = 8_000_000;
  const response = await fetchImpl(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "getProgramAccounts",
      method: "getProgramAccounts",
      params: [programId, {
        encoding: "base64",
        dataSlice: { offset: 64, length: 8 },
        filters: [{ memcmp: { offset: 0, bytes: mintAddress } }],
      }],
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  let body;
  if (response.body?.getReader) {
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > MAX_BYTES) {
        await reader.cancel();
        throw new Error("too many token accounts to read concentration safely");
      }
      chunks.push(value);
    }
    const all = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { all.set(chunk, offset); offset += chunk.length; }
    body = JSON.parse(new TextDecoder().decode(all));
  } else {
    body = await response.json();
  }
  if (body.error) throw new Error(body.error.message || `RPC error ${body.error.code}`);
  return parseProgramTokenAccounts(body.result);
}

/** Try one RPC method across endpoints until one answers. */
async function rpcAcrossEndpoints(endpoints, method, params, fetchImpl) {
  let lastError = null;
  for (const endpoint of endpoints) {
    try {
      return { value: await rpcCall(endpoint, method, params, fetchImpl), error: null };
    } catch (error) {
      lastError = error;
    }
  }
  return { value: null, error: lastError };
}

/**
 * Fetch mint + largest accounts as separate RPC calls, each with its
 * own endpoint fallback. (getTokenLargestAccounts is rate-limited on
 * the public endpoint — observed live 2026-12-22 returning 429 while
 * getAccountInfo answered — so a failed concentration read on one
 * endpoint must try the next, not give up. Supply comes from the mint
 * account itself, no extra call. Any remaining gap is reported, not
 * hidden.) Never throws: total failure is an honest "could not check".
 */
export async function fetchTokenChecks(mintAddress, fetchImpl = fetch, rpcUrl = SOLANA_RPC_URL, poolContext = null) {
  if (typeof mintAddress !== "string" || !ADDRESS_RE.test(mintAddress)) {
    return unavailable("no valid token address was provided", "nenhum endereço de token válido foi informado");
  }
  const endpoints = [rpcUrl, ...SOLANA_RPC_FALLBACKS].filter(
    (url, i, all) => all.indexOf(url) === i,
  );
  const mintCall = await rpcAcrossEndpoints(
    endpoints, "getAccountInfo", [mintAddress, { encoding: "jsonParsed" }], fetchImpl,
  );
  if (!mintCall.value) {
    const e = mintCall.error;
    return unavailable(
      `Solana RPC could not be reached (${e?.name === "TimeoutError" ? "timed out after 10s" : e?.message})`,
      `não deu pra alcançar o RPC da Solana (${e?.name === "TimeoutError" ? "tempo esgotado após 10s" : e?.message})`,
    );
  }
  if (!mintCall.value.value) {
    return unavailable("the token account was not found on Solana mainnet", "a conta do token não foi encontrada na rede principal da Solana");
  }
  const mint = parseMintAccount(mintCall.value.value);
  const largestEndpoints = [...SOLANA_RPC_FALLBACKS, rpcUrl].filter(
    (url, i, all) => all.indexOf(url) === i,
  );
  const largestCall = await rpcAcrossEndpoints(
    largestEndpoints, "getTokenLargestAccounts", [mintAddress], fetchImpl,
  );
  let largestAccounts = largestCall.value?.value ?? null;
  if (!largestAccounts) {
    try {
      largestAccounts = await largestViaProgramAccounts(
        rpcUrl, mintAddress, mintCall.value.value.owner, fetchImpl,
      );
    } catch { largestAccounts = null; }
  }
  return {
    mintAddress,
    ...buildTokenChecks({ mint, largestAccounts, poolContext }),
  };
}

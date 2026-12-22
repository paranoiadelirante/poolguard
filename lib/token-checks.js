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

/** Build the plain-language checks from already-fetched RPC facts. */
export function buildTokenChecks({ mint, largestAccounts, supplyRaw } = {}) {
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

/**
 * Fetch mint + largest accounts + supply as separate RPC calls.
 * (Batching and getTokenLargestAccounts are rate-limited on the public
 * endpoint; separate calls let mint/freeze still answer when holder
 * concentration cannot, and that gap is reported, not hidden.)
 * Never throws: any total failure becomes an honest "could not check".
 */
export async function fetchTokenChecks(mintAddress, fetchImpl = fetch, rpcUrl = SOLANA_RPC_URL) {
  if (typeof mintAddress !== "string" || !ADDRESS_RE.test(mintAddress)) {
    return unavailable("no valid token address was provided", "nenhum endereço de token válido foi informado");
  }
  const endpoints = [rpcUrl, "https://solana-rpc.publicnode.com"].filter(
    (url, i, all) => all.indexOf(url) === i,
  );
  let lastError = null;
  for (const endpoint of endpoints) {
    try {
      const mintResult = await rpcCall(endpoint, "getAccountInfo", [mintAddress, { encoding: "jsonParsed" }], fetchImpl);
      if (!mintResult?.value) {
        return unavailable("the token account was not found on Solana mainnet", "a conta do token não foi encontrada na rede principal da Solana");
      }
      const [largest, supply] = await Promise.all([
        rpcCall(endpoint, "getTokenLargestAccounts", [mintAddress], fetchImpl)
          .then((r) => r?.value ?? null).catch(() => null),
        rpcCall(endpoint, "getTokenSupply", [mintAddress], fetchImpl)
          .then((r) => r?.value?.amount ?? null).catch(() => null),
      ]);
      const mint = parseMintAccount(mintResult.value);
      return { mintAddress, ...buildTokenChecks({ mint, largestAccounts: largest, supplyRaw: supply }) };
    } catch (error) {
      lastError = error;
    }
  }
  return unavailable(
    `Solana RPC could not be reached (${lastError?.name === "TimeoutError" ? "timed out after 10s" : lastError?.message})`,
    `não deu pra alcançar o RPC da Solana (${lastError?.name === "TimeoutError" ? "tempo esgotado após 10s" : lastError?.message})`,
  );
}

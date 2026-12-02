// apps.brajesh.com Worker. The bookshelf itself is static (public/); this script only
// handles the private visitor-stats page and its data API. wrangler.toml routes just
// /stats and /api/* here; every other request is served straight from public/.
//
// Secrets (wrangler secret put NAME):
//   STATS_PASSWORD       the password for /stats
//   STATS_SESSION_KEY    random string that signs the sign-in cookie
//   CF_ANALYTICS_TOKEN   Cloudflare API token with Account Analytics: Read only
import STATS_HTML from "./stats.html";

const COOKIE = "__Host-stats";
const SESSION_DAYS = 30;
const GITHUB_HOST = "1brajesh.github.io";
const RANGES = { "24h": 1, "7d": 7, "30d": 30, "90d": 90 };
const CACHE_SECONDS = 300;
const enc = new TextEncoder();

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    try {
      if (path === "/stats/login" && req.method === "POST") return await login(req, env);
      if (path === "/stats/logout") return redirect("/stats", clearCookie());
      if (path === "/stats") {
        return (await signedIn(req, env)) ? page(STATS_HTML) : page(loginPage(), 200);
      }
      if (path === "/api/stats" || path === "/api/stats/detail") {
        if (!(await signedIn(req, env))) return json({ error: "Sign in at /stats first." }, 401);
        return await cached(req, ctx, () => (path === "/api/stats" ? overview(url, env) : detail(url, env)));
      }
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      return json({ error: e.message || "Something went wrong." }, status);
    }
    return env.ASSETS.fetch(req);
  },
};

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// ---------- sign-in ----------

async function login(req, env) {
  if (!env.STATS_PASSWORD || !env.STATS_SESSION_KEY) return page(loginPage("Stats aren't set up yet: the password secret is missing."), 503);
  if (env.LOGIN_LIMIT) {
    const { success } = await env.LOGIN_LIMIT.limit({ key: req.headers.get("CF-Connecting-IP") || "unknown" });
    if (!success) return page(loginPage("Too many tries. Wait a minute, then try again."), 429);
  }
  const form = await req.formData().catch(() => null);
  // Only letters and digits count, case-insensitive: dashes, spaces and capitals are ignored
  // (phones capitalise, autocorrect swaps dashes, pasted text picks up spaces).
  const tidy = (t) => String(t).normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");
  const given = tidy(form?.get("password") ?? "");
  if (!(await sameText(given, tidy(env.STATS_PASSWORD)))) return page(loginPage("That isn't the password."), 401);
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const token = `${exp}.${await sign(env, exp)}`;
  // Show the stats straight away instead of redirecting, and hand the page the token too, so the
  // API works for this visit even if the browser refuses the cookie.
  const res = page(STATS_HTML.replace("<!--STATS_TOKEN-->", `<meta name="stats-token" content="${token}">`));
  res.headers.set("Set-Cookie", `${COOKIE}=${token}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`);
  return res;
}

async function signedIn(req, env) {
  if (!env.STATS_PASSWORD || !env.STATS_SESSION_KEY) return false;
  const bearer = (req.headers.get("Authorization") || "").match(/^Bearer (\d+\.[\w-]+)$/)?.[1];
  const raw = (req.headers.get("Cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="));
  const value = bearer || raw?.slice(COOKIE.length + 1);
  if (!value) return false;
  const [exp, sig] = value.split(".");
  if (!/^\d+$/.test(exp || "") || !sig || Number(exp) < Date.now() / 1000) return false;
  try {
    const bytes = Uint8Array.from(atob(sig.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((sig.length + 3) % 4)), (c) => c.charCodeAt(0));
    return await crypto.subtle.verify("HMAC", await hmacKey(env), bytes, enc.encode("stats:" + exp));
  } catch {
    return false;
  }
}

// The key mixes in the password, so changing STATS_PASSWORD signs every browser out.
const hmacKey = (env) => crypto.subtle.importKey("raw", enc.encode(env.STATS_SESSION_KEY + "|" + env.STATS_PASSWORD), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

async function sign(env, exp) {
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode("stats:" + exp)));
  return btoa(String.fromCharCode(...sig)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sameText(a, b) {
  const [x, y] = await Promise.all([a, b].map(async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))));
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const clearCookie = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
const redirect = (to, cookie) => new Response(null, { status: 303, headers: { Location: to, "Set-Cookie": cookie, "Cache-Control": "no-store" } });

// ---------- data ----------

function window_(url) {
  const range = RANGES[url.searchParams.get("range")] ? url.searchParams.get("range") : "7d";
  const now = new Date();
  if (range === "24h") {
    const end = new Date(now); end.setUTCMinutes(0, 0, 0); end.setUTCHours(end.getUTCHours() + 1);
    return { range, step: "hour", start: new Date(end - 24 * 3600e3), end };
  }
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (RANGES[range] - 1)));
  return { range, step: "day", start, end: now };
}

const ROWS = (dim) => `count sum { visits } dimensions { ${dim} }`;

async function overview(url, env) {
  const w = window_(url);
  const bucket = w.step === "hour" ? "datetimeHour" : "date";
  const data = await gql(env, `query($a: String!, $s: Time!, $e: Time!) { viewer { accounts(filter: { accountTag: $a }) {
    hosts: rumPageloadEventsAdaptiveGroups(limit: 10000, filter: { datetime_geq: $s, datetime_lt: $e }) { ${ROWS(bucket + " requestHost")} }
    github: rumPageloadEventsAdaptiveGroups(limit: 10000, filter: { datetime_geq: $s, datetime_lt: $e, requestHost: "${GITHUB_HOST}" }) { ${ROWS(bucket + " requestPath")} }
  } } }`, { a: env.ACCOUNT_ID, s: w.start.toISOString(), e: w.end.toISOString() });
  const row = (r, key) => ({ t: r.dimensions[bucket], [key]: r.dimensions[key === "host" ? "requestHost" : "requestPath"], visits: r.sum.visits, views: r.count });
  return {
    range: w.range, step: w.step, start: w.start.toISOString(), end: w.end.toISOString(), githubHost: GITHUB_HOST,
    hosts: data.hosts.filter((r) => r.dimensions.requestHost !== GITHUB_HOST).map((r) => row(r, "host")),
    github: data.github.map((r) => row(r, "path")),
  };
}

async function detail(url, env) {
  const w = window_(url);
  const hosts = (url.searchParams.get("hosts") || "").split(",").filter((h) => /^[a-z0-9.-]{1,253}$/i.test(h)).slice(0, 10);
  const repo = url.searchParams.get("repo") || "";
  const parts = [];
  if (hosts.length) parts.push({ requestHost_in: hosts });
  if (/^[A-Za-z0-9._-]{1,100}$/.test(repo)) parts.push({ requestHost: GITHUB_HOST, requestPath_like: `/${repo}%` });
  if (!parts.length) throw new HttpError(400, "Say which site.");
  const filter = { datetime_geq: w.start.toISOString(), datetime_lt: w.end.toISOString(), OR: parts };
  const top = (dim) => `rumPageloadEventsAdaptiveGroups(limit: 8, filter: $f, orderBy: [sum_visits_DESC]) { ${ROWS(dim)} }`;
  const data = await gql(env, `query($a: String!, $f: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) { viewer { accounts(filter: { accountTag: $a }) {
    pages: ${top("requestPath")} referrers: ${top("refererHost")} countries: ${top("countryName")} devices: ${top("deviceType")}
  } } }`, { a: env.ACCOUNT_ID, f: filter });
  const list = (rows, dim) => rows.map((r) => ({ name: r.dimensions[dim], visits: r.sum.visits, views: r.count }));
  return {
    pages: list(data.pages, "requestPath"), referrers: list(data.referrers, "refererHost"),
    countries: list(data.countries, "countryName"), devices: list(data.devices, "deviceType"),
  };
}

async function gql(env, query, variables) {
  if (!env.CF_ANALYTICS_TOKEN) throw new HttpError(503, "The analytics token isn't set yet. Run: npx wrangler secret put CF_ANALYTICS_TOKEN");
  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json().catch(() => ({}));
  if (body.errors?.length) throw new HttpError(502, "Cloudflare said: " + body.errors[0].message);
  const account = body.data?.viewer?.accounts?.[0];
  if (!account) throw new HttpError(502, `Cloudflare analytics didn't answer (HTTP ${res.status}). Check the token's permissions.`);
  return account;
}

// Cache each answer for a few minutes at the edge. Only reached after the sign-in check.
async function cached(req, ctx, make) {
  const key = new Request(new URL(req.url).toString(), { method: "GET" });
  const hit = await caches.default.match(key);
  if (hit) return withHeaders(hit);
  const res = new Response(JSON.stringify(await make()), { headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${CACHE_SECONDS}` } });
  ctx.waitUntil(caches.default.put(key, res.clone()));
  return withHeaders(res);
}
const withHeaders = (res) => {
  const out = new Response(res.body, res);
  out.headers.set("Cache-Control", "private, no-store");
  out.headers.set("X-Robots-Tag", "noindex");
  return out;
};

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const page = (html, status = 200) => new Response(html, {
  status,
  headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex",
    "X-Frame-Options": "DENY", "Referrer-Policy": "same-origin",
  },
});

function loginPage(message = "") {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Visitor stats</title><meta name="robots" content="noindex">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='4' y='6' width='7' height='20' rx='1' fill='%231F5E8C'/%3E%3Crect x='12.5' y='4' width='7' height='22' rx='1' fill='%23E4572E'/%3E%3Crect x='21' y='8' width='7' height='18' rx='1' fill='%23D9A21B'/%3E%3Crect x='2' y='26' width='28' height='3' fill='%23B4804F'/%3E%3C/svg%3E">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono&display=swap">
<style>
:root { --bg:#E3E7EB; --panel:#F7F8FA; --fg:#1C2229; --muted:#56616D; --line:#C9D1D9; --accent:#1F5E8C; --accent-fg:#fff; --bad:#A23B2A; color-scheme: light; }
@media (prefers-color-scheme: dark) { :root { --bg:#15191E; --panel:#20262E; --fg:#E6EAEE; --muted:#9AA5B1; --line:#36404B; --accent:#7DB8E8; --accent-fg:#0E1A24; --bad:#F08A78; color-scheme: dark; } }
* { box-sizing: border-box; }
body { margin:0; min-height:100vh; display:grid; place-items:center; padding:24px 16px; background:var(--bg); color:var(--fg); font:400 1rem/1.5 Inter, system-ui, sans-serif; }
form { width:min(360px, 100%); display:grid; gap:14px; background:var(--panel); padding:28px; border-radius:14px; box-shadow:0 1px 2px rgba(0,0,0,.06), 0 8px 24px rgba(0,0,0,.08); }
.eyebrow { margin:0; font:400 .75rem "IBM Plex Mono", monospace; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
h1 { margin:0; font:800 2rem/1 "Bricolage Grotesque", system-ui, sans-serif; letter-spacing:-.02em; }
label { font-weight:500; font-size:.9rem; }
input { width:100%; font:inherit; padding:10px 12px; border-radius:8px; border:1px solid var(--line); background:var(--bg); color:var(--fg); }
input:focus { outline:2px solid var(--accent); outline-offset:1px; }
button { font:600 1rem Inter, sans-serif; padding:11px; border:0; border-radius:999px; background:var(--accent); color:var(--accent-fg); cursor:pointer; }
.msg { margin:0; color:var(--bad); font-size:.9rem; }
a { color:var(--muted); font-size:.85rem; }
</style></head><body>
<form method="post" action="/stats/login">
  <p class="eyebrow">apps.brajesh.com</p>
  <h1>Visitor stats</h1>
  ${message ? `<p class="msg" role="alert">${esc(message)}</p>` : ""}
  <label for="pw">Password</label>
  <input id="pw" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required autofocus>
  <button type="submit">Show stats</button>
  <a href="/">← Back to the bookshelf</a>
</form></body></html>`;
}

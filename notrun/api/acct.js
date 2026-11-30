// 노트런 계정 API: 회원가입 · 로그인 · 로그아웃 · 학습 기록 동기화
// 저장소: Upstash Redis (Vercel Storage에서 연결하면 환경 변수가 자동으로 들어옴)
import crypto from "node:crypto";

// 저장소 연결 때 붙인 접두어(KV_, STORAGE_ 등)가 무엇이든 찾아 씀
const envEnd = (suf) => {
  const k = Object.keys(process.env).find((k) => k.endsWith(suf) && !k.includes("READ_ONLY") && process.env[k]);
  return k ? process.env[k] : "";
};
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || envEnd("_REST_API_URL") || envEnd("_REDIS_REST_URL");
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || envEnd("_REST_API_TOKEN") || envEnd("_REDIS_REST_TOKEN");
const SECRET = process.env.AUTH_SECRET || TOK || "";
const COOKIE = "nl_s";
const MAX_AGE = 60 * 60 * 24 * 60; // 60일
const MAX_DOC = 300_000; // 문서 하나 최대 크기(문자)
const MAX_DOCS = 400; // 사용자당 최대 문서 수

async function redis(...cmds) {
  const r = await fetch(URL_ + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + TOK, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error("db " + r.status);
  const j = await r.json();
  return j.map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
}

const b64 = (b) => Buffer.from(b).toString("base64url");
const sign = (s) => crypto.createHmac("sha256", SECRET).update(s).digest("base64url");

function makeToken(uid, ver) {
  const p = b64(JSON.stringify({ u: uid, v: ver, e: Date.now() + MAX_AGE * 1000 }));
  return p + "." + sign(p);
}
function readToken(req) {
  const m = (req.headers.cookie || "").match(new RegExp("(?:^|;\\s*)" + COOKIE + "=([^;]+)"));
  if (!m) return null;
  const [p, s] = m[1].split(".");
  if (!p || !s) return null;
  const good = sign(p);
  if (good.length !== s.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(s))) return null;
  try {
    const o = JSON.parse(Buffer.from(p, "base64url").toString());
    if (!o.u || o.e < Date.now()) return null;
    return o;
  } catch {
    return null;
  }
}
function setCookie(res, val, age) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${val}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`
  );
}

function hashPw(pw, salt) {
  return new Promise((ok, no) =>
    crypto.scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? no(e) : ok(k.toString("base64"))))
  );
}

const ID_RE = /^[a-z0-9_]{4,16}$/;

async function limited(req, key, max) {
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "x";
  const k = "rl:" + key + ":" + ip;
  const [n] = await redis(["INCR", k], ["EXPIRE", k, 600, "NX"]);
  return n > max;
}

async function session(req) {
  const t = readToken(req);
  if (!t) return null;
  const [ver, name] = await redis(["HGET", "user:" + t.u, "ver"], ["HGET", "user:" + t.u, "name"]);
  if (ver === null || String(ver) !== String(t.v)) return null; // 탈퇴·비밀번호 변경 시 무효
  return { id: t.u, name };
}

// ---- 공부 기록(slog) ----
const SL_KINDS = ["read", "lecdone", "sum", "quiz", "review", "kq", "exam"];
const slStr = (v, n) => String(v ?? "").replace(/[`\n\r]/g, " ").slice(0, n);
const slNum = (v) => (Number.isFinite(+v) ? Math.round(+v) : 0);
function cleanEv(e) {
  if (!e || typeof e !== "object" || !SL_KINDS.includes(e.k) || !/^\d{4}-\d{2}-\d{2}$/.test(String(e.d || ""))) return null;
  const o = { id: slStr(e.id, 24), k: e.k, d: e.d, at: slNum(e.at) };
  if (!o.id) return null;
  if (e.u) o.u = slStr(e.u, 40);
  if (e.g) o.g = slNum(e.g);
  if (e.lv) o.lv = slStr(e.lv, 4);
  if (e.sec) o.sec = slStr(e.sec, 40);
  for (const k of ["p", "sc", "c", "n", "left"]) if (e[k] !== undefined) o[k] = slNum(e[k]);
  if (e.q) o.q = slStr(e.q, 4);
  if (e.pass !== undefined) o.pass = !!e.pass;
  if (e.name) o.name = slStr(e.name, 30);
  return o;
}
const slEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const slTime = (t) => new Date(t).toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false });
function slLine(e) {
  const unit = e.k === "exam" ? "" : `${e.g ? `중${e.g} ` : ""}${e.u || ""}${e.lv ? ` (${e.lv})` : ""} · `;
  const what = {
    read: `개념 '${e.sec || ""}' 읽음 (진도 ${e.p || 0}%)`,
    lecdone: "개념학습 완료",
    sum: "요약 확인",
    quiz: `${e.q || ""} 문제 ${e.sc || 0}점${e.pass ? " 통과" : ""}`,
    review: `오답 복습 ${e.c || 0}/${e.n || 0}`,
    kq: `실제 기출 ${e.c || 0}/${e.n || 0}`,
    exam: `${e.name || "모의고사"} ${e.sc || 0}점 (${e.c || 0}/${e.n || 0})`,
  }[e.k];
  return `• ${slTime(e.at)} [과학] ${unit}${what}`;
}
function slogText(me, evs) {
  return slEsc(
    [`📗 노트런 웹 공부 기록 · ${me.name || me.id}`, ...evs.map(slLine), "", ...evs.map((e) => "`nl1:" + JSON.stringify(e) + "`")].join("\n")
  );
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") {
    if (!URL_ || !TOK) return res.status(200).json({ ready: false });
    try { await redis(["PING"]); return res.status(200).json({ ready: true }); }
    catch { return res.status(200).json({ ready: false, error: "db" }); }
  }
  if (!URL_ || !TOK) return res.status(501).json({ error: "계정 저장소가 아직 연결되지 않았어요" });
  if (req.method !== "POST") return res.status(405).json({ error: "POST만 돼요" });

  let b = req.body;
  if (typeof b === "string") {
    try { b = JSON.parse(b); } catch { b = {}; }
  }
  b = b || {};
  const a = b.a;

  try {
    if (a === "signup") {
      if (await limited(req, "su", 10)) return res.status(429).json({ error: "잠시 후 다시 해 주세요" });
      const id = String(b.id || "").trim().toLowerCase();
      const pw = String(b.pw || "");
      const name = String(b.name || "").trim().slice(0, 12) || id;
      if (!ID_RE.test(id)) return res.status(400).json({ error: "아이디는 영어 소문자·숫자 4~16자로 써 주세요" });
      if (pw.length < 6 || pw.length > 64) return res.status(400).json({ error: "비밀번호는 6자 이상으로 써 주세요" });
      const salt = crypto.randomBytes(16).toString("base64");
      const hash = await hashPw(pw, salt);
      const ver = crypto.randomBytes(6).toString("hex");
      const [created] = await redis(["HSETNX", "user:" + id, "hash", hash]);
      if (!created) return res.status(409).json({ error: "이미 있는 아이디예요" });
      await redis(["HSET", "user:" + id, "salt", salt, "name", name, "ver", ver, "at", Date.now()]);
      setCookie(res, makeToken(id, ver), MAX_AGE);
      return res.status(200).json({ id, name });
    }

    if (a === "login") {
      if (await limited(req, "li", 20)) return res.status(429).json({ error: "너무 많이 시도했어요. 10분 뒤에 다시 해 주세요" });
      const id = String(b.id || "").trim().toLowerCase();
      const pw = String(b.pw || "");
      const [u] = await redis(["HGETALL", "user:" + id]);
      const o = {};
      for (let i = 0; u && i < u.length; i += 2) o[u[i]] = u[i + 1];
      const bad = () => res.status(401).json({ error: "아이디 또는 비밀번호가 맞지 않아요" });
      if (!o.hash || !o.salt) {
        await hashPw(pw, "dummy-salt-to-even-timing");
        return bad();
      }
      const h = await hashPw(pw, o.salt);
      if (h.length !== o.hash.length || !crypto.timingSafeEqual(Buffer.from(h), Buffer.from(o.hash))) return bad();
      setCookie(res, makeToken(id, o.ver), MAX_AGE);
      return res.status(200).json({ id, name: o.name || id });
    }

    if (a === "logout") {
      setCookie(res, "", 0);
      return res.status(200).json({ ok: true });
    }

    const me = await session(req);
    if (!me) return res.status(401).json({ error: "로그인이 필요해요" });

    if (a === "me") return res.status(200).json(me);

    if (a === "get") {
      const [all] = await redis(["HGETALL", "docs:" + me.id]);
      const docs = [];
      for (let i = 0; all && i < all.length; i += 2) docs.push({ id: all[i], j: all[i + 1] });
      return res.status(200).json({ docs });
    }

    if (a === "set") {
      const doc = String(b.doc || "");
      const j = String(b.j || "");
      if (!/^[A-Za-z0-9_\-.]{1,60}$/.test(doc)) return res.status(400).json({ error: "bad doc" });
      if (j.length > MAX_DOC) return res.status(413).json({ error: "too big" });
      const [n, has] = await redis(["HLEN", "docs:" + me.id], ["HEXISTS", "docs:" + me.id, doc]);
      if (!has && n >= MAX_DOCS) return res.status(413).json({ error: "too many" });
      await redis(["HSET", "docs:" + me.id, doc, j]);
      return res.status(200).json({ ok: true });
    }

    if (a === "slog") {
      // 공부 기록을 슬랙 기록 채널로 보냄 → Claude 노트런 플래너가 이 채널을 읽어 진도에 합침
      const hook = process.env.SLACK_LOG_WEBHOOK || "";
      const allow = String(process.env.SLACK_LOG_USERS || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
      if (!hook || !allow.includes(me.id)) return res.status(200).json({ ok: true, skipped: true });
      if (await limited(req, "sl", 60)) return res.status(429).json({ error: "잠시 후 다시 해 주세요" });
      const evs = (Array.isArray(b.ev) ? b.ev : []).slice(0, 40).map(cleanEv).filter(Boolean);
      if (!evs.length) return res.status(200).json({ ok: true });
      const r = await fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: slogText(me, evs) }),
      });
      if (!r.ok) return res.status(502).json({ error: "slack" });
      return res.status(200).json({ ok: true, n: evs.length });
    }

    if (a === "report") {
      const r = JSON.stringify({ ...(b.r || {}), by: me.id }).slice(0, 3000);
      await redis(["LPUSH", "reports", r], ["LTRIM", "reports", 0, 999]);
      return res.status(200).json({ ok: true });
    }

    if (a === "delete") {
      const [salt, hash] = await redis(["HGET", "user:" + me.id, "salt"], ["HGET", "user:" + me.id, "hash"]);
      const h = await hashPw(String(b.pw || ""), salt || "x");
      if (!hash || h !== hash) return res.status(401).json({ error: "비밀번호가 맞지 않아요" });
      await redis(["DEL", "user:" + me.id], ["DEL", "docs:" + me.id]);
      setCookie(res, "", 0);
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: "알 수 없는 요청" });
  } catch (e) {
    return res.status(500).json({ error: "서버 오류가 났어요. 잠시 후 다시 해 주세요" });
  }
}

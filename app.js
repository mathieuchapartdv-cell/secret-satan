import { firebaseConfig } from "./config.js";
import { T, translate, getLang, setLang, locale } from "./i18n.js";
import { RULES } from "./rules.js";

/* ============ Outils ============ */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const newId = () => Date.now().toString(36) + rnd(1e9).toString(36);
const store = s => ({
  get(k, d = null) { try { const v = s.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { s.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { s.removeItem(k); } catch (e) {} }
});
const ls = store(window.localStorage), ss = store(window.sessionStorage);
const fmtDate = t => new Date(t).toLocaleString(locale(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const fmtLong = t => new Date(t).toLocaleString(locale(), { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const fmtHour = t => new Date(t).toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" });
const toLocalInput = t => { const d = new Date(t), p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const DEFAULT_DEADLINE = "2026-12-13T23:59";
const GAGES_FR = ["Faire la vaisselle de la soirée", "Chanter un chant de Noël debout sur une chaise", "Servir l'apéritif à tout le monde", "Porter un bonnet de Père Noël toute la soirée"];
const GAGES_IT = ["Lavare i piatti della serata", "Cantare una canzone di Natale in piedi su una sedia", "Servire l'aperitivo a tutti", "Indossare un cappello da Babbo Natale per tutta la serata"];
const defaultGages = () => (getLang() === "it" ? GAGES_IT : GAGES_FR);
const WAIT_MS = 3600000;

/* Brouillage léger des rôles secrets (anti-curieux, pas anti-pirate) */
function h32(s) { let h = 0x811c9dc5; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h || 1; }
function ks(key) { let x = h32(key); return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x & 255; }; }
const ob = (s, key) => { const k = ks(key); return [...new TextEncoder().encode(s)].map(v => (v ^ k()).toString(16).padStart(2, "0")).join(""); };
const deob = (h, key) => { if (!h) return null; try { const k = ks(key); return new TextDecoder().decode(new Uint8Array(h.match(/../g).map(p => parseInt(p, 16) ^ k()))); } catch (e) { return null; } };
async function sha(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join(""); }
function merge(t, p) { for (const [k, v] of Object.entries(p)) { if (v && typeof v === "object" && !Array.isArray(v)) { if (!t[k] || typeof t[k] !== "object") t[k] = {}; merge(t[k], v); } else t[k] = v; } return t; }

/* ============ Stockage : Firebase ou démo locale ============ */
const COLS = ["players", "bribes", "spies", "assigns", "events"];
function demoBackend() {
  const key = g => "ss-demo-" + g;
  const empty = () => ({ game: null, players: {}, bribes: {}, spies: {}, assigns: {}, events: {} });
  const load = g => Object.assign(empty(), ls.get(key(g)) || {});
  const subs = {};
  const emit = g => (subs[g] || []).forEach(f => f(load(g)));
  const mut = async (g, fn) => { const s = load(g); fn(s); ls.set(key(g), s); emit(g); };
  addEventListener("storage", e => { if (e.key && e.key.startsWith("ss-demo-")) emit(e.key.slice(8)); });
  return {
    demo: true,
    async create(game, players) { const g = newId(); const s = empty(); s.game = game; players.forEach(p => { s.players[p.id] = p; }); ls.set(key(g), s); return g; },
    watch(g, cb, err) { (subs[g] = subs[g] || []).push(cb); setTimeout(() => { const s = load(g); s.game ? cb(s) : err("notfound"); }, 0); return () => { subs[g] = subs[g].filter(f => f !== cb); }; },
    setGame: (g, p) => mut(g, s => merge(s.game, p)),
    setPlayer: (g, id, p) => mut(g, s => { s.players[id] = Object.assign(s.players[id] || { id }, p); }),
    delPlayer: (g, id) => mut(g, s => { delete s.players[id]; }),
    addBribe: (g, b) => mut(g, s => { const id = newId(); s.bribes[id] = { ...b, id }; }),
    setBribe: (g, id, p) => mut(g, s => { if (s.bribes[id]) Object.assign(s.bribes[id], p); }),
    addSpy: (g, x) => mut(g, s => { const id = newId(); s.spies[id] = { ...x, id }; }),
    swap: (g, a, ra, b, rb, ev, gp) => mut(g, s => { s.assigns[a] = { id: a, r: ra }; s.assigns[b] = { id: b, r: rb }; const id = newId(); s.events[id] = { ...ev, id }; if (gp) merge(s.game, gp); }),
    draw: (g, as, bp, gp) => mut(g, s => { s.assigns = {}; for (const [k, v] of Object.entries(as)) s.assigns[k] = { id: k, r: v }; for (const [k, v] of Object.entries(bp)) if (s.bribes[k]) Object.assign(s.bribes[k], v); merge(s.game, gp); }),
    undraw: (g, bids, gp) => mut(g, s => { s.assigns = {}; s.events = {}; bids.forEach(id => { if (s.bribes[id]) s.bribes[id].applied = null; }); merge(s.game, gp); })
  };
}

async function fireBackend(cfg) {
  const V = "10.12.2";
  const A = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const F = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const db = F.getFirestore(A.initializeApp(cfg));
  const gd = g => F.doc(db, "games", g);
  const sd = (g, c, id) => F.doc(db, "games", g, c, id);
  return {
    demo: false,
    async create(game, players) {
      const ref = F.doc(F.collection(db, "games")); const b = F.writeBatch(db);
      b.set(ref, game); players.forEach(p => b.set(sd(ref.id, "players", p.id), p));
      await b.commit(); return ref.id;
    },
    watch(g, cb, err) {
      const s = { game: null, players: {}, bribes: {}, spies: {}, assigns: {}, events: {} }, got = new Set();
      const fire = () => { if (s.game && got.size === COLS.length + 1) cb({ ...s }); };
      const fail = e => err(e && e.code ? e.code : "error");
      const un = [F.onSnapshot(gd(g), d => { got.add("game"); if (!d.exists()) { err("notfound"); return; } s.game = d.data(); fire(); }, fail)];
      for (const c of COLS) {
        un.push(F.onSnapshot(F.collection(db, "games", g, c), q => { const o = {}; q.forEach(d => { o[d.id] = { ...d.data(), id: d.id }; }); s[c] = o; got.add(c); fire(); }, fail));
      }
      return () => un.forEach(f => f());
    },
    setGame: (g, p) => F.setDoc(gd(g), p, { merge: true }),
    setPlayer: (g, id, p) => F.setDoc(sd(g, "players", id), { ...p, id }, { merge: true }),
    delPlayer: (g, id) => F.deleteDoc(sd(g, "players", id)),
    addBribe: (g, b) => F.addDoc(F.collection(db, "games", g, "bribes"), b),
    setBribe: (g, id, p) => F.setDoc(sd(g, "bribes", id), p, { merge: true }),
    addSpy: (g, x) => F.addDoc(F.collection(db, "games", g, "spies"), x),
    async swap(g, a, ra, b, rb, ev, gp) {
      const w = F.writeBatch(db);
      w.set(sd(g, "assigns", a), { r: ra }); w.set(sd(g, "assigns", b), { r: rb });
      w.set(F.doc(F.collection(db, "games", g, "events")), ev);
      if (gp) w.set(gd(g), gp, { merge: true });
      await w.commit();
    },
    async draw(g, as, bp, gp) {
      const b = F.writeBatch(db);
      for (const [k, v] of Object.entries(as)) b.set(sd(g, "assigns", k), { r: v });
      for (const [k, v] of Object.entries(bp)) b.set(sd(g, "bribes", k), v, { merge: true });
      b.set(gd(g), gp, { merge: true }); await b.commit();
    },
    async undraw(g, bids, gp, pids, eids) {
      const b = F.writeBatch(db);
      pids.forEach(p => b.delete(sd(g, "assigns", p)));
      (eids || []).forEach(id => b.delete(sd(g, "events", id)));
      bids.forEach(id => b.set(sd(g, "bribes", id), { applied: null }, { merge: true }));
      b.set(gd(g), gp, { merge: true }); await b.commit();
    }
  };
}

/* ============ Tirage ============ */
function solve(ids, ban, force, noMutual) {
  const opts = g => force[g] ? [force[g]] : ids.filter(r => r !== g && !ban.has(g + ">" + r));
  const order = shuffle(ids).sort((a, b) => opts(a).length - opts(b).length);
  const as = {}, used = new Set(); let steps = 0;
  const rec = k => {
    if (k === order.length) return true; if (++steps > 300000) return false;
    const g = order[k];
    for (const r of shuffle(opts(g))) {
      if (r === g || used.has(r) || ban.has(g + ">" + r) || !ids.includes(r)) continue;
      if (noMutual && as[r] === g) continue;
      as[g] = r; used.add(r); if (rec(k + 1)) return true; delete as[g]; used.delete(r);
    }
    return false;
  };
  return rec(0) ? as : null;
}

/* ============ État ============ */
const T0 = { step: 1, ir: false, ia: null, iok: null, v: null, fa: null, fok: null, rv: false };
let B = null, G = null, gid = null, me = null, satan = false, tab = "me", unsub = null;
let rulesOpen = false, opened = false, roleOpen = false, lastSpy = "", loadErr = "", pick = null, msg = {}, skipKeep = false, homeMode = "join";

const P = () => Object.values(G.players).sort((a, b) => a.name.localeCompare(b.name, "fr"));
const nm = id => (G.players[id] || {}).name || "?";
const satanId = () => deob(G.game.o, G.game.k);
const exoId = () => deob(G.game.i, G.game.k);
const phase = () => G.game.phase;
const bribes = () => Object.values(G.bribes).sort((a, b) => a.t - b.t);
const events = () => Object.values(G.events || {}).sort((a, b) => a.t - b.t);
const trial = () => ({ ...T0, ...(G.game.trial || {}) });
const rivals = b => b.type !== "force" ? [] : bribes().filter(o => o.id !== b.id && o.type === "force" && o.target === b.target && o.from !== b.from && o.status !== "refused" && o.status !== "outbid");
let prefill = null;
const gages = () => (G.game.gages && G.game.gages.length ? G.game.gages : [G.game.gage || "Un gage choisi par le groupe"]);
const deadline = () => G.game.swapUntil || 0;
const canSwap = () => phase() === "drawn" && Date.now() <= deadline();
const isJourJ = () => phase() === "drawn" && Date.now() > deadline();
const revealAt = () => G.game.revealAt || 0;
const revealed = () => phase() === "trial" || phase() === "done" || (!!revealAt() && Date.now() >= revealAt());
const coup = () => G.game.coup || null;
const inviteUrl = () => location.origin + location.pathname + "#g=" + gid;
const phaseLabel = () => ({ market: "Pactes ouverts", drawn: canSwap() ? "Satan peut intervertir" : "Jour J", trial: "Procès en cours", done: "Partie terminée" }[phase()] || "");

/* ============ Démarrage et navigation ============ */
async function boot() {
  try { B = firebaseConfig ? await fireBackend(firebaseConfig) : demoBackend(); }
  catch (e) { B = demoBackend(); toast("Firebase injoignable : mode démo."); }
  translate($("#fb")); translate(document.querySelector("noscript"));
  addEventListener("hashchange", route);
  setInterval(() => { const a = document.activeElement; if (G && me && !(a && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) render(); }, 30000);
  route();
}
function route() {
  const m = location.hash.match(/g=([\w-]+)/), g = m ? m[1] : null;
  if (g !== gid) {
    if (unsub) unsub(); unsub = null; G = null; gid = g; pick = null; opened = false; roleOpen = false; lastSpy = ""; loadErr = ""; msg = {}; tab = "me";
    me = g ? ls.get("ss-me-" + g) : null; satan = g ? ss.get("ss-org-" + g, false) : false;
    if (g) unsub = B.watch(g, s => {
      G = s; loadErr = "";
      if (me && !G.players[me]) { me = null; ls.del("ss-me-" + gid); }
      remember(); render();
    }, e => { loadErr = e === "notfound" ? "Partie introuvable. Vérifiez le lien." : "Connexion impossible (" + e + "). Vérifiez votre réseau ou la configuration Firebase."; render(); });
  }
  render();
}
function remember() {
  const r = (ls.get("ss-recent") || []).filter(x => x.g !== gid);
  r.unshift({ g: gid, name: G.game.name }); ls.set("ss-recent", r.slice(0, 6));
}

/* ============ Rendu ============ */
function keepForm(root) { const o = {}; root.querySelectorAll("input[id],select[id],textarea[id]").forEach(e => { o[e.id] = e.type === "checkbox" ? e.checked : e.value; }); const a = document.activeElement; return { o, focus: a && a.id && root.contains(a) ? a.id : null }; }
function restoreForm(root, k) {
  if (skipKeep) { skipKeep = false; return; }
  for (const [id, v] of Object.entries(k.o)) { const e = root.querySelector("#" + CSS.escape(id)); if (!e || e.dataset.live) continue; if (e.type === "checkbox") e.checked = v; else if ([...(e.options || [])].length ? [...e.options].some(o => o.value === v) : true) e.value = v; }
  if (k.focus) { const e = root.querySelector("#" + CSS.escape(k.focus)); if (e) e.focus(); }
  const bt = root.querySelector("#bt"); if (bt && root.querySelector("#bgw")) root.querySelector("#bgw").hidden = bt.value === "spy" || bt.value === "keep";
  coupFields(root);
  if (prefill && root.querySelector("#bt")) { const bt = root.querySelector("#bt"), bg = root.querySelector("#bg"); if ([...bt.options].some(o => o.value === "force")) { bt.value = "force"; root.querySelector("#bgw").hidden = false; if (bg) bg.value = prefill; } prefill = null; }
  const bl = root.querySelector("#bgl"), btt = root.querySelector("#bt"); if (bl && btt) bl.textContent = T(btt.value === "ban" ? "Le joueur à éviter" : "Le joueur à qui je veux offrir");
}
const opt = (v, l, sel) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(l)}</option>`;
const msgHtml = k => msg[k] ? `<p class="${msg[k].ok ? "note" : "warn"}">${esc(msg[k].t)}</p>` : "";

function header() {
  const g = G && G.game;
  return `<header class="top"><div class="in"><div style="flex:1">
    <div class="lang" data-noi18n role="group" aria-label="Langue / Lingua"><button data-act="lang" data-l="fr" aria-pressed="${getLang() === "fr"}">FR</button><button data-act="lang" data-l="it" aria-pressed="${getLang() === "it"}">IT</button></div>
    <h1 data-noi18n>${esc(g ? g.name : "Secret Satan")}</h1>
    <p>${g ? `<span class="chip w">${esc(phaseLabel())}</span>` : "Tirage au sort, Satan caché parmi vous et pactes secrets."}</p>
    <div class="who">${g && me ? `Joueur : <b style="color:#fff">${esc(nm(me))}</b><button data-act="logout">Changer de joueur</button>` : ""}${gid ? `<button data-act="home">Mes parties</button>` : ""}<button data-act="rulesview">${rulesOpen ? "Fermer les règles" : "Règles"}</button></div></div>
    <svg viewBox="0 0 96 96" aria-hidden="true"><path d="M22 34 14 8l22 18z M74 34l8-26-22 18z" fill="#B3162B"/><circle cx="48" cy="54" r="34" fill="#1E0D12" stroke="#3A1A22" stroke-width="2"/><circle cx="48" cy="54" r="22" fill="#E8B04A"/><circle cx="48" cy="54" r="15" fill="none" stroke="#B9802A" stroke-width="2"/><path d="M41 50l2 6M55 50l-2 6M40 58h16" stroke="#5A3A0A" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>
  </div></header>`;
}
function tabs() {
  const pend = satan && bribes().some(b => b.status === "pending");
  const ico = {
    me: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3 8 9 6 9-6"/>',
    m: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h3"/>',
    j: '<path d="M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
    o: '<path d="M7 9 5 3l5 3M17 9l2-6-5 3"/><circle cx="12" cy="14" r="7"/>'
  };
  const t = (k, l, dot) => `<button class="tab" role="tab" aria-selected="${tab === k}" data-act="tab" data-t="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico[k]}</svg>${l}${dot ? '<span class="dot"></span>' : ""}</button>`;
  return `<nav class="tabs" aria-label="Navigation"><div class="in" role="tablist">${t("me", "Moi")}${t("m", "Pactes")}${t("j", "Procès", phase() === "trial")}${t("o", "Satan", pend)}</div></nav>`;
}
/* ---------- Règles du jeu ---------- */
function rulesView() {
  const R = RULES[getLang()] || RULES.fr;
  return `<div class="card"><h2>${esc(R.title.replace(/^Secret Satan – /, ""))}</h2>
    <nav class="toc" aria-label="Sommaire"><p class="sub">Sommaire</p><div class="row">${R.sections.map(x => `<button class="btn s" data-act="rulesgo" data-id="${esc(x.id)}" data-noi18n>${esc(x.title)}</button>`).join("")}</div></nav>
    <div class="row" style="margin-top:12px"><a class="btn s g" href="${esc(encodeURI(R.pdf))}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center">Télécharger le PDF</a><button class="btn s" data-act="rulesview">Retour au jeu</button></div></div>
  <div data-noi18n>${R.sections.map(x => `<section class="card rules" id="r-${esc(x.id)}"><h2>${esc(x.title)}</h2>${x.html}</section>`).join("")}</div>
  <div class="row" style="justify-content:center;margin-bottom:16px"><button class="btn s" data-act="rulestop">Haut de page</button><button class="btn s" data-act="rulesview">Retour au jeu</button></div>`;
}
function render() {
  const app = $("#app"), k = keepForm(app);
  let body;
  if (rulesOpen) body = header() + `<main>${rulesView()}</main>` + (gid && G && me && !loadErr ? tabs() : "");
  else if (!gid) body = header() + `<main>${homeView()}</main>`;
  else if (loadErr) body = header() + `<main><div class="card"><h2>Oups</h2><p>${esc(loadErr)}</p><button class="btn" data-act="home">Retour</button></div></main>`;
  else if (!G) body = header() + `<main><p class="sub">Connexion à la partie…</p></main>`;
  else if (!me) body = header() + `<main>${loginView()}</main>`;
  else body = header() + `<main>${({ me: meView, m: marketView, j: trialView, o: satanView }[tab] || meView)()}</main>` + tabs();
  body += `<p class="foot">${B && B.demo ? "Mode démo : les données restent sur cet appareil. Configurez Firebase pour jouer à plusieurs." : "Synchronisé en direct entre les téléphones."}</p>`;
  app.innerHTML = body; restoreForm(app, k); translate(app);
  document.title = G && G.game ? G.game.name : "Secret Satan";
}

/* ---------- Accueil ---------- */
function homeView() {
  const recent = ls.get("ss-recent") || [];
  return `${recent.length ? `<div class="card"><h2>Mes parties</h2><ul class="list">${recent.map(r => `<li><span class="nm">${esc(r.name)}</span><a class="btn s" href="#g=${esc(r.g)}" style="text-decoration:none;display:inline-flex;align-items:center">Ouvrir</a></li>`).join("")}</ul></div>` : ""}
  <div class="card"><h2>Rejoindre une partie</h2><p class="sub">Collez le lien ou le code reçu.</p>
    <form id="joinf" class="row"><input id="jcode" placeholder="Lien ou code de la partie" style="flex:1 1 200px" autocomplete="off"><button class="btn p">Rejoindre</button></form>${msgHtml("join")}</div>
  <div class="card"><h2>Créer une partie</h2>
    ${homeMode !== "create" ? `<p class="sub">Satan sera tiré au sort parmi tous les joueurs, toi compris. Personne ne saura qui c'est.</p><button class="btn" data-act="hmode">Créer une nouvelle partie</button>` : `
    <form id="createf">
      <div class="grid"><div><label for="cn">Nom de la soirée</label><input id="cn" value="${getLang() === "it" ? "Secret Satan tra amici" : "Secret Satan entre amis"}" maxlength="60" required></div>
      <div><label for="cb">Budget par cadeau</label><input id="cb" value="20 €" maxlength="20"></div>
      <div><label for="cd">Date de l'échange</label><input id="cd" placeholder="ex. samedi 20 décembre" maxlength="40"></div>
      <div><label for="csu">Fin des interversions de Satan</label><input id="csu" type="datetime-local" value="${DEFAULT_DEADLINE}" required></div>
      <div><label for="cme">Votre prénom</label><input id="cme" maxlength="40" required autocomplete="given-name"></div></div>
      <label for="co">Les autres joueurs (un prénom par ligne)</label><textarea id="co" placeholder="Julie&#10;Thomas&#10;Inès"></textarea>
      <label for="cgl">Liste des gages (un par ligne)</label><textarea id="cgl" data-noi18n>${esc(defaultGages().join("\n"))}</textarea>
      <label class="chk"><input type="checkbox" id="cm" checked> Éviter les échanges réciproques (A offre à B et B offre à A)</label>
      ${msgHtml("create")}<div class="row" style="margin-top:14px"><button class="btn p">Créer la partie</button><button type="button" class="btn" data-act="hmode">Annuler</button></div>
    </form>`}</div>
  <div class="card"><h3>Installer l'appli</h3><p class="sub">Android (Chrome) : menu ⋮ puis « Installer l'application ». iPhone (Safari) : bouton Partager puis « Sur l'écran d'accueil ».</p></div>`;
}

/* ---------- Connexion joueur ---------- */
function loginView() {
  if (!pick) return `<div class="card"><h2>Qui es-tu ?</h2><p class="sub">Choisis ton prénom. La première fois, tu crées ton code PIN.</p>
    <div class="players">${P().map(p => `<button class="btn" data-act="pick" data-id="${p.id}">${esc(p.name)}<small>${p.pin ? "Déjà inscrit" : "Pas encore inscrit"}</small></button>`).join("")}</div></div>`;
  const p = G.players[pick]; if (!p) { pick = null; return loginView(); }
  return `<div class="card"><h2>${esc(p.name)}</h2>
    <form id="pinf">${p.pin ? `<label for="pin1">Ton code PIN</label><input id="pin1" class="pins" type="password" inputmode="numeric" maxlength="8" autocomplete="off" required>`
      : `<p class="sub">Choisis un code PIN d'au moins 4 chiffres. Il protège ton tirage.</p><label for="pin1">Nouveau code PIN</label><input id="pin1" class="pins" type="password" inputmode="numeric" maxlength="8" autocomplete="off" required>
         <label for="pin2">Confirme le code</label><input id="pin2" class="pins" type="password" inputmode="numeric" maxlength="8" autocomplete="off" required>`}
    ${msgHtml("pin")}<div class="row" style="margin-top:14px"><button class="btn p">Entrer</button><button type="button" class="btn" data-act="unpick">Ce n'est pas moi</button></div></form>
    ${p.pin ? `<p class="sub" style="margin-top:12px">Code oublié ? Satan peut le réinitialiser.</p>` : ""}</div>`;
}

/* ---------- Coup d'éclat : texte ---------- */
function coupText(c, forMe) {
  if (!c) return "";
  if (c.type === "swap") return `Satan a interverti les Secret Satan de <b>${esc(nm(c.a))}</b> et <b>${esc(nm(c.b))}</b>.`;
  if (c.type === "gift") return `<b>${esc(nm(c.a))}</b> doit échanger son cadeau avec le joueur de son choix, avant l'ouverture.`;
  if (c.type === "erase") { const n = (c.ids || []).length; return `Satan a effacé ${n} ligne${n > 1 ? "s" : ""} du registre. Elles comptent toujours, mais vous ne les lirez pas.`; }
  const who = [c.a, c.b].filter(Boolean).map(x => `<b>${esc(nm(x))}</b>`).join(" et ");
  return `${who} ${c.b ? "doivent" : "doit"} attendre une heure avant d'ouvrir ${c.b ? "leur" : "son"} cadeau, jusqu'à ${fmtHour(c.t + WAIT_MS)}.`;
}

/* ---------- Onglet Moi ---------- */
function meView() {
  const ph = phase(), p = G.players[me], drawn = ph !== "market";
  const spied = Object.values(G.spies).filter(s => s.target === me).sort((a, b) => b.t - a.t);
  const swapped = events().filter(e => e.type === "swap" && (e.a === me || e.b === me)).reverse();
  const mine = G.assigns[me], exo = drawn && exoId() === me, c = coup();
  const spyPaid = drawn && bribes().some(b => b.from === me && b.type === "spy" && b.status === "accepted");
  const giver = Object.keys(G.assigns).find(k => G.assigns[k].r === me);
  const joined = P().filter(x => x.pin).length;
  let coupCard = "";
  if (c) {
    const target = c.a === me || c.b === me;
    const extra = !target ? "" : c.type === "gift" ? `<p><b>C'est toi.</b> Avant l'ouverture des cadeaux, échange ton cadeau avec le joueur de ton choix.</p>`
      : c.type === "wait" ? `<p><b>C'est toi.</b> ${Date.now() < c.t + WAIT_MS ? `Tu ne pourras ouvrir ton cadeau qu'à <b>${fmtHour(c.t + WAIT_MS)}</b>.` : "L'heure est passée : tu peux ouvrir ton cadeau."}</p>` : "";
    coupCard = `<div class="card" style="background:var(--red);color:#fff;border:0"><h2>Coup d'éclat de Satan !</h2><p>${coupText(c)}</p>${extra}</div>`;
  }
  const rv = revealed(), when = revealAt();
  const isSatan = satanId() === me;
  const roleCard = `<div class="card"><h3>Mon rôle secret</h3>${!roleOpen ? `<p class="sub">Regarde-le à l'abri des regards.</p><button class="btn s" data-act="role">Voir mon rôle</button>`
    : isSatan ? `<div class="card" style="background:var(--red);color:#fff;border:0;margin:8px 0"><h3>Tu es Satan</h3><p>Le sort t'a désigné. Garde le secret : accepte ou refuse les pactes, lance le tirage, choisis quand ouvrir les enveloppes, puis sème le chaos. Tout se passe dans l'onglet Satan, avec ton code PIN.</p></div><button class="btn s" data-act="role">Cacher</button>`
    : !drawn ? `<p>Tu n'es pas Satan. L'Exorciste sera désigné au tirage : reviens voir ton rôle à ce moment-là.</p><button class="btn s" data-act="role">Cacher</button>`
    : exo ? `<div class="card" style="background:var(--gold);color:#2a1d00;border:0;margin:8px 0"><h3>Mission secrète : tu es l'Exorciste</h3><p>Personne ne le sait, pas même Satan. Enquête discrètement : qui est Satan ? Au Procès, tu accuseras en premier. Si tu le trouves, il est démasqué devant tout le monde.</p></div><button class="btn s" data-act="role">Cacher</button>`
    : `<p>Tu n'as pas de rôle secret. Ouvre l'œil quand même : Satan est parmi vous.</p><button class="btn s" data-act="role">Cacher</button>`}</div>`;
  return `${coupCard}${swapped.map(e => `<div class="warn"><b>Satan a modifié ton tirage${e.coup ? " (coup d'éclat)" : ""}.</b> ${rv ? "Rouvre ton enveloppe : tu n'offres plus à la même personne." : "Ton tirage a changé avant l'ouverture des enveloppes."} <span class="sub">${fmtDate(e.t)}</span></div>`).join("")}
  ${spied.map(s => `<div class="warn"><b>Satan vous a épié.</b> Il sait à qui vous offrez votre cadeau. <span class="sub">${fmtDate(s.t)}</span></div>`).join("")}
  ${!drawn ? `<div class="card"><h2>Le tirage n'a pas encore eu lieu</h2>
      <p>${joined} joueur${joined > 1 ? "s" : ""} inscrit${joined > 1 ? "s" : ""} sur ${P().length}. En attendant, tu peux vendre ton âme à Satan dans l'onglet Pactes.</p>
      <label for="exs">Je ne veux pas offrir à (une seule personne)</label>
      <select id="exs" data-ch="ex" data-live="1">${opt("", "Personne, tout le monde me va", p.ex || "")}${P().filter(x => x.id !== me).map(x => opt(x.id, x.name, p.ex)).join("")}</select></div>`
    : mine && !rv ? `<div class="card" style="text-align:center"><h2>Ton Secret Satan</h2><p class="sub">Les enveloppes sont encore scellées.</p>
      <div class="env"><div class="back"></div><div class="letter"></div><div class="front"></div><div class="flap"><span class="seal"></span></div></div>
      <p>${when ? `Satan ouvrira les enveloppes le <b>${fmtLong(when)}</b>.` : "Satan n'a pas encore décidé quand ouvrir les enveloppes."}</p>
      <p class="sub" style="margin-top:10px">Budget : ${esc(G.game.budget || "libre")}${G.game.date ? " · Échange : " + esc(G.game.date) : ""}</p></div>`
    : mine ? `<div class="card" style="text-align:center"><h2>Ton Secret Satan</h2><p class="sub">Ouvre l'enveloppe à l'abri des regards.</p>
      <div class="env${opened ? " open" : ""}"><div class="back"></div><div class="letter">${opened ? `<small>Tu offres un cadeau à</small><b>${esc(nm(mine.r))}</b>` : ""}</div><div class="front"></div><div class="flap"><span class="seal"></span></div></div>
      ${opened ? `<button class="btn s" data-act="close">Refermer</button>` : `<button class="btn p" data-act="open">Ouvrir mon enveloppe</button>`}
      <p class="sub" style="margin-top:10px">Budget : ${esc(G.game.budget || "libre")}${G.game.date ? " · Échange : " + esc(G.game.date) : ""}</p>
      ${canSwap() ? `<p class="sub">Attention : jusqu'au ${fmtLong(deadline())}, Satan peut encore intervertir les tirages.</p>` : ""}</div>`
    : `<div class="card"><h2>Pas de tirage pour toi</h2><p>Tu as été ajouté après le tirage. Préviens Satan… ou n'importe qui, puisque personne ne sait qui c'est.</p></div>`}
  ${spyPaid && giver ? `<div class="note"><b>Ton pacte a payé :</b> c'est ${esc(nm(giver))} qui t'offre un cadeau.</div>` : ""}
  ${roleCard}
  <div class="card"><h3>Inviter les autres</h3><p class="sub">N'importe qui peut envoyer le lien : ça ne trahit personne.</p><button class="btn s" data-act="invite">Partager le lien de la partie</button></div>`;
}

/* ---------- Onglet Pactes ---------- */
function marketView() {
  const ph = phase(), mineB = bribes().filter(b => b.from === me).reverse();
  const open = ph === "market" || ph === "drawn";
  const st = b => b.status === "pending" ? `<span class="chip no">En attente</span>` : b.status === "refused" ? `<span class="chip no">Refusé</span>` : b.status === "outbid" ? `<span class="chip x">Battu par un plus offrant</span>` : b.applied === false ? `<span class="chip x">Accepté mais impossible</span>` : `<span class="chip ok">Accepté</span>`;
  return `<div class="card"><h2>Vendre son âme</h2>
    <p><b>Ton âme ne se vend qu'à Satan.</b> Il est l'un d'entre vous et personne ne sait qui. Ton pacte lui parvient directement : il accepte ou refuse en secret.</p><p class="sub">Tu peux signer autant de pactes que tu veux. Si un autre damné convoite la même faveur, c'est la guerre : surenchéris, Satan choisira le plus offrant.</p>
    <p class="sub">Les offrandes des pactes acceptés se paient le jour J, une fois Satan révélé. Tout est noté dans un registre, lu au Procès.</p>
    <button class="btn s" data-act="rules">Partager les règles</button></div>
  <div class="card parch"><h2>Pacte</h2>
    ${!open ? `<p class="note">Les pactes sont fermés.</p>` : `<form id="bribef">
      <label for="bt" style="margin-top:4px">Ce que je demande</label><select id="bt" data-ch="bt">${ph === "market" || canSwap() ? opt("force", "Choisir à qui j'offre", "") : ""}${ph === "market" ? opt("ban", "Éviter quelqu'un en plus de mon exclusion", "") : ""}${opt("spy", "Savoir qui m'offre mon cadeau", "")}${ph === "market" || canSwap() ? opt("keep", "Garder la personne qui m'offre mon cadeau", "") : ""}</select>
      <div id="bgw"${ph !== "market" && !canSwap() ? " hidden" : ""}><label for="bg" id="bgl">Le joueur à qui je veux offrir</label><select id="bg">${P().filter(x => x.id !== me).map(x => opt(x.id, x.name, "")).join("")}</select></div>
      <label for="bo">Mon offrande à Satan</label><input id="bo" placeholder="ex. une boîte de chocolats" maxlength="80" required>
      ${ph === "drawn" ? `<p class="sub">${canSwap() ? `Tirage fait : jusqu'au ${fmtLong(deadline())}, Satan peut encore intervertir pour te faire offrir à qui tu veux, ou te garantir la personne qui t'offre.` : "La période d'interversion est finie : seul le pacte « savoir qui m'offre » est encore possible."}</p>` : ""}
      ${msgHtml("bribe")}<button class="btn g" style="margin-top:12px">Vendre mon âme à Satan</button></form>`}</div>
  <div class="card"><h3>Mes pactes (${mineB.length})</h3>${mineB.length ? `<ul class="list">${mineB.map(b => `<li><div>${goal(b, true)}<div class="sub">offrande : ${esc(b.offer)} · ${fmtDate(b.t)}</div>${(ph === "market" || canSwap()) && b.status !== "refused" && (b.status === "outbid" || rivals(b).length) ? `<p class="warn" style="margin:8px 0 0">Guerre de damnés : quelqu'un d'autre convoite aussi ${esc(nm(b.target))}. <button class="btn s g" style="margin-top:6px" data-act="outbid" data-t="${esc(b.target)}">Surenchérir</button></p>` : ""}</div>${st(b)}</li>`).join("")}</ul>` : `<p class="sub">Aucun pour l'instant.</p>`}</div>`;
}
function goal(b, first) {
  if (first) return b.type === "spy" ? "Savoir qui m'offre mon cadeau" : b.type === "keep" ? "Garder la personne qui m'offre mon cadeau" : b.type === "force" ? `Offrir à <b>${esc(nm(b.target))}</b>` : `Ne pas offrir à <b>${esc(nm(b.target))}</b>`;
  return b.type === "force" ? `offrir à <b>${esc(nm(b.target))}</b>` : b.type === "ban" ? `ne pas offrir à <b>${esc(nm(b.target))}</b>` : b.type === "keep" ? "garder la personne qui lui offre son cadeau" : "savoir qui lui offre son cadeau";
}
function regLine(b) {
  const head = b.status === "accepted" || b.status === "outbid" ? "a vendu son âme à Satan" : "a tenté de vendre son âme à Satan";
  const res = b.status === "accepted" ? (b.applied === false ? "et Satan a accepté (mais c'était impossible à appliquer)" : "et Satan a accepté") : b.status === "refused" ? "et Satan a refusé" : b.status === "outbid" ? "mais Satan a cédé la faveur à un plus offrant" : "et Satan n'a jamais répondu";
  return `<b>${esc(nm(b.from))}</b> ${head} pour ${goal(b)}, ${res}.<div class="sub">Offrande : ${esc(b.offer)} · ${fmtDate(b.t)}</div>`;
}
const erased = () => new Set(coup() && coup().type === "erase" ? coup().ids || [] : []);
function regRows() {
  return [
    ...bribes().map(b => ({ k: "b:" + b.id, t: b.t, h: regLine(b) })),
    ...Object.values(G.spies).map(s => ({ k: "s:" + s.id, t: s.t, h: `<b>Satan</b> a épié le tirage de ${esc(nm(s.target))}.<div class="sub">${fmtDate(s.t)}</div>` })),
    ...events().filter(e => e.type === "swap").map(e => ({ k: "e:" + e.id, t: e.t, h: `${e.coup ? "<b>Coup d'éclat :</b> " : e.pact ? "<b>Pour honorer un pacte,</b> " : ""}<b>Satan</b> a interverti les Secret Satan de ${esc(nm(e.a))} et ${esc(nm(e.b))}.<div class="sub">${fmtDate(e.t)}</div>` }))
  ].sort((a, b) => a.t - b.t);
}
function registry() {
  const gone = erased();
  const rows = [
    ...regRows().filter(r => !gone.has(r.k)),
    ...(coup() && coup().type !== "swap" ? [{ t: coup().t, h: `<b>Coup d'éclat :</b> ${coupText(coup())}<div class="sub">${fmtDate(coup().t)}</div>` }] : [])
  ].sort((a, b) => a.t - b.t);
  return rows.length ? `<ul class="list one reg">${rows.map(r => `<li>${r.h}</li>`).join("")}</ul>` : `<p class="sub">Registre vierge : personne n'a rien tenté.</p>`;
}

/* ---------- Onglet Procès ---------- */
function verdictData() {
  const o = satanId(), t = trial(), kept = bribes();
  const succ = [...new Set(kept.filter(b => b.status === "accepted").map(b => b.from))].filter(x => x !== o);
  const fail = [...new Set(kept.filter(b => b.status === "refused" || b.status === "outbid").map(b => b.from))].filter(x => x !== o && !succ.includes(x));
  return { o, succ, fail, found: !!(t.iok || t.fok) };
}
const names = ids => ids.length ? ids.map(i => esc(nm(i))).join(", ") : "personne";
function trialView() {
  const ph = phase();
  if (ph === "market" || ph === "drawn") return `<div class="card"><h2>Le Procès</h2><p>Il s'ouvrira le jour J, après l'ouverture des cadeaux. Il se joue téléphone posé au milieu de la table, en 4 étapes :</p>
    <ol><li><b>L'Exorciste accuse.</b> S'il trouve Satan, celui-ci est démasqué. Sinon il reste caché.</li><li><b>Délibération.</b> Satan est-il coupable ? S'il l'est, ceux qui lui ont vendu leur âme aussi.</li><li><b>Lecture du registre.</b></li><li><b>Accusation du groupe.</b> Démasqué et coupable : Satan et ses damnés ont un gage (deux pour Satan s'il a fait un coup d'éclat). Pas trouvé : Satan et ses damnés gagnent, et ceux dont le pacte a été refusé ont un gage.</li></ol></div>`;
  const t = trial(), s = t.step, exo = exoId(), others = ex => P().filter(x => x.id !== ex);
  const bar = `<div class="steps">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= s ? "on" : ""}"></i>`).join("")}</div>`;
  const nav = (canNext, nextLabel = "Étape suivante") => `<div class="row" style="margin-top:14px">${s > 1 ? `<button class="btn" data-act="tstep" data-d="-1">Retour</button>` : ""}${s < 5 ? `<button class="btn p" data-act="tstep" data-d="1"${canNext ? "" : " disabled"}>${nextLabel}</button>` : ""}</div>`;
  let h = "";
  if (s === 1) {
    h = `<h2>1. L'Exorciste accuse</h2>
      ${!t.ir ? `<p>Qui est l'Exorciste secret ?</p><button class="btn g" data-act="tset" data-k="ir" data-confirm>Révéler l'Exorciste</button>`
        : `<div class="reveal">L'Exorciste est ${esc(nm(exo))}</div>
          ${t.ia == null ? `<label for="tia">Qui est Satan, selon l'Exorciste ?</label><select id="tia">${others(exo).map(x => opt(x.id, x.name, "")).join("")}</select>
            <button class="btn p" style="margin-top:10px" data-act="taccuse" data-k="i" data-confirm>Accuser</button>`
          : t.iok ? `<div class="warn" style="margin-top:12px"><b>Exorcisé !</b> ${esc(nm(t.ia))} est Satan. Il est démasqué.</div>`
          : `<div class="note" style="margin-top:12px"><b>Raté.</b> ${esc(nm(t.ia))} n'est pas Satan. Satan reste caché.</div>`}`}`;
    h += nav(t.ia != null);
  } else if (s === 2) {
    h = `<h2>2. Délibération</h2><p>Discutez : Satan${t.iok ? ` (${esc(nm(t.ia))})` : ", qui qu'il soit,"} est-il coupable ? S'il l'est, ceux qui lui ont vendu leur âme le sont aussi.</p>
      <div class="row"><button class="btn ${t.v === "guilty" ? "p" : ""}" data-act="tvote" data-v="guilty">Coupable</button><button class="btn ${t.v === "innocent" ? "g" : ""}" data-act="tvote" data-v="innocent">Innocent</button></div>
      ${t.v ? `<p class="note">Verdict : <b>${t.v === "guilty" ? "coupable" : "innocent"}</b>.</p>` : ""}${nav(!!t.v)}`;
  } else if (s === 3) {
    h = `<h2>3. Lecture du registre</h2>${registry()}${nav(true)}`;
  } else if (s === 4) {
    h = `<h2>4. Accusation</h2>${t.iok ? `<p class="note">L'Exorciste a déjà démasqué Satan : ${esc(nm(t.ia))}.</p>`
      : t.fa == null ? `<p>Le groupe désigne la personne qu'il pense être Satan.</p><label for="tfa">Accusé</label><select id="tfa">${P().map(x => opt(x.id, x.name, "")).join("")}</select>
        <button class="btn p" style="margin-top:10px" data-act="taccuse" data-k="f" data-confirm>Accuser</button>`
      : t.fok ? `<div class="warn"><b>Démasqué !</b> ${esc(nm(t.fa))} est bien Satan.</div>` : `<div class="note"><b>Raté.</b> ${esc(nm(t.fa))} n'est pas Satan.</div>`}
      ${nav(t.iok || t.fa != null, "Voir la sentence")}`;
  } else {
    const v = verdictData(), n = coup() ? 2 : 1;
    const list = `<div class="card parch" style="margin:14px 0 0;box-shadow:none"><h3>Les gages</h3><ul class="list one">${gages().map(g => `<li>${esc(g)}</li>`).join("")}</ul></div>`;
    let out;
    if (v.found && t.v === "guilty") out = `<div class="warn"><b>Coupables :</b> ${esc(nm(v.o))} (Satan) choisit <b>${n} gage${n > 1 ? "s" : ""}</b>${coup() ? " : son coup d'éclat se paie" : ""}.${v.succ.length ? ` Ses damnés (${names(v.succ)}) choisissent un gage chacun.` : ""}</div>`;
    else if (v.found) out = `<div class="note"><b>Démasqué mais acquitté.</b> Le groupe a jugé Satan innocent : pas de gage.</div>`;
    else out = `<div class="warn"><b>Satan et ses damnés l'emportent !</b> Satan${v.succ.length ? " et ceux qui lui ont vendu leur âme (" + names(v.succ) + ")" : ""} n'ont pas été démasqués.<br>${v.fail.length ? `Un gage chacun pour ceux dont le pacte a été refusé : <b>${names(v.fail)}</b>.` : "Aucun pacte refusé : pas de gage."}</div>`;
    h = `<div class="verdict" style="margin:-4px -18px 14px;padding:20px 18px;border-radius:14px"><p class="sub" style="font-size:15px">Satan était…</p><div class="big">${esc(nm(v.o))}</div></div>${out}
      ${list}
      <p class="sub">Les offrandes des pactes acceptés sont maintenant à payer à ${esc(nm(v.o))}.</p>
      <h3 style="margin-top:18px">Le grand déballage</h3>${t.rv ? `<ul class="list">${P().map(x => `<li><span><b>${esc(x.name)}</b> → ${esc(G.assigns[x.id] ? nm(G.assigns[x.id].r) : "—")}</span></li>`).join("")}</ul>` : `<p class="sub">Qui offrait à qui, après toutes les interversions.</p><button class="btn" data-act="tset" data-k="rv" data-confirm>Tout révéler</button>`}
      ${nav(true)}`;
  }
  return `<div class="card">${bar}${h}</div>`;
}

/* ---------- Onglet Satan ---------- */
function coupFields(root) {
  const t = root.querySelector("#ct"); if (!t) return;
  const b = root.querySelector("#cbw"), bl = root.querySelector("#cbl"), pw = root.querySelector("#cpw"), ew = root.querySelector("#cew");
  b.hidden = t.value === "gift";
  if (pw) pw.hidden = t.value === "erase"; if (ew) ew.hidden = t.value !== "erase";
  if (bl) bl.textContent = T(t.value === "wait" ? "Deuxième personne (facultatif)" : "Deuxième personne");
}
function satanView() {
  if (!satan) return `<div class="card"><h2>Espace de Satan</h2><p class="sub">Tout le monde voit cet onglet, mais seul Satan peut y entrer. Il confirme avec son code PIN.</p>
    <form id="orgf"><label for="opw">Ton code PIN</label><input id="opw" class="pins" type="password" inputmode="numeric" maxlength="8" autocomplete="off" required>${msgHtml("org")}<button class="btn p" style="margin-top:12px">Entrer</button></form></div>`;
  const ph = phase(), bs = bribes(), pend = bs.filter(b => b.status === "pending"), done = bs.filter(b => b.status !== "pending").reverse();
  const joined = P().filter(x => x.pin).length, withA = P().filter(x => G.assigns[x.id]);
  const phaseCard = ph === "market" ? `<p>${joined}/${P().length} joueurs inscrits. ${pend.length ? `<b>${pend.length} pacte(s) en attente.</b>` : ""}</p>
      <p class="sub">Au tirage, les exclusions sont respectées et les pactes acceptés appliqués si possible. Un Exorciste est désigné en secret. Les pactes ferment, sauf « savoir qui m'offre ».</p>
      <button class="btn p" data-act="draw" data-confirm${P().length < 3 ? " disabled" : ""}>Lancer le tirage</button>${P().length < 3 ? `<p class="sub">3 joueurs minimum.</p>` : ""}`
    : ph === "drawn" ? `<p>Tirage fait le ${fmtDate(G.game.drawnAt)}. ${G.game.dropped ? G.game.dropped + " pacte(s) impossible(s) à appliquer." : "Tous les pactes acceptés ont été appliqués."}${G.game.relaxed ? " Un échange réciproque n'a pas pu être évité." : ""}</p>
      <p>${canSwap() ? `Interversions possibles jusqu'au <b>${fmtLong(deadline())}</b>.` : `Période d'interversion terminée. C'est le jour J : ${coup() ? "coup d'éclat utilisé." : "ton coup d'éclat t'attend."}`}</p>
      <div class="row"><button class="btn p" data-act="trialopen" data-confirm>Ouvrir le Procès</button><button class="btn" data-act="undraw" data-confirm>Annuler le tirage</button></div>`
    : `<p>${ph === "trial" ? "Le Procès est en cours : n'importe quel joueur le fait avancer dans l'onglet Procès." : "Partie terminée."}</p>
      <div class="row"><button class="btn" data-act="trialreset" data-confirm>Recommencer le Procès</button>${ph === "trial" ? `<button class="btn" data-act="trialclose" data-confirm>Revenir avant le Procès</button>` : ""}</div>`;
  const pSel = (id, ex) => `<select id="${id}">${withA.filter(x => x.id !== ex).map(x => opt(x.id, x.name, "")).join("")}</select>`;
  return `${msgHtml("orgtop")}<div class="card"><h2>Satan</h2>${phaseCard}<div class="row" style="margin-top:12px"><button class="btn s" data-act="orgout">Verrouiller l'espace</button></div></div>
  ${ph === "market" || ph === "drawn" ? `<div class="card"><h2>Pactes en attente (${pend.length})</h2>${pend.length ? `<ul class="list">${pend.map(b => `<li><div><b>${esc(nm(b.from))}</b> veut ${goal(b)}<div class="sub">offrande : ${esc(b.offer)} · ${fmtDate(b.t)}</div>${rivals(b).length ? `<p class="sub" style="color:var(--gold);margin:4px 0 0">Guerre avec ${rivals(b).map(r => esc(nm(r.from)) + " (" + esc(r.offer) + ")").join(", ")}. Accepter celui-ci fait perdre les autres.</p>` : ""}${ph === "drawn" && b.type === "force" ? `<p class="sub" style="margin:4px 0 0">${canSwap() ? "Accepter intervertira automatiquement les tirages pour honorer ce pacte." : "Trop tard pour l'appliquer : la période d'interversion est finie."}</p>` : ""}${b.type === "keep" ? `<p class="sub" style="margin:4px 0 0">Accepter t'empêchera ensuite de changer la personne qui lui offre son cadeau.</p>` : ""}</div>
      <div class="row"><button class="btn s g" data-act="bset" data-id="${b.id}" data-st="accepted">Accepter</button><button class="btn s" data-act="bset" data-id="${b.id}" data-st="refused">Refuser</button></div></li>`).join("")}</ul>` : `<p class="sub">Rien pour l'instant.</p>`}
      <p class="sub">Pour brouiller les pistes, tu peux aussi signer un pacte toi-même dans l'onglet Pactes : le registre t'affichera comme un joueur.</p></div>` : ""}
  ${ph === "drawn" ? `<div class="card"><h2>Ouverture des enveloppes</h2>
      <p>${revealed() ? `Enveloppes ouvertes depuis le <b>${fmtLong(revealAt())}</b>.` : revealAt() ? `Ouverture programmée le <b>${fmtLong(revealAt())}</b>.` : "Enveloppes scellées : aucune date choisie."}</p>
      <p class="sub">C'est toi qui décides quand chacun découvre son Secret Satan. Les interversions restent possibles jusqu'au ${fmtLong(deadline())}, même après l'ouverture.</p>
      ${revealed() ? "" : `<label for="rvd">Date d'ouverture</label><input id="rvd" type="datetime-local" value="${esc(toLocalInput(revealAt() || deadline()))}">
      ${msgHtml("reveal")}<div class="row" style="margin-top:12px"><button class="btn g" data-act="revealset">Programmer</button><button class="btn" data-act="revealnow" data-confirm>Ouvrir maintenant</button>${revealAt() ? `<button class="btn" data-act="revealcancel">Annuler la date</button>` : ""}</div>`}</div>` : ""}
  ${ph === "drawn" && canSwap() ? `<div class="card"><h2>Intervertir deux Secret Satan</h2><p class="sub">Les deux joueurs échangent la personne à qui ils offrent. Ils sont prévenus (« Satan a modifié ton tirage ») et l'interversion est notée au registre.</p>
      <div class="grid"><div><label for="swa">Premier joueur</label>${pSel("swa")}</div><div><label for="swb">Second joueur</label>${pSel("swb")}</div></div>
      ${msgHtml("swap")}<button class="btn g" style="margin-top:12px" data-act="swap" data-confirm>Intervertir</button></div>` : ""}
  ${ph === "drawn" && isJourJ() && !coup() ? `<div class="card" style="border:2px solid var(--red)"><h2>Ton coup d'éclat</h2><p class="sub">Une seule fois, le jour J, avant l'ouverture des cadeaux. Tout le monde le verra. Si tu es démasqué et jugé coupable, tu choisiras <b>deux gages</b> au lieu d'un.</p>
      <label for="ct">Action</label><select id="ct" data-ch="ct">${opt("swap", "Intervertir le Secret Satan de deux personnes", "")}${opt("gift", "Une personne doit échanger son cadeau avec le joueur de son choix", "")}${opt("wait", "Une ou deux personnes attendent une heure avant d'ouvrir leur cadeau", "")}${opt("erase", "Effacer jusqu'à 5 lignes du registre", "")}</select>
      <div class="grid" id="cpw"><div><label for="ca">Personne visée</label>${pSel("ca")}</div><div id="cbw"><label for="cbx" id="cbl">Deuxième personne</label><select id="cbx">${opt("", "Personne", "")}${withA.map(x => opt(x.id, x.name, "")).join("")}</select></div></div>
      <div id="cew" hidden><p class="sub" style="margin-top:12px">Coche jusqu'à 5 lignes. Elles disparaîtront du registre lu au Procès : moins d'indices pour te démasquer. Elles comptent toujours dans la sentence. Tout le monde saura que Satan a effacé des lignes.</p>
        ${regRows().length ? regRows().map(r => `<label class="chk" style="align-items:flex-start;font-weight:400;font-size:14px"><input type="checkbox" name="er" id="er-${esc(r.k.replace(":", "-"))}" value="${esc(r.k)}" data-ch="er" style="margin-top:2px"><span>${r.h.split('<div class="sub">')[0]}</span></label>`).join("") : `<p class="note">Le registre est vide : rien à effacer.</p>`}</div>
      ${msgHtml("coup")}<button class="btn p" style="margin-top:12px" data-act="coup" data-confirm>Lancer le coup d'éclat</button></div>` : ""}
  ${coup() ? `<div class="note"><b>Coup d'éclat lancé :</b> ${coupText(coup())}</div>` : ""}
  ${ph === "drawn" ? `<div class="card"><h2>Épier</h2><p class="sub">La personne épiée est prévenue (« Satan vous a épié ») et une ligne s'ajoute au registre.</p>
      <div class="row"><select id="spysel" style="flex:1 1 180px">${withA.map(x => opt(x.id, "À qui offre " + x.name + " ?", "")).join("")}</select><button class="btn g" data-act="spy" data-confirm>Épier</button></div>
      ${lastSpy ? `<div class="reveal">${esc(lastSpy)}</div>` : ""}</div>` : ""}
  <div class="card"><h3>Pactes traités (${done.length})</h3>${done.length ? `<ul class="list">${done.map(b => `<li><div><b>${esc(nm(b.from))}</b> veut ${goal(b)}<div class="sub">offrande : ${esc(b.offer)}</div></div>
      <div class="row"><span class="chip ${b.status === "accepted" ? "ok" : b.status === "outbid" ? "x" : "no"}">${b.status === "accepted" ? "Accepté" : b.status === "outbid" ? "Battu" : "Refusé"}</span>${ph === "market" ? `<button class="btn s" data-act="bset" data-id="${b.id}" data-st="${b.status === "accepted" ? "refused" : "accepted"}">Changer</button>` : ""}</div></li>`).join("")}</ul>` : `<p class="sub">Aucun.</p>`}</div>
  <div class="card"><h3>Joueurs (${P().length})</h3><ul class="list">${P().map(x => `<li><div><span class="nm">${esc(x.name)}</span><div class="sub">${x.pin ? "Inscrit" : "Pas encore inscrit"}${x.ex ? " · n'offrira pas à " + esc(nm(x.ex)) : ""}</div></div>
      <div class="row">${x.pin ? `<button class="btn s" data-act="pinreset" data-id="${x.id}" data-confirm>Réinitialiser le PIN</button>` : ""}${ph === "market" && x.id !== satanId() ? `<button class="btn s" data-act="prm" data-id="${x.id}" data-confirm>Retirer</button>` : ""}</div></li>`).join("")}</ul>
    ${ph === "market" ? `<form id="addf" class="row" style="margin-top:10px"><input id="newp" placeholder="Ajouter un prénom" maxlength="40" style="flex:1 1 180px" autocomplete="off"><button class="btn">Ajouter</button></form>` : ""}${msgHtml("add")}</div>
  <div class="card"><h3>Réglages</h3><form id="setf"><div class="grid">
    <div><label for="sn">Nom de la soirée</label><input id="sn" value="${esc(G.game.name)}" maxlength="60"></div>
    <div><label for="sb">Budget</label><input id="sb" value="${esc(G.game.budget)}" maxlength="20"></div>
    <div><label for="sd">Date de l'échange</label><input id="sd" value="${esc(G.game.date)}" maxlength="40"></div>
    <div><label for="ssu">Fin des interversions</label><input id="ssu" type="datetime-local" value="${esc(toLocalInput(deadline()))}"></div></div>
    <label for="sgl">Liste des gages (un par ligne)</label><textarea id="sgl">${esc(gages().join("\n"))}</textarea>
    <label class="chk"><input type="checkbox" id="sm"${G.game.noMutual ? " checked" : ""}${ph !== "market" ? " disabled" : ""}> Éviter les échanges réciproques</label>
    ${msgHtml("set")}<button class="btn" style="margin-top:12px">Enregistrer</button></form></div>`;
}

/* ============ Actions ============ */
function toast(t) { const e = $("#toast"); e.textContent = T(t); e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 2600); }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast("Copié"); }
  catch (e) { $("#fbt").value = text; $("#fb").hidden = false; $("#fbt").select(); }
}
async function share(title, text, url) {
  if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  copy(url ? text + " " + url : text);
}
function arm(b) {
  if (b.dataset.armed === "1") return true;
  b.dataset.armed = "1"; b.dataset.label = b.textContent; b.textContent = T("Confirmer ?");
  setTimeout(() => { if (b.isConnected && b.dataset.armed === "1") { b.dataset.armed = ""; b.textContent = b.dataset.label; } }, 3500);
  return false;
}
const run = async (fn, key) => { try { await fn(); } catch (e) { console.error(e); msg[key || "orgtop"] = { t: "Erreur : " + (e.message || e) }; render(); } };
const tset = patch => B.setGame(gid, { trial: { ...trial(), ...patch } });
const lines = s => s.split("\n").map(x => x.trim()).filter(Boolean).slice(0, 20);

/* Échange des destinataires de a et b : renvoie un message d'erreur, ou null */
function swapProblem(a, b) {
  if (!a || !b || a === b) return "Choisis deux joueurs différents.";
  if (!G.assigns[a] || !G.assigns[b]) return "Ces joueurs n'ont pas de tirage.";
  const na = G.assigns[b].r, nb = G.assigns[a].r;
  if (na === a) return `${nm(a)} devrait s'offrir un cadeau à lui-même.`;
  if (nb === b) return `${nm(b)} devrait s'offrir un cadeau à lui-même.`;
  if (G.players[a] && G.players[a].ex === na) return `Ça irait contre l'exclusion de ${nm(a)}.`;
  if (G.players[b] && G.players[b].ex === nb) return `Ça irait contre l'exclusion de ${nm(b)}.`;
  const kept = new Set(bribes().filter(x => x.type === "keep" && x.status === "accepted").map(x => x.from));
  for (const r of [nb, na]) if (kept.has(r)) return `${nm(r)} a vendu son âme pour garder la personne qui lui offre son cadeau.`;
  return null;
}
async function doSwap(a, b, isCoup, gp, pact) {
  const na = G.assigns[b].r, nb = G.assigns[a].r;
  await B.swap(gid, a, na, b, nb, { type: "swap", a, b, t: Date.now(), coup: !!isCoup, pact: !!pact }, gp);
}
/* Pacte « offrir à X » accepté après le tirage : interversion avec celui qui offre à X */
async function applyForce(x) {
  const q = Object.keys(G.assigns).find(k => G.assigns[k].r === x.target);
  if (!G.assigns[x.from] || !q) return "Ce joueur n'a pas de tirage.";
  if (q === x.from) return null;
  const pb = swapProblem(x.from, q); if (pb) return pb;
  await doSwap(x.from, q, false, null, true); return null;
}

function doDraw() {
  const ids = P().map(p => p.id), base = new Set();
  P().forEach(p => { if (p.ex && ids.includes(p.ex)) base.add(p.id + ">" + p.ex); });
  let active = bribes().filter(b => b.status === "accepted" && b.type !== "spy" && ids.includes(b.target)).sort((a, b) => (b.rt || b.t) - (a.rt || a.t));
  const dropped = [];
  while (true) {
    const ban = new Set(base), force = {};
    active.forEach(b => { if (b.type === "ban") ban.add(b.from + ">" + b.target); else force[b.from] = b.target; });
    let res = solve(ids, ban, force, G.game.noMutual), relaxed = false;
    if (!res && G.game.noMutual) { res = solve(ids, ban, force, false); relaxed = !!res; }
    if (res) {
      const o = satanId(), cands = ids.filter(i => i !== o), exo = cands[rnd(cands.length)];
      const bp = {}; bribes().filter(b => b.status === "accepted" && b.type !== "spy").forEach(b => { bp[b.id] = { applied: !dropped.includes(b.id) && ids.includes(b.target) }; });
      return { res, bp, gp: { phase: "drawn", i: ob(exo, G.game.k), drawnAt: Date.now(), relaxed, dropped: Object.values(bp).filter(x => !x.applied).length, coup: null, revealAt: null } };
    }
    if (!active.length) return null;
    dropped.push(active.pop().id);
  }
}

const A = {
  tab: b => { tab = b.dataset.t; rulesOpen = false; msg = {}; render(); scrollTo({ top: 0 }); },
  rulesview: () => { rulesOpen = !rulesOpen; render(); scrollTo({ top: 0 }); },
  rulesgo: b => { const e = document.getElementById("r-" + b.dataset.id); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); },
  rulestop: () => scrollTo({ top: 0, behavior: "smooth" }),
  home: () => { location.hash = ""; },
  hmode: () => { homeMode = homeMode === "create" ? "join" : "create"; msg = {}; render(); },
  logout: () => { ls.del("ss-me-" + gid); ss.del("ss-org-" + gid); me = null; satan = false; pick = null; opened = false; roleOpen = false; tab = "me"; render(); },
  pick: b => { pick = b.dataset.id; msg = {}; render(); const i = $("#pin1"); if (i) i.focus(); },
  unpick: () => { pick = null; msg = {}; render(); },
  open: () => { if (!revealed()) return; opened = true; render(); },
  role: () => { roleOpen = !roleOpen; render(); },
  revealset: () => run(async () => {
    const t = new Date($("#rvd").value).getTime();
    if (!t) { msg.reveal = { t: "Choisis une date d'ouverture." }; render(); return; }
    await B.setGame(gid, { revealAt: t }); msg.reveal = { ok: 1, t: t <= Date.now() ? "Enveloppes ouvertes." : "Ouverture programmée." }; render();
  }, "reveal"),
  revealnow: () => run(async () => { await B.setGame(gid, { revealAt: Date.now() }); msg.orgtop = { ok: 1, t: "Enveloppes ouvertes. Chacun peut découvrir son Secret Satan." }; render(); }, "reveal"),
  revealcancel: () => run(async () => { await B.setGame(gid, { revealAt: null }); msg.reveal = { ok: 1, t: "Date annulée : les enveloppes restent scellées." }; render(); }, "reveal"),
  close: () => { opened = false; render(); },
  lang: b => { if (b.dataset.l !== getLang()) { setLang(b.dataset.l); location.reload(); } },
  invite: () => share(G.game.name, getLang() === "it" ? `Unisciti al Secret Satan «${G.game.name}»:` : `Rejoins le Secret Satan « ${G.game.name} » :`, inviteUrl()),
  rules: () => share(G.game.name, getLang() === "it"
    ? `${G.game.name}: Satana è tra noi!\n\nUn giocatore è stato sorteggiato per essere Satana, e nessuno sa chi è. Fino all'estrazione, vendigli l'anima nell'app per scegliere a chi fai il regalo, evitare qualcuno o sapere chi ti fa il regalo. Accetta o rifiuta il patto in segreto. Se due dannati vogliono lo stesso favore, è guerra: vince il miglior offerente.\n\nAll'estrazione viene scelto in segreto un Esorcista. Fino a ${fmtLong(deadline())}, Satana può scambiare le estrazioni (i giocatori coinvolti vengono avvisati) e spiare chiunque. Il giorno X ha diritto a un colpo di scena.\n\nDopo i regali, Processo in 4 fasi: l'Esorcista accusa, si delibera, si legge il registro, poi il gruppo accusa. Satana smascherato e colpevole: lui e i suoi dannati hanno una penitenza (due per Satana se ha fatto il suo colpo di scena). Non trovato: Satana e i suoi dannati vincono, e chi ha avuto il patto rifiutato ha una penitenza.\n\nBudget: ${G.game.budget || "libero"}${G.game.date ? "\nScambio: " + G.game.date : ""}`
    : `${G.game.name} : Satan est parmi nous !\n\nUn joueur a été tiré au sort pour être Satan, et personne ne sait qui. Jusqu'au tirage, vends-lui ton âme dans l'appli pour choisir à qui tu offres, éviter quelqu'un ou savoir qui t'offre. Il accepte ou refuse le pacte en secret. Si deux damnés convoitent la même faveur, c'est la guerre : le plus offrant l'emporte.\n\nAu tirage, un Exorciste est désigné en secret. Jusqu'au ${fmtLong(deadline())}, Satan peut intervertir les tirages (les joueurs touchés sont prévenus) et épier n'importe qui. Le jour J, il a droit à un coup d'éclat.\n\nAprès les cadeaux, Procès en 4 étapes : l'Exorciste accuse, on délibère, on lit le registre, puis le groupe accuse. Satan démasqué et coupable : lui et ses damnés ont un gage (deux pour Satan s'il a fait son coup d'éclat). Pas trouvé : Satan et ses damnés gagnent, et ceux dont le pacte a été refusé ont un gage.\n\nBudget : ${G.game.budget || "libre"}${G.game.date ? "\nÉchange : " + G.game.date : ""}`, inviteUrl()),
  orgout: () => { satan = false; ss.del("ss-org-" + gid); tab = "me"; render(); },
  bset: b => run(async () => {
    const x = G.bribes[b.dataset.id]; if (!x) return;
    if (b.dataset.st === "accepted") for (const r of rivals(x).filter(r => r.status === "accepted")) await B.setBribe(gid, r.id, { status: "outbid", rt: Date.now() });
    let applied = x.applied ?? null;
    if (b.dataset.st === "accepted" && x.type === "force" && phase() === "drawn") {
      const pb = canSwap() ? await applyForce(x) : "La période d'interversion est terminée.";
      applied = !pb; msg.orgtop = pb ? { t: `Pacte accepté, mais impossible à appliquer : ${pb}` } : { ok: 1, t: `Pacte honoré : ${nm(x.from)} offre maintenant à ${nm(x.target)}.` };
    }
    await B.setBribe(gid, x.id, { status: b.dataset.st, rt: Date.now(), applied });
  }),
  outbid: b => { prefill = b.dataset.t; render(); const o = $("#bo"); if (o) { o.focus(); o.scrollIntoView({ block: "center" }); } },
  draw: () => run(async () => { const d = doDraw(); if (!d) { msg.orgtop = { t: "Impossible de trouver un tirage avec ces exclusions. Demandez à quelqu'un d'en changer." }; render(); return; } await B.draw(gid, d.res, d.bp, d.gp); msg.orgtop = { ok: 1, t: "Tirage effectué. Les enveloppes restent scellées jusqu'à la date que tu choisiras." }; lastSpy = ""; }),
  undraw: () => run(async () => { await B.undraw(gid, bribes().map(b => b.id), { phase: "market", i: null, drawnAt: null, dropped: 0, relaxed: false, coup: null, revealAt: null, trial: { ...T0 } }, P().map(p => p.id), events().map(e => e.id)); lastSpy = ""; opened = false; }),
  trialopen: () => run(() => B.setGame(gid, { phase: "trial", trial: { ...T0 } })),
  trialreset: () => run(() => B.setGame(gid, { phase: "trial", trial: { ...T0 } })),
  trialclose: () => run(() => B.setGame(gid, { phase: "drawn", trial: { ...T0 } })),
  swap: () => run(async () => {
    if (!canSwap()) { msg.swap = { t: "La période d'interversion est terminée." }; render(); return; }
    const a = $("#swa").value, b = $("#swb").value, pb = swapProblem(a, b);
    if (pb) { msg.swap = { t: pb }; render(); return; }
    await doSwap(a, b, false); msg.swap = { ok: 1, t: `C'est fait : ${nm(a)} et ${nm(b)} ont échangé leur Secret Satan.` }; render();
  }, "swap"),
  coup: () => run(async () => {
    if (!isJourJ() || coup()) return;
    const type = $("#ct").value, a = $("#ca").value, b = type === "gift" ? null : ($("#cbx").value || null), t = Date.now();
    if (type === "erase") {
      const ids = [...document.querySelectorAll('input[name="er"]:checked')].map(x => x.value);
      if (!ids.length) { msg.coup = { t: "Coche au moins une ligne à effacer." }; render(); return; }
      if (ids.length > 5) { msg.coup = { t: "5 lignes au maximum." }; render(); return; }
      await B.setGame(gid, { coup: { type, ids, t, a: null, b: null } });
    } else if (type === "swap") {
      const pb = swapProblem(a, b); if (pb) { msg.coup = { t: pb }; render(); return; }
      await doSwap(a, b, true, { coup: { type, a, b, t } });
    } else {
      if (type === "wait" && b === a) { msg.coup = { t: "Choisis deux personnes différentes." }; render(); return; }
      await B.setGame(gid, { coup: { type, a, b, t } });
    }
    msg.orgtop = { ok: 1, t: "Coup d'éclat lancé. Tout le monde le voit dans l'onglet Moi." };
  }, "coup"),
  spy: () => run(async () => { const t = $("#spysel").value; if (!t || !G.assigns[t]) return; lastSpy = `${nm(t)} offre à ${nm(G.assigns[t].r)}`; await B.addSpy(gid, { target: t, t: Date.now() }); render(); }),
  pinreset: b => run(() => B.setPlayer(gid, b.dataset.id, { pin: null })),
  prm: b => run(async () => { const id = b.dataset.id; await B.delPlayer(gid, id); for (const p of P()) if (p.ex === id) await B.setPlayer(gid, p.id, { ex: null }); }),
  tstep: b => run(() => tset({ step: Math.min(5, Math.max(1, trial().step + +b.dataset.d)) }), "x"),
  tset: b => run(() => tset({ [b.dataset.k]: true }), "x"),
  tvote: b => run(() => tset({ v: b.dataset.v }), "x"),
  taccuse: b => run(() => { const k = b.dataset.k, id = $(k === "i" ? "#tia" : "#tfa").value, ok = id === satanId(); return tset(k === "i" ? { ia: id, iok: ok } : { fa: id, fok: ok }); }, "x"),
  fbclose: () => { $("#fb").hidden = true; }
};

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
  if (b.hasAttribute("data-confirm") && !arm(b)) return;
  if (A[b.dataset.act]) A[b.dataset.act](b);
});
document.addEventListener("change", e => {
  const t = e.target, k = t.dataset.ch; if (!k) return;
  if (k === "bt") { const w = $("#bgw"), l = $("#bgl"); if (w) w.hidden = t.value === "spy" || t.value === "keep"; if (l) l.textContent = T(t.value === "ban" ? "Le joueur à éviter" : "Le joueur à qui je veux offrir"); }
  if (k === "ct") coupFields(document);
  if (k === "er" && t.checked && document.querySelectorAll('input[name="er"]:checked').length > 5) { t.checked = false; toast("5 lignes au maximum"); }
  if (k === "ex") run(() => B.setPlayer(gid, me, { ex: t.value || null }));
});
document.addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target.id, v = id => ($("#" + id) || {}).value || "";
  if (f === "joinf") {
    const raw = v("jcode").trim(), m = raw.match(/g=([\w-]+)/) || raw.match(/^([\w-]{6,})$/);
    if (!m) { msg.join = { t: "Lien ou code invalide." }; render(); return; }
    location.hash = "g=" + m[1];
  }
  if (f === "createf") {
    const meName = v("cme").trim(), others = v("co").split(/\n|,/).map(s => s.trim().replace(/\s+/g, " ")).filter(Boolean);
    const all = [meName, ...others], low = all.map(s => s.toLowerCase()), until = new Date(v("csu")).getTime();
    if (!meName) { msg.create = { t: "Indiquez votre prénom." }; render(); return; }
    if (others.length < 2) { msg.create = { t: "Ajoutez au moins 2 autres joueurs." }; render(); return; }
    if (new Set(low).size !== low.length) { msg.create = { t: "Deux joueurs ont le même prénom : ajoutez une initiale." }; render(); return; }
    if (!until) { msg.create = { t: "Indiquez la fin des interversions." }; render(); return; }
    const gl = lines(v("cgl"));
    if (gl.length < 2) { msg.create = { t: "Indiquez au moins 2 gages : Satan démasqué peut devoir en choisir deux." }; render(); return; }
    const players = all.map(n => ({ id: newId() + rnd(1e4), name: n.slice(0, 40), ex: null, pin: null }));
    const k = newId() + newId();
    const game = { v: 2, name: v("cn").trim() || "Secret Satan", budget: v("cb").trim(), date: v("cd").trim(), gages: gl, swapUntil: until, noMutual: $("#cm").checked, phase: "market", k, o: ob(players[rnd(players.length)].id, k), i: null, coup: null, created: Date.now(), trial: { ...T0 } };
    try {
      const g = await B.create(game, players);
      homeMode = "join"; skipKeep = true; location.hash = "g=" + g;
      setTimeout(() => toast("Partie créée. Connectez-vous avec votre prénom."), 300);
    } catch (err) { msg.create = { t: "Création impossible : " + (err.message || err) }; render(); }
  }
  if (f === "pinf") {
    const p = G.players[pick], p1 = v("pin1"), p2 = v("pin2");
    if (!/^\d{4,8}$/.test(p1)) { msg.pin = { t: "Le code PIN doit faire 4 à 8 chiffres." }; render(); return; }
    const h = await sha(gid + ":" + pick + ":" + p1);
    if (!p.pin) {
      if (p1 !== p2) { msg.pin = { t: "Les deux codes ne correspondent pas." }; render(); return; }
      await run(() => B.setPlayer(gid, pick, { pin: h, joined: Date.now() }), "pin");
    } else if (p.pin !== h) { msg.pin = { t: "Code incorrect." }; skipKeep = true; render(); return; }
    me = pick; pick = null; msg = {}; ls.set("ss-me-" + gid, me); skipKeep = true; render();
  }
  if (f === "bribef") {
    const type = v("bt"), target = type === "spy" || type === "keep" ? null : v("bg"), offer = v("bo").trim();
    if (!offer) { msg.bribe = { t: "Quelle offrande accompagne ton âme ?" }; render(); return; }
    await run(() => B.addBribe(gid, { from: me, type, target, offer: offer.slice(0, 80), status: "pending", t: Date.now(), applied: null }), "bribe");
    msg.bribe = { ok: 1, t: "Pacte signé. Satan répondra en secret." }; skipKeep = true; render();
  }
  if (f === "orgf") {
    const ok = satanId() === me && G.players[me] && (await sha(gid + ":" + me + ":" + v("opw"))) === G.players[me].pin;
    if (ok) { satan = true; ss.set("ss-org-" + gid, true); msg = {}; skipKeep = true; render(); }
    else { msg.org = { t: "Accès refusé : seul Satan peut entrer ici." }; skipKeep = true; render(); }
  }
  if (f === "addf") {
    const n = v("newp").trim().replace(/\s+/g, " ");
    if (!n) return;
    if (P().some(p => p.name.toLowerCase() === n.toLowerCase())) { msg.add = { t: "Ce prénom est déjà pris." }; render(); return; }
    const id = newId() + rnd(1e4);
    await run(() => B.setPlayer(gid, id, { id, name: n.slice(0, 40), ex: null, pin: null }), "add");
    msg.add = null; skipKeep = true; render();
  }
  if (f === "setf") {
    const gl = lines(v("sgl")), until = new Date(v("ssu")).getTime();
    if (gl.length < 2) { msg.set = { t: "Gardez au moins 2 gages." }; render(); return; }
    await run(() => B.setGame(gid, { name: v("sn").trim() || "Secret Satan", budget: v("sb").trim(), date: v("sd").trim(), gages: gl, ...(until ? { swapUntil: until } : {}), noMutual: $("#sm").checked }), "set");
    msg.set = { ok: 1, t: "Réglages enregistrés." }; render();
  }
});

boot();

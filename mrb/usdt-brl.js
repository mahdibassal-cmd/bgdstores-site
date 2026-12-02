/* Cotação USDT/BRL ao vivo (Binance mercado público) e atalho para o par.
   Só o admin vê: o nó não existe no HTML e sync() só cria o canto quando
   me.role === "admin" (o mesmo critério do sistema). Sem chave, sem iframe. */
(function (root) {
  "use strict";
  const HOST = "https://data-api.binance.vision";
  const PRICE_URL = HOST + "/api/v3/ticker/price?symbol=USDTBRL";
  const DAY_URL = HOST + "/api/v3/ticker/24hr?symbol=USDTBRL";
  const TRADE_URL = "https://www.binance.com/pt-BR/trade/USDT_BRL?type=spot";
  const EVERY_MS = 45000;
  const priceNode = new WeakMap();
  let timer = null;
  let onVis = null;
  let seq = 0;

  const doc = () => root.document;
  /* Mesmo critério do sistema: profiles.role === "admin". Conta inativa não conta. */
  function isAdmin(me) {
    return !!(me && me.ativo !== false && me.role === "admin");
  }
  function formatPrice(n) {
    return Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 4, maximumFractionDigits: 4 });
  }
  function formatPct(n) {
    const sign = n > 0 ? "+" : "";
    return sign + Number(n).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
  }
  function readQuote(dayJson, priceJson) {
    const fromDay = dayJson && Number(dayJson.lastPrice);
    if (Number.isFinite(fromDay) && fromDay > 0) {
      const pct = Number(dayJson.priceChangePercent);
      return { price: fromDay, pct: Number.isFinite(pct) ? pct : null };
    }
    const fromPx = priceJson && Number(priceJson.price);
    if (Number.isFinite(fromPx) && fromPx > 0) return { price: fromPx, pct: null };
    return null;
  }
  async function fetchQuote(fetchFn) {
    const go = fetchFn || root.fetch;
    if (typeof go !== "function") return null;
    const opt = { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" };
    try {
      const r = await go(DAY_URL, opt);
      if (r && r.ok) {
        const q = readQuote(await r.json(), null);
        if (q) return q;
      }
    } catch { /* rede, CSP ou JSON: segue para o preço simples */ }
    try {
      const r = await go(PRICE_URL, opt);
      if (r && r.ok) return readQuote(null, await r.json());
    } catch { /* falha quieta: mantém o último valor, sem aviso */ }
    return null;
  }
  function paint(box, q) {
    const px = priceNode.get(box);
    const d = doc();
    if (!px || !d) return;
    while (px.firstChild) px.removeChild(px.firstChild);
    px.appendChild(d.createTextNode("USDT/BRL " + formatPrice(q.price)));
    if (q.pct != null) {
      const s = d.createElement("span");
      s.className = "usdt-chg" + (q.pct > 0 ? " up" : q.pct < 0 ? " down" : "");
      s.appendChild(d.createTextNode(" " + formatPct(q.pct)));
      px.appendChild(s);
    }
    try {
      px.title = "USDT/BRL na Binance · " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    } catch { px.title = "USDT/BRL na Binance"; }
  }
  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
    const d = doc();
    if (d && onVis && d.removeEventListener) d.removeEventListener("visibilitychange", onVis);
    onVis = null;
  }
  function markHeader(on) {
    const d = doc();
    if (!d || typeof d.querySelector !== "function") return;
    const top = d.querySelector("header.top");
    if (!top || !top.classList) return;
    top.classList.toggle("has-usdt", !!on);
  }
  function teardown() {
    seq++;
    stopTimer();
    const d = doc();
    const el = d && d.getElementById && d.getElementById("usdt-corner");
    if (el && el.remove) el.remove();
    markHeader(false);
  }
  async function tick() {
    const my = ++seq;
    const d0 = doc();
    const box = d0 && d0.getElementById && d0.getElementById("usdt-corner");
    if (!box) return;
    const q = await fetchQuote();
    if (my !== seq) return;
    const d1 = doc();
    const live = d1 && d1.getElementById && d1.getElementById("usdt-corner");
    if (!live || !q) return;
    paint(live, q);
  }
  function arm() {
    stopTimer();
    const d = doc();
    onVis = () => { const cur = doc(); if (!cur || cur.hidden) return; tick(); };
    if (d && d.addEventListener) d.addEventListener("visibilitychange", onVis);
    timer = setInterval(() => { const cur = doc(); if (cur && cur.hidden) return; tick(); }, EVERY_MS);
    if (timer && typeof timer.unref === "function") timer.unref();
    tick();
  }
  function build(d) {
    const box = d.createElement("div");
    box.id = "usdt-corner";
    box.className = "usdt-corner noprint";
    const px = d.createElement("span");
    px.className = "usdt-px";
    px.setAttribute("aria-live", "polite");
    px.title = "Cotação USDT/BRL (Binance)";
    px.appendChild(d.createTextNode("USDT/BRL"));
    const a = d.createElement("a");
    a.className = "usdt-go";
    a.href = TRADE_URL;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = "Abrir USDT/BRL na Binance";
    a.appendChild(d.createTextNode("Binance"));
    box.appendChild(px);
    box.appendChild(a);
    priceNode.set(box, px);
    return box;
  }
  function sync(me) {
    if (!isAdmin(me)) { teardown(); return; }
    const d = doc();
    if (!d || typeof d.getElementById !== "function" || typeof d.createElement !== "function") return;
    if (d.getElementById("usdt-corner")) return;
    const who = d.getElementById("who");
    if (!who || !who.appendChild) return;
    stopTimer();
    who.appendChild(build(d));
    markHeader(true);
    arm();
  }

  root.BAGDA_USDT = { sync, isAdmin, readQuote, fetchQuote, formatPrice, formatPct, PRICE_URL, DAY_URL, TRADE_URL, EVERY_MS };
})(typeof globalThis !== "undefined" ? globalThis : this);

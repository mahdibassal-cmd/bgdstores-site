/* PDF A4 da nota (cliente). Só preço de venda — nunca custo nem margem.
   Gerado no navegador, sem biblioteca paga; quem vê a nota (RLS) pode baixar. */
(function (root) {
  "use strict";
  const TZ = "America/Sao_Paulo";
  const PAY_DEFAULT = { dinheiro: "Dinheiro", pix: "PIX", cartao: "Cartão", prazo: "Paga Depois", credito: "Caixa Geral (crédito)" };
  const COST_RE = /custo|margem|margin|preco_tabela|preco_usd|lucro|profit/i;
  const MM = 72 / 25.4;
  const PAGE_W = 595.27, PAGE_H = 841.89;
  const ML = 14 * MM, MR = 14 * MM, MT = 12 * MM, MB = 16 * MM;

  /* Helvetica / Helvetica-Bold widths (WinAnsi, 1/1000 em), 0–255. */
  const W_REG = [500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500];
  const W_BLD = [500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,500,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];

  const WINANSI_EXTRA = {
    0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
    0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
    0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
    0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
    0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
    0x017E: 0x9E, 0x0178: 0x9F, 0x00A0: 0x20
  };

  function toWinAnsi(s) {
    const out = [];
    for (const ch of String(s ?? "")) {
      const c = ch.codePointAt(0);
      if (c >= 0x20 && c <= 0x7E) out.push(c);
      else if (c >= 0xA0 && c <= 0xFF) out.push(c);
      else if (WINANSI_EXTRA[c] != null) out.push(WINANSI_EXTRA[c]);
      else out.push(0x3F);
    }
    return out;
  }
  function pdfStr(s) {
    let o = "(";
    for (const b of toWinAnsi(s)) {
      if (b === 0x28 || b === 0x29 || b === 0x5C) o += "\\" + String.fromCharCode(b);
      else if (b < 0x20 || b > 0x7E) o += "\\" + b.toString(8).padStart(3, "0");
      else o += String.fromCharCode(b);
    }
    return o + ")";
  }
  function widthOf(s, size, bold) {
    const tbl = bold ? W_BLD : W_REG;
    let w = 0;
    for (const b of toWinAnsi(s)) w += tbl[b] || 500;
    return w * size / 1000;
  }
  function wrapText(s, size, bold, maxW) {
    const text = String(s ?? "").trim();
    if (!text) return [""];
    const words = text.split(/\s+/);
    const lines = [];
    let cur = "";
    const flush = () => { if (cur) { lines.push(cur); cur = ""; } };
    for (const word of words) {
      const trial = cur ? cur + " " + word : word;
      if (widthOf(trial, size, bold) <= maxW) { cur = trial; continue; }
      flush();
      if (widthOf(word, size, bold) <= maxW) { cur = word; continue; }
      let buf = "";
      for (const ch of word) {
        if (widthOf(buf + ch, size, bold) <= maxW) buf += ch;
        else { if (buf) lines.push(buf); buf = ch; }
      }
      cur = buf;
    }
    flush();
    return lines.length ? lines : [""];
  }

  function padNota(id) { return String(Math.trunc(Number(id) || 0)).padStart(6, "0"); }
  function filename(id) { return "Nota-" + padNota(id) + ".pdf"; }
  function rnum(v) {
    const n = Math.round((Number(v) || 0) * 100) / 100;
    const neg = n < 0, abs = Math.abs(n);
    const [i, d] = abs.toFixed(2).split(".");
    return (neg ? "-" : "") + i.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + d;
  }
  function brl(v) { return "R$ " + rnum(v); }
  function formatDateTime(iso) {
    if (iso == null || iso === "") return "";
    const d = new Date(iso);
    if (Number.isNaN(+d)) return "";
    const date = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
    const time = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
    return date + " " + time;
  }
  function formatDate(v) {
    if (v == null || v === "") return "";
    const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[3] + "/" + m[2] + "/" + m[1];
    return formatDateTime(v).slice(0, 10);
  }
  function statusLabel(s) {
    const v = String(s || "").toLowerCase();
    if (v === "cancelada") return "Cancelada";
    if (v === "ativa") return "Ativa";
    return s ? String(s) : "";
  }
  function payLabel(metodo, labels) {
    const map = labels || PAY_DEFAULT;
    return map[metodo] || metodo || "";
  }
  function productLabel(it) {
    const parts = [it.marca, it.produto].filter(Boolean);
    let name = parts.join(" — ");
    if (it.tamanho) name += " (" + it.tamanho + ")";
    return name;
  }
  function money(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function pickItem(r) {
    const qtd = Number(r && r.qtd) || 0;
    const preco = money(r && r.preco_vendido);
    const total = r && r.total != null && r.total !== "" ? money(r.total) : money(qtd * preco);
    return {
      sku: String((r && r.sku) || ""),
      marca: String((r && r.marca) || ""),
      produto: String((r && r.produto) || ""),
      tamanho: (r && r.tamanho) ? String(r.tamanho) : "",
      qtd, preco_vendido: preco, total
    };
  }
  function vendedor(h) {
    const nome = String((h && (h.nome || h.seller_nome)) || "").trim();
    const handle = String((h && (h.handle || h.seller_handle)) || "").trim();
    if (nome && handle) return nome + " (" + handle + ")";
    return nome || handle || "";
  }
  function atendidoPor(h) {
    const raw = h && h.atendido_por;
    if (raw == null || raw === "") return "";
    const AT = root.BAGDA_ATENDIDO;
    return (AT && AT.label) ? (AT.label(raw) || String(raw)) : String(raw);
  }
  function clienteNome(h) {
    return String((h && (h.cliente || h.cliente_nome)) || "").trim();
  }

  /* Monta o modelo da nota. Chaves de custo/margem são descartadas de propósito. */
  function buildModel(nid, h0, items, pays, opts) {
    const h = h0 || {};
    const labels = (opts && opts.payLabels) || PAY_DEFAULT;
    const linhas = (items || []).map(pickItem);
    const subtotal = money(linhas.reduce((a, r) => a + r.total, 0));
    const qtdTotal = linhas.reduce((a, r) => a + r.qtd, 0);
    const frete = money(h.frete);
    const caxinha = money(h.caxinha_natal);
    const desconto = money(h.desconto);
    /* TOTAL follows the on-screen recibo: sum of line totals + frete + caxinha.
       Do not use h.total — baixarDeApi used to spread the first v_nota_itens
       row as the header, and that row's `total` is the first line (e.g. nota
       1187: Subtotal 17.850,00 but TOTAL 1.260,00 = 6 × Elite 210).
       notasInfo also does not send notas.total, so the line amount won. */
    const total = money(subtotal + frete + caxinha - desconto);
    const pagamentos = (pays || []).map(g => ({
      metodo: String(g.metodo || ""),
      label: payLabel(g.metodo, labels),
      valor: money(g.valor)
    }));
    const temPrazo = pagamentos.some(g => g.metodo === "prazo");
    const model = {
      id: Number(nid) || 0,
      numero: padNota(nid),
      filename: filename(nid),
      loja: "BAGDA STORES",
      site: "bgdstores.com",
      titulo: "Pedido de venda",
      created_at: h.created_at || null,
      dataHora: formatDateTime(h.created_at) || formatDate(h.data),
      status: statusLabel(h.status),
      statusRaw: h.status || "",
      cliente: clienteNome(h),
      vendedor: vendedor(h),
      atendido_por: atendidoPor(h),
      itens: linhas,
      qtdTotal,
      subtotal,
      frete,
      caxinha,
      desconto,
      total,
      pagamentos,
      vencimento: temPrazo ? formatDate(h.vencimento) : "",
      prazo_dias: temPrazo && h.prazo_dias != null && h.prazo_dias !== "" ? Number(h.prazo_dias) : null,
      local_pagamento: String(h.local_pagamento || "").trim(),
      cancelada: String(h.status || "") === "cancelada"
    };
    /* Garantia: nenhuma chave de custo/margem entra no modelo. */
    const walk = (o, acc) => {
      if (!o || typeof o !== "object") return acc;
      if (Array.isArray(o)) { o.forEach(x => walk(x, acc)); return acc; }
      Object.keys(o).forEach(k => { acc.push(k); walk(o[k], acc); });
      return acc;
    };
    if (walk(model, []).some(k => COST_RE.test(k))) throw new Error("PDF recusou campo de custo/margem");
    return model;
  }

  function extras(model) {
    const rows = [];
    if (model.frete > 0) rows.push(["Frete", brl(model.frete)]);
    if (model.caxinha > 0) rows.push(["Caixinha de Natal", brl(model.caxinha)]);
    if (model.desconto > 0) rows.push(["Desconto", "− " + brl(model.desconto)]);
    return rows;
  }
  function pagamentoLinhas(model) {
    const lines = [];
    if (!model.pagamentos.length) lines.push("—");
    else model.pagamentos.forEach(g => {
      lines.push(g.label + (model.pagamentos.length > 1 || g.metodo === "prazo" ? " — " + brl(g.valor) : g.valor ? " — " + brl(g.valor) : ""));
    });
    if (model.vencimento) {
      let v = "Vencimento: " + model.vencimento;
      if (model.prazo_dias) v += " (prazo de " + model.prazo_dias + " dias)";
      lines.push(v + ".");
    }
    if (model.local_pagamento) lines.push("Local do pagamento: " + model.local_pagamento);
    return lines;
  }
  function textDump(model) {
    const bits = [
      model.loja, model.site, model.titulo, "NOTA", model.numero, model.dataHora,
      model.status ? "Status: " + model.status : "",
      "CLIENTE", model.cliente, "VENDEDOR", model.vendedor,
      "ATENDIDO POR", model.atendido_por, "PAGAMENTO",
      model.pagamentos.map(g => g.label).join(" + "),
      "SKU", "Produto", "Qtd", "Preço un.", "Subtotal"
    ];
    model.itens.forEach(it => bits.push(it.sku, productLabel(it), String(it.qtd), brl(it.preco_vendido), brl(it.total)));
    bits.push("Itens: " + model.itens.length, "Quantidade: " + model.qtdTotal, "Subtotal", brl(model.subtotal));
    extras(model).forEach(r => bits.push(r[0], r[1]));
    bits.push("TOTAL", brl(model.total), "Forma de pagamento");
    bits.push.apply(bits, pagamentoLinhas(model));
    if (model.cancelada) bits.push("NOTA CANCELADA");
    bits.push("Confira suas mercadorias. Obrigado pela preferência!");
    return bits.filter(Boolean).join("\n");
  }

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const C_INK = rgb("#111111"), C_DIM = rgb("#555555"), C_LINE = rgb("#222222");
  const C_GOLD = rgb("#C9A227"), C_TH = rgb("#F3EFE4"), C_ALT = rgb("#FAFAF7"), C_RULE = rgb("#CCCCCC");

  function pdfBytes(model) {
    const col = [24 * MM, 90 * MM, 14 * MM, 27 * MM, 27 * MM];
    const tableW = col.reduce((a, b) => a + b, 0);
    const contentW = PAGE_W - ML - MR;
    const pages = [];
    const items = model.itens;
    const itemLines = items.map(it => {
      const name = wrapText(productLabel(it), 7.6, false, col[1] - 6);
      return { it, name, h: Math.max(16, 6 + name.length * 9.5) };
    });

    /* Mede o bloco superior (cabeçalho + meta) e o rodapé da tabela. */
    const headerH = 78;
    const footerBlockH = 110 + extras(model).length * 14;
    let page = 0;
    let used = headerH;
    let start = 0;
    const ranges = [];
    const bottomLimit = PAGE_H - MB - 18;
    const topAfterHeader = MT + headerH;
    for (let i = 0; i < itemLines.length; i++) {
      const rowH = itemLines[i].h;
      const yEnd = MT + used + rowH;
      const last = i === itemLines.length - 1;
      const need = last ? footerBlockH : 0;
      if (i > start && yEnd + need > bottomLimit) {
        ranges.push([start, i]);
        start = i;
        used = headerH + 18; /* thead */
      }
      used += rowH;
    }
    ranges.push([start, itemLines.length]);
    if (!itemLines.length) ranges.splice(0, ranges.length, [0, 0]);

    function opsForPage(pi, a, b) {
      const ops = [];
      const texts = [];
      const cmd = s => ops.push(s);
      const colr = (c) => `${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)} rg`;
      const stro = (c) => `${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)} RG`;
      function rect(x, yTop, w, h, fill, stroke, lw) {
        const y = PAGE_H - yTop - h;
        if (fill) cmd(colr(fill));
        if (stroke) { cmd(stro(stroke)); cmd((lw || 0.6) + " w"); }
        cmd(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${fill && stroke ? "B" : fill ? "f" : "S"}`);
      }
      function line(x1, y1, x2, y2, c, lw) {
        cmd(stro(c)); cmd((lw || 0.5) + " w");
        cmd(`${x1.toFixed(2)} ${(PAGE_H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(PAGE_H - y2).toFixed(2)} l S`);
      }
      function text(str, x, yTop, size, bold, color, align, maxW) {
        const s = String(str ?? "");
        let tx = x;
        const w = widthOf(s, size, bold);
        if (align === "right") tx = x - w;
        else if (align === "center") tx = x - w / 2;
        if (maxW && w > maxW && align !== "right") {
          /* caller should wrap; still clip visually by not overflowing much */
        }
        const y = PAGE_H - yTop - size * 0.8;
        cmd("BT");
        cmd(colr(color || C_INK));
        cmd(`/${bold ? "F2" : "F1"} ${size} Tf`);
        cmd(`1 0 0 1 ${tx.toFixed(2)} ${y.toFixed(2)} Tm`);
        cmd(`${pdfStr(s)} Tj`);
        cmd("ET");
        texts.push(s);
      }

      let y = MT;
      text("BAGDA STORES", ML, y, 18, true, C_INK);
      text("NOTA", PAGE_W - MR, y + 2, 8, false, C_DIM, "right");
      y += 16;
      text("bgdstores.com  ·  Pedido de venda", ML, y, 8.5, false, C_DIM);
      text(model.numero, PAGE_W - MR, y - 2, 11, true, C_INK, "right");
      y += 14;
      if (model.dataHora) text(model.dataHora, PAGE_W - MR, y, 8, false, C_DIM, "right");
      y += 11;
      if (model.status) text("Status: " + model.status, PAGE_W - MR, y, 8, false, model.cancelada ? rgb("#9A3412") : C_DIM, "right");
      y += 8;
      line(ML, y, PAGE_W - MR, y, C_GOLD, 2.2);
      y += 1.2;
      line(ML, y, PAGE_W - MR, y, C_LINE, 0.5);
      y += 12;

      const metaW = [58 * MM, 40 * MM, 36 * MM, 48 * MM];
      const meta = [
        ["CLIENTE", model.cliente || "—"],
        ["VENDEDOR", model.vendedor || "—"],
        ["ATENDIDO POR", model.atendido_por || "—"],
        ["PAGAMENTO", model.pagamentos.length ? model.pagamentos.map(g => g.label).join(" + ") : "—"]
      ];
      let mx = ML;
      meta.forEach((m, i) => {
        text(m[0], mx, y, 7.5, false, C_DIM);
        const nameLines = wrapText(m[1], 9, true, metaW[i] - 6);
        nameLines.forEach((ln, j) => text(ln, mx, y + 11 + j * 11, 9, true, C_INK));
        mx += metaW[i];
      });
      y += 24;
      if (model.vencimento) {
        let venc = "Vencimento: " + model.vencimento;
        if (model.prazo_dias) venc += " · " + model.prazo_dias + " dias";
        text(venc, ML + metaW[0] + metaW[1] + metaW[2], y, 7.5, false, C_DIM);
      }
      if (model.cancelada) text("NOTA CANCELADA", ML, y, 9, true, rgb("#9A3412"));
      y += 14;

      /* table header */
      const theadH = 16;
      rect(ML, y, tableW, theadH, C_TH, C_LINE, 0.7);
      const heads = [["SKU", "left"], ["Produto", "left"], ["Qtd", "center"], ["Preço un.", "right"], ["Subtotal", "right"]];
      let hx = ML;
      heads.forEach((hd, i) => {
        const pad = 3;
        if (hd[1] === "right") text(hd[0], hx + col[i] - pad, y + 4, 7.5, true, C_INK, "right");
        else if (hd[1] === "center") text(hd[0], hx + col[i] / 2, y + 4, 7.5, true, C_INK, "center");
        else text(hd[0], hx + pad, y + 4, 7.5, true, C_INK);
        hx += col[i];
      });
      y += theadH;

      for (let i = a; i < b; i++) {
        const row = itemLines[i], h = row.h, it = row.it;
        if ((i - a) % 2 === 1) rect(ML, y, tableW, h, C_ALT, null);
        line(ML, y + h, ML + tableW, y + h, rgb("#DDDDDD"), 0.25);
        const mid = y + (h - 7.6) / 2;
        let x = ML;
        text(it.sku, x + 3, mid, 7.2, false, C_DIM);
        x += col[0];
        row.name.forEach((ln, j) => text(ln, x + 3, y + 3.5 + j * 9.5, 7.6, false, C_INK));
        x += col[1];
        text(String(it.qtd), x + col[2] / 2, mid, 7.6, false, C_INK, "center");
        x += col[2];
        text(brl(it.preco_vendido), x + col[3] - 3, mid, 7.6, false, C_INK, "right");
        x += col[3];
        text(brl(it.total), x + col[4] - 3, mid, 7.6, true, C_INK, "right");
        y += h;
      }
      line(ML, y, ML + tableW, y, C_LINE, 0.6);
      y += 8;

      const last = pi === ranges.length - 1;
      if (last) {
        text("Itens: " + items.length + "  ·  Quantidade: " + model.qtdTotal, ML, y, 7.5, false, C_DIM);
        text("Subtotal", PAGE_W - MR - 40 * MM, y, 8.5, false, C_INK, "right");
        text(brl(model.subtotal), PAGE_W - MR, y, 8.5, false, C_INK, "right");
        y += 14;
        extras(model).forEach(r => {
          text(r[0], PAGE_W - MR - 40 * MM, y, 8.5, false, C_INK, "right");
          text(r[1], PAGE_W - MR, y, 8.5, false, C_INK, "right");
          y += 13;
        });
        const totH = 16;
        rect(PAGE_W - MR - 82 * MM, y - 4, 82 * MM, totH, C_TH, null);
        line(PAGE_W - MR - 82 * MM, y - 4, PAGE_W - MR, y - 4, C_LINE, 1.1);
        text("TOTAL", PAGE_W - MR - 40 * MM, y, 10.5, true, C_INK, "right");
        text(brl(model.total), PAGE_W - MR, y, 10.5, true, C_INK, "right");
        y += 22;
        line(ML, y, PAGE_W - MR, y, C_RULE, 0.4);
        y += 10;
        text("Forma de pagamento", ML, y, 8.5, true, C_INK);
        y += 13;
        pagamentoLinhas(model).forEach(ln => { text(ln, ML, y, 8.5, false, C_INK); y += 12; });
        y += 10;
        text("Confira suas mercadorias. Obrigado pela preferência!", PAGE_W / 2, y, 7.5, false, C_DIM, "center");
      }

      /* footer */
      text("BAGDA STORES  ·  Nota " + model.numero, ML, PAGE_H - 12, 7, false, C_DIM);
      text("Página " + (pi + 1) + " de " + ranges.length, PAGE_W - MR, PAGE_H - 12, 7, false, C_DIM, "right");
      return { ops, texts };
    }

    const built = ranges.map((rg, i) => opsForPage(i, rg[0], rg[1]));

    /* Assemble PDF */
    const objs = [];
    const add = (s) => { objs.push(s); return objs.length; };
    add("<< /Type /Catalog /Pages 2 0 R >>");
    const pageIds = [];
    const contentIds = [];
    /* placeholders: we'll fill pages after we know ids.
       Layout: 1 catalog, 2 pages, 3 F1, 4 F2, then (content, page) pairs. */
    add("<< /Type /Pages /Kids [] /Count 0 >>"); /* patched later */
    add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    built.forEach((p) => {
      const stream = p.ops.join("\n");
      const cid = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      contentIds.push(cid);
      const pid = add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cid} 0 R >>`);
      pageIds.push(pid);
    });
    objs[1] = `<< /Type /Pages /Kids [${pageIds.map(id => id + " 0 R").join(" ")}] /Count ${pageIds.length} >>`;

    const enc = (s) => {
      const a = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xFF;
      return a;
    };
    const parts = [enc("%PDF-1.4\n")];
    const offsets = [0];
    let pos = parts[0].length;
    for (let i = 0; i < objs.length; i++) {
      offsets.push(pos);
      const chunk = enc(`${i + 1} 0 obj\n${objs[i]}\nendobj\n`);
      parts.push(chunk);
      pos += chunk.length;
    }
    const xrefPos = pos;
    let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    const tail = `${xref}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
    parts.push(enc(tail));
    let total = 0;
    parts.forEach(p => { total += p.length; });
    const bytes = new Uint8Array(total);
    let o = 0;
    parts.forEach(p => { bytes.set(p, o); o += p.length; });
    return bytes;
  }

  function download(model) {
    const bytes = pdfBytes(model);
    if (typeof document === "undefined") return bytes;
    const blob = new Blob([bytes], { type: "application/pdf" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = model.filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return bytes;
  }

  async function baixarDeApi(nid, api, opts) {
    if (!api || typeof api.nota !== "function") throw new Error("API da nota indisponível");
    const [R0, PGN] = await Promise.all([api.nota(nid), api.notaPag ? api.notaPag(nid) : []]);
    let HD = [];
    if ((!R0 || !R0.length) && api.notaHead) HD = await api.notaHead(nid).catch(() => []);
    if ((!R0 || !R0.length) && (!HD || !HD.length)) throw new Error("Nota não encontrada");
    let info = {};
    if (api.notasInfo) {
      const L = await api.notasInfo([nid]).catch(() => []);
      info = (L && L[0]) || {};
    }
    const row0 = (R0 && R0[0]) || (HD && HD[0]) || {};
    /* Drop line-level `total` so it cannot be mistaken for notas.total. */
    const { total: _ignoredLineTotal, ...headRow } = row0;
    const h = { ...headRow, ...info };
    const model = buildModel(nid, h, R0 || [], PGN || [], opts);
    download(model);
    return model;
  }

  const api = {
    padNota, filename, brl, rnum, formatDateTime, formatDate,
    statusLabel, payLabel, productLabel, buildModel, textDump,
    extras, pagamentoLinhas, pdfBytes, download, baixarDeApi, PAY_DEFAULT
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BAGDA_NOTA_PDF = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

/* Editar nota + helpers for Devolver. No cost fields. */
(function (g) {
  const BLOQUEADAS = [124, 247, 504, 509];
  const money = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const origemOf = (v) => {
    const o = String(v || "").toLowerCase();
    return o === "especial" || o === "brascol" ? o : "principal";
  };
  const isBlocked = (id) => BLOQUEADAS.includes(Number(id));
  const isDivida = (h) => String((h && h.obs_pagamento) || "").startsWith("DÍVIDA ANTERIOR");
  const canEdit = (me, h) => !!(me && me.role === "admin" && h && h.status !== "cancelada" && !isDivida(h) && !isBlocked(h.nota_id || h.id));
  const canDevolver = (me, h, linhas) => canEdit(me, h) && Array.isArray(linhas) && linhas.some((r) => Number(r.qtd) > 0);
  const itemsPayload = (rows) => (rows || []).map((r) => {
    const qtd = +r.qtd, preco = money(r.preco_vendido);
    const sku = String(r.sku || "").trim();
    const out = { sku, qtd, preco_vendido: preco, estoque_origem: origemOf(r.estoque_origem || r.origem) };
    if (r.sale_id != null && r.sale_id !== "") out.sale_id = +r.sale_id;
    return out;
  });
  const validarItems = (rows) => {
    if (!rows || !rows.length) return "Informe ao menos um item. Para devolver a nota inteira, use Devolver.";
    for (const r of itemsPayload(rows)) {
      if (!r.sku) return "SKU inválido";
      if (!Number.isInteger(r.qtd) || r.qtd <= 0) return "Informe a quantidade de " + r.sku;
      if (!(r.preco_vendido >= 0) || Number.isNaN(r.preco_vendido)) return "Informe o preço unitário de " + r.sku;
    }
    return null;
  };
  const merchTotal = (rows) => money((rows || []).reduce((a, r) => a + (+r.qtd || 0) * (+r.preco_vendido || 0), 0));
  const notaTotal = (rows, frete, caxinha) => money(merchTotal(rows) + (Number(frete) || 0) + (Number(caxinha) || 0));
  const prazoPrevisto = (total, pags, lancada) => {
    const P = Array.isArray(pags) ? pags : [];
    const outros = money(P.filter((g) => g.metodo !== "prazo").reduce((a, g) => a + Number(g.valor || 0), 0));
    const temPrazo = P.some((g) => g.metodo === "prazo");
    if (!lancada) {
      if (temPrazo || outros <= 0) return money(Math.max(0, total - (temPrazo ? outros : 0)));
      return 0;
    }
    return money(Math.max(0, total - outros));
  };
  const alertaTexto = (r) => (r && r.alerta) || "";
  const rpcPendente = (err, nome) => {
    const m = String((err && err.message) || err || "");
    return /PGRST202|42883|schema cache/i.test(m) || m.toLowerCase().includes(String(nome || "").toLowerCase());
  };
  const msgMigracao = (fn, arquivo) =>
    `${fn} ainda depende da atualização do banco (${arquivo}). Nada foi alterado.`;

  g.BAGDA_EDITAR_NOTA = {
    BLOQUEADAS, origemOf, isBlocked, isDivida, canEdit, canDevolver,
    itemsPayload, validarItems, merchTotal, notaTotal, prazoPrevisto,
    alertaTexto, rpcPendente, msgMigracao, money
  };
})(typeof globalThis !== "undefined" ? globalThis : window);

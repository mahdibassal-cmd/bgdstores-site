/* Caixa PRIME (caixas.id 13) só recebe pagamento em PIX.
   Nota, recebimento, crédito com caixa e lançamento de nota: PRIME trava a forma em PIX.
   Transferência, saída, estorno e lançamento manual sem forma não passam por aqui. */
(() => {
  "use strict";
  const CAIXA_ID = 13;
  const MSG = "Caixa PRIME só aceita PIX";
  const FORMAS = [["dinheiro", "Dinheiro"], ["pix", "PIX"], ["cartao", "Cartão"], ["transferencia", "Transferência"]];
  const isPrime = id => Number(id) === CAIXA_ID;
  const isPrimeNome = nome => String(nome || "").trim().toUpperCase() === "PRIME";
  const formasHtml = (caixaId, selected) => {
    const prime = isPrime(caixaId);
    const sel = prime ? "pix" : (selected || "");
    return FORMAS.map(([v, l]) => `<option value="${v}"${sel === v ? " selected" : ""}${prime && v !== "pix" ? " disabled" : ""}>${l}</option>`).join("");
  };
  // Recebimento / crédito: PRIME vazio vira PIX; dinheiro, cartão ou transferência não seguem.
  // Outro caixa sem método continua podendo cair em dinheiro, como antes.
  const formaAoEnviar = (caixaId, metodoFixo, escolhida) => {
    const livre = String(escolhida || "").trim();
    if (isPrime(caixaId)) {
      if (livre && livre !== "pix") return { ok: false, forma: livre, erro: MSG };
      return { ok: true, forma: "pix" };
    }
    const forma = String(metodoFixo || "").trim() || livre || "dinheiro";
    return { ok: true, forma };
  };
  // Lançar nota: a forma já está na nota. PRIME só se cada parte for PIX. Não reescreve dinheiro em PIX.
  const podeLancar = (caixaId, metodo) => {
    if (!isPrime(caixaId)) return true;
    const ms = (Array.isArray(metodo) ? metodo : [metodo]).filter(m => m && m !== "prazo" && m !== "credito");
    return ms.length > 0 && ms.every(m => m === "pix");
  };
  // Espelho do gatilho: venda/entrada no 13 exigem forma pix, exceto entrada sem forma
  // (transferência, ZUZU, sistema antigo, acerto manual). Saída e estorno passam.
  // Update que não mexe em caixa, tipo nem forma não recusa linha antiga.
  const movimentoPermitido = (row, old) => {
    if (!row) return false;
    if (old && Number(old.caixa_id) === Number(row.caixa_id) && old.tipo === row.tipo && (old.forma ?? null) === (row.forma ?? null)) return true;
    if (!isPrime(row.caixa_id)) return true;
    if (row.tipo !== "venda" && row.tipo !== "entrada") return true;
    const forma = row.forma == null ? "" : String(row.forma).trim();
    if (row.tipo === "entrada" && forma === "") return true;
    return forma === "pix";
  };
  globalThis.BAGDA_PRIME_PIX = { CAIXA_ID, MSG, FORMAS, isPrime, isPrimeNome, formasHtml, formaAoEnviar, podeLancar, movimentoPermitido };
})();

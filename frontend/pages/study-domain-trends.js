import { e, plural } from "../ui.js";

const date = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const signed = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
const modeLabels = { study: "Prática", exam: "Exame" };
const sourceMessages = {
  loading: "Aguardando a confirmação do histórico de simulados.",
  unavailable: "Histórico confirmado indisponível para comparar períodos.",
  "no-results": "Sem resultados confirmados nos dois períodos com estes filtros.",
  partial: "O histórico está incompleto. São exibidos somente os resultados confirmados que puderam ser associados.",
};

function dates({ from, until }) {
  return date.format(from) + " a " + date.format(until - 1);
}

function periodScore(label, { attempts, total, correct, percent, exposure }) {
  return `<div><dt>${label}</dt><dd>${total ? `
    <strong>${e(number.format(percent))}% de aproveitamento</strong>
    <span>${e(plural(attempts, "tentativa", "tentativas"))} · ${e(plural(total, "questão avaliável", "questões avaliáveis"))} · ${e(plural(correct, "acerto", "acertos"))}</span>
    <span>Exposição anterior neste histórico · confirmada: ${exposure.confirmed} · não identificada: ${exposure.notIdentified} · incerta: ${exposure.uncertain}</span>
  ` : "Sem questão avaliável confirmada."}</dd></div>`;
}

function difference({ state, difference }, minEvaluated) {
  if (state === "compared") {
    const points = Math.abs(difference) > 0 && Math.abs(difference) < 0.05
      ? (difference < 0 ? "queda inferior a 0,1 ponto percentual" : "aumento inferior a 0,1 ponto percentual")
      : signed.format(difference) + " pontos percentuais";
    return "Diferença observada: " + points + ".";
  }
  if (state === "partial") return "Histórico incompleto para comparar.";
  if (state === "no-results") return "Sem resultados confirmados neste modo.";
  if (state === "one-period") return "Sem amostra avaliável em um dos períodos.";
  return `Evidência insuficiente. A comparação exige ${minEvaluated} questões avaliáveis em cada período.`;
}

export function studyDomainTrends(trends) {
  if (!trends) return "";
  const { status, periods, domains, minEvaluated } = trends;
  const visibleDomains = domains.filter(({ modes }) => modes.some(({ current, previous }) => current.total || previous.total));
  const note = sourceMessages[status];
  return `<section class="study-journey-domain-evidence" aria-labelledby="study-domain-trends-title" data-study-domain-trends="${status}">
    <h4 id="study-domain-trends-title">Evolução por domínio</h4>
    ${note ? `<p${status === "loading" ? ' role="status"' : ""}>${e(note)}</p>` : ""}
    ${periods ? `<p>Período atual · ${e(dates(periods.current))}. Período anterior · ${e(dates(periods.previous))}.</p>` : ""}
    ${visibleDomains.length ? `<ul class="study-journey-domain-grid">${visibleDomains.map(({ id, title, modes }) => `
      <li data-study-domain="${e(id)}"><h5>${e(title)}</h5>
        ${modes.map((row) => `<section data-study-domain-mode="${row.mode}" aria-labelledby="study-trends-${e(id)}-${row.mode}">
          <h6 id="study-trends-${e(id)}-${row.mode}">${modeLabels[row.mode]}</h6>
          ${row.current.total || row.previous.total ? `<dl>${periodScore("Período atual", row.current)}${periodScore("Período anterior", row.previous)}</dl>` : ""}
          <p>${e(difference(row, minEvaluated))}</p>
        </section>`).join("")}
      </li>`).join("")}</ul>
      <p>A exposição considera questões dos simulados tradicionais no histórico confirmado deste portal. Uma atribuição sem resposta confirmada ou uma leitura incompleta pode deixar a exposição incerta.</p>` : ""}
  </section>`;
}

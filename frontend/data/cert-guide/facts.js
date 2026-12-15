// Guia da certificação CLF-C02 (#168): fatos canônicos da prova. Os módulos #169, #170 e #171 não repetem estes
// números: citam o fato pelo id ({fact:duration}) e o integrador o resolve com resolveFacts (contract.js).
// Prazos e políticas depois da prova (espera para refazer, resultado, cancelamento) ficam no módulo do #171.
// Os domínios e pesos vêm da Biblioteca (fundamentals/domains.js), já conferidos no guia do exame; não há segunda cópia.
import { fundamentalDomains } from "../aws-library/clf-c02/fundamentals/domains.js";

const fact = (id, value, text, source, extra = {}) => Object.freeze({ id, value, text, source, ...extra });

export const guideFacts = Object.freeze([
  fact("level", "Foundational", "Nível Foundational", "certification-page"),
  fact("duration", 90, "90 minutos", "certification-page"),
  fact("questions", 65, "65 questões", "certification-page"),
  fact("scored", 50, "50 questões pontuadas", "exam-guide"),
  fact("unscored", 15, "15 questões não pontuadas, que não são identificadas e não afetam a nota", "exam-guide"),
  fact("question-types", ["multiple-choice", "multiple-response"],
    "Múltipla escolha (1 resposta correta entre 4) e múltipla resposta (2 ou mais corretas entre 5 ou mais)", "exam-guide"),
  fact("scale", [100, 1000], "escala de 100 a 1.000", "exam-guide"),
  fact("passing", 700, "nota mínima 700", "exam-guide"),
  fact("compensatory", true, "Pontuação compensatória: não é preciso atingir a nota mínima em cada domínio", "exam-guide"),
  fact("unanswered", "incorrect", "Questão sem resposta conta como errada; não há penalidade por chutar", "exam-guide"),
  fact("price", { amount: 100, currency: "USD" }, "USD 100", "certification-page",
    { note: "Preço de referência. Impostos e câmbio aparecem no checkout." }),
  fact("delivery", ["test-center", "online"], "Centro de testes Pearson VUE ou prova online supervisionada", "certification-page"),
  fact("language-pt-br", true, "Disponível em português (Brasil)", "certification-page"),
  fact("validity-years", 3, "Válida por 3 anos", "certification-page"),
  fact("experience", "up-to-6-months", "Até 6 meses de exposição à AWS Cloud, sem exigência", "certification-page"),
]);

// Seis indicadores compactos da página inicial do guia (#168), nesta ordem.
export const guideIndicators = Object.freeze(["level", "duration", "questions", "price", "passing", "validity-years"]);

export const guideDomains = Object.freeze(fundamentalDomains.map(({ id, title, weight }) =>
  Object.freeze({ id, title, weight, source: "exam-guide" })));

export const guideFactById = (id) => guideFacts.find((item) => item.id === id);

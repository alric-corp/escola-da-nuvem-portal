// Camadas de leitura: itens de aprofundamento (por índice) ficam num bloco "Aprofundar" depois da camada essencial.
// O texto editorial não muda e continua na página. Achado LIB-01 e cotejo editorial da OP 3 (Lambda e modelos de compra).
// Critérios que decidem uma questão permanecem na camada essencial.
export const readingLayers = {
  "s:lambda": { pitfalls: { advanced: [0], label: "limites de duração por modalidade" } },
  "f:modelos-de-compra": { explanation: { advanced: [1, 2], label: "regras das Reserved Instances e dos Savings Plans" } },
};

// Camadas de leitura: itens de aprofundamento (por índice) ficam num bloco "Aprofundar" depois da camada essencial.
// O texto editorial não muda e continua na página. Achado LIB-01 e cotejo editorial da OP 3 (Lambda e modelos de compra).
// Critérios que decidem uma questão permanecem na camada essencial.
// Um exemplo da ficha que repete o cenário do diagrama vira a versão em texto do diagrama, sob demanda (achado A-02).
// Um segundo exemplo, com outro cenário, continua visível. A EC2 é o caso inequívoco; os demais candidatos aguardam
// a revisão editorial da OP 3 (docs/biblioteca-aws-visual-v4.md).
export const readingLayers = {
  "s:ec2": { example: { label: "exemplo da ficha em texto, com o mesmo cenário do diagrama" } },
  "s:lambda": { pitfalls: { advanced: [0], label: "limites de duração por modalidade" } },
  "f:modelos-de-compra": { explanation: { advanced: [1, 2], label: "regras das Reserved Instances e dos Savings Plans" } },
};

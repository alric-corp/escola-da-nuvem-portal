// Camadas de leitura: itens de aprofundamento (por índice) ficam num bloco "Aprofundar" depois da camada essencial.
// O texto editorial não muda e continua na página. Achado LIB-01 e cotejo editorial da OP 3 (Lambda e modelos de compra).
// Critérios que decidem uma questão permanecem na camada essencial.
// Um exemplo da ficha que repete o cenário do diagrama vira a versão em texto do diagrama, sob demanda (achado A-02).
// Um segundo exemplo, com outro cenário, continua visível. A EC2 é o caso inequívoco; os demais candidatos aguardam
// a revisão editorial da OP 3 (docs/biblioteca-aws-visual-v4.md).
export const readingLayers = {
  "s:ec2": { example: { label: "exemplo da ficha em texto, com o mesmo cenário do diagrama" } },
  "s:lambda": { pitfalls: { advanced: [0], label: "limites de duração por modalidade" } },
  // LIB-01 (OP 3): a diferença entre Compute Savings Plans e EC2 Instance Savings Plans decide questões existentes
  // (Difícil 6, questão 52; Muito difícil 2, questão 48) e fica na camada essencial. As regras das RI seguem em Aprofundar.
  "f:modelos-de-compra": { explanation: { advanced: [1], label: "regras das Reserved Instances" } },
};

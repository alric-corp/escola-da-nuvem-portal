# Aprendizagem integrada do CLF-C02

**Simulados AWS → CLF-C02** conecta cada questão à leitura pertinente na Biblioteca. **Reforce seu conhecimento** aparece após confirmar a resposta na prática ou ao abrir uma questão na revisão final. A seção apresenta até três conteúdos. Os links abrem em outra aba com um endereço da Biblioteca que contém somente a rota do conteúdo e, em ambiente de demonstração, a marca de demonstração.

Na Biblioteca, **Pratique este conhecimento** lista os simulados disponíveis e a quantidade de questões relacionadas. Cada link abre a página do simulado. A escolha de iniciar ou continuar permanece com o aluno.

## Cobertura

| Dificuldade | Simulados | Identidades de questão |
| --- | ---: | ---: |
| Fácil | 6 | 390 |
| Intermediário | 2 | 130 |
| Difícil | 6 | 390 |
| Muito difícil | 6 | 390 |
| **Total** | **20** | **1.300** |

A unidade de cobertura é **versão do banco + identificador da questão**. Os 1.300 registros correspondem a 1.298 textos distintos de enunciado ao normalizar caixa, espaços e Unicode. Enunciados repetidos preservam as questões, alternativas e versões originais.

Os vínculos apontam para serviços, fundamentos e comparações existentes. A relevância principal indica o conteúdo pedido pelo cenário e pelo gabarito. A relevância complementar contextualiza uma diferença técnica ou um uso associado. Nem toda questão necessita dos três tipos. A [matriz por questão](matriz-aprendizagem-clf-c02.tsv) registra os vínculos e explica quando algum recurso avaliado é estudado por um fundamento ou comparação, sem ficha dedicada.

## Plano de revisão

- Conte respostas completas incorretas e questões sem resposta completa separadamente. A pontuação e a lista de questões do motor continuam seguindo a regra já aplicada pelos simulados.
- Agrupe os erros por identificador canônico. Um mesmo erro é contado uma vez por conteúdo, mesmo quando a questão exige escolher várias alternativas.
- Comece por conteúdos principais ligados diretamente a dois ou mais erros. Em seguida, use fundamentos e comparações que abrangem vários erros. Depois vêm conteúdos principais de um erro e os complementares restantes.
- Dentro de cada posição, priorize a quantidade de erros principais, depois o total de erros associados, a comparação em caso de empate e o identificador canônico. Se os erros de um conteúdo já estiverem contemplados pelos itens anteriores, omita a repetição.
- A ordem se baseia na tentativa revisada. Versões sem vínculos conservam suas explicações e seu resultado. Uma tentativa sem respostas incorretas recebe um estado específico, com as incompletas informadas à parte quando houver.

## Manutenção

Os quatro módulos em `frontend/data/aws-learning/` contêm as associações editoriais, por versão. Cada registro tem uma lista principal, uma lista complementar e, quando pertinente, uma justificativa. Os prefixos `s:`, `f:` e `c:` identificam serviço, fundamento e comparação. Use os identificadores da Biblioteca e trate uma alteração semântica de questão como uma nova versão do banco.

`scripts/build-learning-index.mjs` verifica cobertura dos bancos ativos, IDs de questão, duplicatas, referências e rotas. O build usa os títulos e resumos canônicos para gerar um índice da release, carregado apenas no feedback, na revisão ou ao abrir uma ficha relacionada. A interface calcula os vínculos inversos e o plano a partir do índice. A matriz é documentação e fica fora da release.

Após editar os vínculos, atualize a matriz e execute a validação.

```sh
node scripts/build-learning-index.mjs --matrix
node --test tests/aws-learning.mjs
```

As [capturas de teste](images/aprendizagem-integrada/) usam dados sintéticos.

Para reproduzir as capturas, gere o build e execute a suíte de navegador com o diretório de evidências.

```sh
npm run build
AWS_LEARNING_EVIDENCE=docs/images/aprendizagem-integrada node --test tests/aws-learning-browser.mjs
```

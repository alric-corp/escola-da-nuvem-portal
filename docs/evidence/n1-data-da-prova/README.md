# N1 · Próxima atividade pela data pretendida da prova (#65)

Evidências da Claude Code OP 1 para a primeira fatia da N1. A admissão está prevista na Batch 06 D7. O escopo é o da [proposta 7771362026](https://github.com/alric-corp/escola-da-nuvem-portal/issues/65#issuecomment-7771362026).

## Como reproduzir

Na raiz do repositório, com o build feito (`python3 scripts/build_frontend.py`):

```sh
N1_EVIDENCE=docs/evidence/n1-data-da-prova node --test --test-name-pattern="N1" tests/journey-next-action-browser.mjs
```

- **Dados:** sintéticos, numa conta local, com a API simulada e sem gravação.
- **Data da prova:** é a meta já existente, «Data pretendida da prova». Cada cenário fixa a data a N dias de hoje.
- **Erro recente:** só no cenário «com erro», na questão 12 do Simulado 1 Fácil, há 30 h.
- **Capturas:** cada uma recorta só a região «O que estudar hoje».

## Estados capturados

| Captura | Cenário | O que se vê |
| --- | --- | --- |
| `n1-14-dias-1440-claro.png` | 10 dias, sem outra prioridade | «Faltam 10 dias…» e a ação principal «Conferir documentos e modalidade», que abre o Guia. A leitura do percurso fica em «Outras atividades». |
| `n1-7-dias-com-erro-1440-claro-aberto.png` | 5 dias, com erro recente | O tema com erro continua como ação principal. «Preparar o dia da prova» é a última de «Outras atividades», sem presumir a prova online. |
| `n1-30-dias-390-claro.png` | 20 dias, 390 px | «Agendar a prova» como ação principal, sem rolagem horizontal. |
| `n1-30-dias-320-200-escuro.png` | 20 dias, 320 px, texto a 200%, Escuro | Linha e ação cabem na largura e não há palavra partida fora de um ponto de hifenização. |
| `n1-45-dias-1440-claro.png` | 45 dias | Só a linha «Faltam 45 dias…». A fila da N5 fica igual. |
| `n1-exame-ativo-1440-claro.png` | 3 dias, com simulado em modo exame | Só «Retomar simulado», sem linha de dias e sem orientação (D-1). |

- **Histórico não confirmado (G-1, opção A):** coberto no teste com o histórico retido no Moto. Nada da N1 aparece até a confirmação; depois, a linha e a orientação aparecem.
- **Data no passado, inválida ou ausente:** a página fica idêntica à da N5, como mostra o teste unitário.

## Regras

- **Recortes:** em dias de calendário local.

  | Dias até a data | Orientação |
  | --- | --- |
  | 31 ou mais | Nenhuma, só a linha de dias |
  | 30 a 15 | «Agendar a prova» |
  | 14 a 8 | «Conferir documentos e modalidade» |
  | 7 a 0 | «Preparar o dia da prova» |

- **Atividades prioritárias:** a orientação nunca passa à frente delas:
  - retomada;
  - Flashcards devidos;
  - tema com erros recentes;
  - confirmação espaçada da O4 e a prática comum que a substitui;
  - trilha individual da #165.
- **Sem prioridade:** a orientação vira a ação principal, à frente só da próxima leitura e do Treino rápido.
- **O que não muda:**
  - `recommendationPlan`, com suas três vagas e a composição da O4;
  - a deduplicação da N5;
  - a linha do desafio do tema.
- **Limites:** nada é gravado, e não há telemetria, painel nem recomendação de prontidão.
- **Ajuda do campo de data em «Minhas metas»:** agora diz que, nos 30 dias antes da data, as sugestões também indicam a preparação da prova no Guia. A quantidade de estudo continua sem mudar sozinha.
- **UX-10:**
  - O teste usa datas relativas a hoje.
  - Com data no passado, a região fica idêntica.
  - A mais de 30 dias, só a linha dos dias restantes é acrescentada, e o resto da região continua idêntico.

## Limites

- O Guia ainda não abre direto numa seção vinda de outra tela. A orientação abre o Guia e o motivo nomeia a seção.
- Fala de leitor de tela fora da prova.

# Experiência de sincronização CLF-C02

O status aparece em Simulados, Biblioteca e Jornada quando a sincronização está ativa na conta. Ele informa se há alterações aguardando confirmação e se é preciso agir.

| Estado | Mensagem e ação |
| --- | --- |
| Sincronizado | O progresso sincronizado desta conta está disponível em outros dispositivos. Uma conta vazia pode chegar a esse estado sem enviar alterações. |
| Sincronizando… | O portal verifica o progresso. Se houver alterações, o painel mostra quantas aguardam confirmação. |
| Alterações pendentes | O painel informa quantas alterações aguardam confirmação. É possível aguardar ou selecionar **Atualizar**. |
| Sem conexão | Alterações pendentes aguardam a volta da conexão. O painel mantém **Atualizar** desativado até a reconexão. |
| Sincronização indisponível | Tente atualizar em instantes. Se o navegador falhar ao guardar alterações, o painel orienta a verificar o armazenamento. Se a sessão perder acesso, orienta a conferir a conta. |
| Conflito que precisa de atenção | Abra **Revisar alterações em conflito** para conferir cada pendência. É possível fechar o painel e decidir mais tarde. |

## Revisar uma pendência

- O painel apresenta o nome do catálogo público e o tipo da alteração. Quando uma referência antiga não puder ser identificada, usa descrições como **Conteúdo da biblioteca**, **Flashcard** ou **Simulado**. A identificação do simulado inclui a dificuldade quando ela consta no catálogo. Para Flashcards, o painel usa a pergunta da edição quando ela está disponível.
- A comparação usa a última confirmação disponível à conta e a alteração registrada neste navegador. Quando faltam informações, o painel indica o que está indisponível. Uma confirmação disponível pode ter sido obtida antes de ficar sem conexão.
- **Usar versão sincronizada** pede confirmação antes de descartar a alteração indicada. **Retirar alteração pendente** tem a mesma confirmação e descreve o descarte quando falta uma versão sincronizada que possa ser usada. As duas ações chamam o comando de descarte existente. Cancelar a confirmação ou fechar a revisão conserva a pendência.
- A lista aberta e o foco se mantêm durante atualizações na mesma página e sessão. Quando a linha confirmada sai da lista, o foco volta ao resumo da revisão ou ao botão **Atualizar**.

## Horários educacionais

- Use o horário local do dispositivo para consultas de leitura e agenda de revisões de Flashcards. A Jornada também usa o calendário do dispositivo para as metas. Em textos que possam ser vistos em dispositivos em fusos diferentes, indique **horário deste dispositivo**. O utilitário `formatStudyDateTime` recebe o timestamp original.
- A data planejada de prova é uma data de calendário e conserva o dia em qualquer fuso, conforme `formatOperationalDate`.
- As telas acadêmicas e os prazos de simulados já apresentados em horário de Brasília seguem a convenção de Brasília. Mostre o fuso ao apresentar uma hora absoluta junto de horários locais. A apresentação conserva os timestamps, os agendamentos e os tempos restantes.

## Evidência e integração

[Antes](evidence/clf-sync-experience/sync-antes.png) e [depois](evidence/clf-sync-experience/sync-depois.png) mostram o mesmo conflito de favorito na Biblioteca a 390 × 844, usando a mesma conta sintética em Chromium com Moto.

O painel é composto em `frontend/learning-sync-view.js` e ligado ao shell em `frontend/app.js`. `issues()` expõe somente a condição de armazenamento e o status de acesso já observado pelo sincronizador. A entrega reutiliza as projeções por conta e o descarte existente, com os mesmos contratos de rede e recibos. A validação da árvore combinada ocorre no PR único da OP 4.

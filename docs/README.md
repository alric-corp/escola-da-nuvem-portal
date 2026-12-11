# Documentação do portal

Descrição do funcionamento atual do portal Escola da Nuvem · AWS re/Start (`frontend/` + `backend/` + `infra/`).

## Produto

| Documento | Conteúdo |
| --- | --- |
| [Experiência minimalista CLF-C02](evidence/clf-minimalist-student-experience/README.md) | Jornada, navegação mobile, catálogo e comparação antes/depois |
| [learning-excellence-v3.md](learning-excellence-v3.md) | Experiência CLF-C02, evidências de cada operação e critérios da integração |
| [minha-jornada-estudos-clf-c02.md](minha-jornada-estudos-clf-c02.md) | Preparação individual, indicadores, recomendações, metas e persistência local |
| [simulados-clf-c02.md](simulados-clf-c02.md) | Catálogo de simulados, modos de prática e exame e retenção do histórico |
| [desafios-conceituais-clf-c02.md](desafios-conceituais-clf-c02.md) | Desafios de armazenamento e integração de aplicações, requisitos e participação local |
| [desafios-conceituais-contrato-v2.md](desafios-conceituais-contrato-v2.md) | Contrato de autoria dos Desafios V2: catálogo por domínio, registro, filtros, mecânicas e consultas 1:N |
| [biblioteca-aws-visual-v3.md](biblioteca-aws-visual-v3.md) | Linguagem visual da Biblioteca: arquiteturas AWS, fluxos didáticos, ilustrações conceituais e composição das fichas |
| [biblioteca-aws-visual-v4.md](biblioteca-aws-visual-v4.md) | Fechamento da pesquisa visual: ícones sem placa, semântica das conexões, arranjo estreito dos diagramas, composição das fichas, dos fundamentos e do Comparador, e [matriz dos 30 achados](biblioteca-aws-visual-v4-achados.tsv) |
| [biblioteca-aws-navegacao-categorias.md](biblioteca-aws-navegacao-categorias.md) | Catálogo por categorias, busca global e acesso aos Desafios do CLF-C02 |
| [aws-interactive-animations-v1.md](aws-interactive-animations-v1.md) | Cinco demonstrações de serviços AWS, matrizes pedagógicas, arquitetura do motor e evidências |
| [biblioteca-aws-visual-v2.md](biblioteca-aws-visual-v2.md) | Biblioteca por certificação, serviços, fundamentos, comparador e arquiteturas didáticas |
| [aprendizagem-integrada-clf-c02.md](aprendizagem-integrada-clf-c02.md) | Vínculos entre respostas, revisão e conteúdos |
| [flashcards-clf-c02.md](flashcards-clf-c02.md) | Flashcards, agendamento e revisão de dificuldades |
| [jornada-aluno.md](jornada-aluno.md) | Do primeiro acesso à consulta de notas e histórico |
| [jornada-instrutor.md](jornada-instrutor.md) | Acesso, sincronização/importação de notas, acompanhamento por aluno/atividade e lembretes |
| [jornada-admin.md](jornada-admin.md) | Criação de turmas, aprovação de instrutores e operações manuais |
| [regras-de-notas.md](regras-de-notas.md) | Importação do CSV, cálculo de médias, situação e revisão |
| [canvas-materiais-complementares.md](canvas-materiais-complementares.md) | Materiais complementares do curso 4413 (BRSA0257), fora do gradebook |

## Engenharia

| Documento | Conteúdo |
| --- | --- |
| [arquitetura.md](arquitetura.md) | Componentes AWS, rotas da API, modelo de dados, autorização e módulos do frontend |
| [design-visual.md](design-visual.md) | Design System V2 Hybrid, temas, tipografia, tokens e registros históricos de design |
| [recuperacao-publicacao-clf-c02.md](recuperacao-publicacao-clf-c02.md) | Evidências da integração dos Simulados e Desafios e conferência da publicação automática |
| [Recuperação da publicação da navegação CLF-C02](recuperacao-publicacao-navegacao-clf-c02.md) | Certificação conjunta de categorias, Desafios, animações e empacotamento Lambda |

## Guias dos componentes

Ficam nos diretórios de cada componente:

- [frontend/README.md](../frontend/README.md): execução local, demonstração e testes do frontend.
- [tests/README.md](../tests/README.md): índice das suítes, comandos, contratos e mutações.
- [infra/README.md](../infra/README.md): implantação separada de backend/infraestrutura. [infra/DEPLOYMENT.md](../infra/DEPLOYMENT.md) preserva o histórico datado de implantações, não o procedimento vigente.
- [infra/FRONTEND-RELEASES.md](../infra/FRONTEND-RELEASES.md): releases do frontend pelo GitHub Actions (pipeline ativa: CI do PR, push na main com prova da árvore testada, publicação/ativação automática, operações manuais e rollback).
- [infra/SES.md](../infra/SES.md): e-mail e lembretes.

## Backlog

Tarefas parciais e pendentes ficam em [todo/](todo/README.md).
Os históricos concluídos e o mapa de implementação estão em
[todo/concluido/](todo/concluido/README.md).
Propostas fora do planejamento atual ficam em
[todo/despriorizado/](todo/despriorizado/README.md).

## Histórico

Registros de entregas e operações concluídas. Eles são preservados como foram escritos: estados, contagens e caminhos citados dentro deles refletem a data de cada registro. Os seis registros AUTO estão em `historico/automacoes/` desde 18/10/2026; antes ficavam na raiz de `docs/`.

| Documento | Conteúdo |
| --- | --- |
| [historico/automacoes/auto-5.md](historico/automacoes/auto-5.md) | AUTO-5 concluída: pilotos manuais/naturais aprovados, recorrência terça/sexta nas duas turmas e 95 envios/95 entregas preservados |
| [auto-2.1.md](historico/automacoes/auto-2.1.md), [auto-2.2.md](historico/automacoes/auto-2.2.md), [auto-2.3.md](historico/automacoes/auto-2.3.md), [auto-4.md](historico/automacoes/auto-4.md), [auto-5-claim.md](historico/automacoes/auto-5-claim.md) | Registros de entrega da automação de lembretes, concluídos |
| [historico/api-1.md](historico/api-1.md), [historico/api-2.md](historico/api-2.md) | API-1 (caracterização OpenAPI) e API-2 (OpenAPI como fonte das rotas Terraform), concluídas |

Relatos antigos de sessão e deploy removidos desta árvore permanecem no
histórico Git.

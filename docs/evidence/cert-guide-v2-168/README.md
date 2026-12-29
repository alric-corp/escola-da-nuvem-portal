# Guia da certificação CLF-C02 — organização por etapas (#168 a #171)

Evolução incremental do guia entregue no PR #173. A base de comparação ("antes") é a `main` `2c4e1b61`.

## O que mudou

- A página passa a ser um roteiro de cinco etapas: Entender, Agendar, Preparar-se, Fazer a prova e Depois da prova. O conteúdo continua nos três módulos (`exam`, `scheduling`, `policies`); o roteiro (`guideStages`, no contrato) só define em que etapa e ordem cada seção aparece.
- "Vá direto à sua dúvida": dez atalhos para voucher, agendamento, data e horário, documentos, requisitos da prova online, check-in, remarcação, resultado e próximos passos.
- Seções novas: voucher e pagamento, idioma e acomodações, data, horário e fuso (com exemplo fictício), dia da prova, regras durante a prova e o que fazer se algo der errado.
- "Documentos, idiomas e acomodações" mantém o título e a âncora, e "Checklist para o OnVUE" o título, porque a Jornada orienta o estudante por eles. Um teste falha se a Jornada citar um título que o guia não tem.
- Uma ação principal por seção e indicador de abre/fecha nas seções recolhidas.
- Correção factual: a ausência justificada é pedida à Pearson VUE, e não à AWS.

Rotas, menus, destinos do portal (Biblioteca, Simulados, Jornada e Guia do curso), a guarda de simulado ativo e o ícone genérico de certificado não mudaram. Nada é gravado.

## Medições

No shell real do portal, com o build local e uma API fictícia. Nenhum dado real e nenhuma chamada à AWS.

| Medida | Antes | Depois |
|---|---|---|
| Altura inicial do guia, 390 px | 5.786 px | 3.068 px |
| Altura inicial do guia, 1440 px | 3.858 px | 2.036 px |
| Altura inicial, 320 px com texto a 200% | 21.216 px | 10.461 px |
| Altura com tudo aberto, 390 px | 16.782 px | 24.908 px |
| Dúvidas frequentes com atalho direto | 0 de 10 | 10 de 10 |
| Seções recolhidas com indicador de abre/fecha | 0 de 7 | 17 de 17 |
| Rolagem horizontal nos oito perfis comuns (320, 390 e 1440 px) | 0 | 0 |
| Menor alvo de toque | 44 px | 44 px |
| Contraste mínimo do texto da ação principal (Claro / Escuro) | não havia ação destacada | 5,97 / 6,61 |

As duas versões medem oito perfis de estudante. Em 1440 e 390 px, ambas usam os temas Claro e Escuro a 100%. Em 1440 px há também o Claro a 200%. Em 320 px medem o Claro a 100% e ambos os temas a 200%.

O “depois” acrescenta quatro perfis sem rolagem horizontal. São dois de estudante em 768 px (Claro a 100% e Escuro a 200%) e dois de instrutor (1440 e 390 px, Claro a 100%). Todos mostram as cinco etapas e os dez atalhos.

O percurso de teclado foi medido só no “depois”, em 1440 e 390 px no Claro a 100% e em 320 px no Escuro a 200%. Dos 91 controles, 88 recebem foco por Tab, todos com contorno e nenhum atrás da barra fixa. Os três restantes são opções do mesmo grupo de rádio, alcançadas pelas setas. Enter abre a seção de voucher e Espaço marca o checklist.

Execute `npm run build` na base `2c4e1b61` e no candidato, em diretórios separados. Na raiz do candidato, com Playwright e Chromium disponíveis, ajuste o caminho do build da base e rode o mesmo script nas duas versões.

```sh
BASE_DIST=../guia-base/frontend/dist
OUT=$(mktemp -d)
DIST="$BASE_DIST" OUT="$OUT" LABEL=antes node docs/evidence/cert-guide-v2-168/medir.mjs
DIST=frontend/dist OUT="$OUT" LABEL=depois node docs/evidence/cert-guide-v2-168/medir.mjs
```

Os arquivos `medicoes-antes.json` e `medicoes-depois.json` e as capturas ficam em `$OUT`. O “antes” mede voucher e horário na seção de agendamento. Só o “depois” registra as contagens de etapas, atalhos e ações principais, o contraste dessas ações e o percurso de teclado.

## Fontes oficiais

Fontes consultadas em 29/12/2026. O Guia diferencia o cadastro de adultos do processo para adolescentes de 13 a 17 anos. Nessa faixa etária, a AWS orienta deixar a data de nascimento fora da conta de certificação.

| Assunto | Fonte |
|---|---|
| Elegibilidade, preço, acomodações, ESL +30, idiomas de supervisão, agendamento, cancelamento, ausência, pagamento | https://aws.amazon.com/certification/policies/before-testing/ |
| Check-in, identificação, menores, correção de nome e data, pausas, tempo, incidentes | https://aws.amazon.com/certification/policies/during-testing/ |
| Criação da conta pelo responsável, consentimento e identificação de adolescentes no centro de testes | https://aws.amazon.com/pt/certification/policies/general-policies/ |
| Resultado, certificado, badge, retentativa | https://aws.amazon.com/certification/policies/after-testing/ |
| Voucher de uso único, reembolso, benefícios | https://aws.amazon.com/certification/faqs/ |
| Idiomas do CLF-C02 | https://aws.amazon.com/pt/certification/certified-cloud-practitioner/ |
| Recertificação | https://aws.amazon.com/certification/recertification/ |
| Requisitos do OnVUE, ambiente, documento em papel, chat e reconexão | https://www.pearsonvue.com/us/en/aws/onvue.html |
| Requisitos do OnVUE em português | https://www.pearsonvue.com/br/pt/onvue/requirements.html |
| Atendimento do programa AWS | https://www.pearsonvue.com/us/en/aws.html |

A explicação de formato de data e hora em inglês e a conversão de fuso são orientação editorial com exemplo fictício, não uma regra da AWS ou da Pearson VUE.

## Divergência que continua

A página OnVUE do programa AWS lista o Brasil entre as exceções para documento em papel, e a política de identificação da AWS inclui documentos em papel entre os recusados. O guia mostra as duas e orienta confirmar com a Pearson VUE.

## Limites

- Com todas as seções abertas a página ficou mais longa, porque há conteúdo novo. O estado inicial ficou mais curto.
- Os testes usam Chromium. Não houve teste em aparelho físico nem com leitor de tela.
- Os pareceres independentes e os retestes por versão ficam registrados na [#168](https://github.com/alric-corp/escola-da-nuvem-portal/issues/168).

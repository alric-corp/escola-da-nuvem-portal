# Navegação da Biblioteca CLF-C02

A entrada de Serviços apresenta a busca e as 19 categorias para alunos, instrutores e administradores. Cada cartão exibe o nome, o ícone oficial, a descrição e a quantidade de serviços calculada a partir do catálogo da certificação. A visualização de Computação contém cinco serviços. A listagem completa fica em **Ver todos os serviços (A–Z)** e é carregada em páginas de 24 itens.

| Endereço em `biblioteca` | Destino |
| --- | --- |
| `clf-c02` ou `clf-c02/categorias` | Categorias AWS |
| `clf-c02/categorias/compute` | Computação |
| `clf-c02/ec2` | Ficha canônica de Amazon EC2 |
| `clf-c02/tarefas` | Conteúdos por tarefa do guia |
| `clf-c02/servicos-a-z` | Serviços de A a Z |
| `clf-c02/percurso-inicial` | Oito leituras de Comece por aqui |
| `clf-c02/desafios` | Armazenamento e custos e Integração de aplicações |

O caminho e a categoria fazem parte da URL. Ao navegar na mesma sessão, a interface recupera os filtros da rota, inclusive ao voltar do conteúdo. A recarga restaura o endereço selecionado. A busca é sempre global e pesquisa serviços, fundamentos e comparações. Ao limpar o termo, a interface volta à categoria ou à forma de exploração atual.

As marcações pessoais continuam disponíveis para alunos. A tela de instrutor e administrador oferece o mesmo catálogo e o filtro de essenciais, com acesso ao guia e às oito leituras. A aba **Desafios** permanece visível em larguras estreitas. As demais áreas ficam disponíveis sob **Áreas** quando o espaço exige uma navegação compacta. As recomendações ligadas a tarefas, fichas e Jornada seguem as condições de exame e histórico. As animações continuam integradas nas fichas relacionadas, na seção **Explore como funciona**.

## Evidências

Os comparativos usam Chromium, contas sintéticas sem turma e o mesmo endereço de entrada em cada par. A linha de base é a V4 publicada no deploy #60. O candidato parte da release de animações do deploy #61. A contagem de serviços se refere ao DOM do catálogo, incluindo os itens dos grupos recolhidos na linha de base.

| Cenário | Antes | Com a navegação por categorias |
| --- | --- | --- |
| Instrutor em 1440 × 940 | 19 categorias e 111 serviços na entrada | 19 categorias e zero fichas na entrada. Computação abre os cinco serviços da categoria |
| Aluno em 390 × 844, Escuro | Entrada por tarefas, com 111 serviços no DOM. O acesso aos Desafios ficava depois do catálogo | 19 categorias e zero fichas na entrada. A aba Desafios aparece no início da Biblioteca |
| Administrador a 320 px e texto a 200% | 19 categorias e 111 serviços na entrada | 19 categorias e zero fichas na entrada. A navegação compacta permite abrir Desafios e expandir as outras áreas pelo teclado |

- [Instrutor desktop antes](evidence/clf-category-navigation/antes-instrutor-desktop.png) e [depois](evidence/clf-category-navigation/depois-instrutor-desktop.png).
- [Aluno mobile antes](evidence/clf-category-navigation/antes-aluno-mobile.png) e [depois](evidence/clf-category-navigation/depois-aluno-mobile.png).
- [Computação no celular](evidence/clf-category-navigation/computacao-mobile.png), [catálogo a 320 px e 200%](evidence/clf-category-navigation/catalogo-admin-320.png) e [Desafios no mesmo contexto](evidence/clf-category-navigation/desafios-admin-320.png).
- [Medições sintéticas](evidence/clf-category-navigation/medicoes.json).

Os testes percorrem as 19 categorias, os três perfis, a busca global, a limpeza de filtros, o histórico de navegação, a recarga, os links antigos e o acesso por teclado e toque. As suítes do produto exercitam percurso, comparações, sincronização, exame ativo, desafios com arrastar e soltar e as cinco animações na mesma árvore.

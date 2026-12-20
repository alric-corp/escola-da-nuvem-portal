# Redes e infraestrutura · aproveitamento do Módulo 3

A matriz usa a posição física de cada slide nas 11 apresentações e os componentes encontrados na base `7b439d3b`. As tarefas indicam a ênfase didática. O conteúdo de apoio aprofunda o tema sem exigir cálculo, operação de console ou laboratório.

Na tabela, **VPC**, **Segurança** e **Conectividade** identificam os fundamentos `vpc-e-rotas`, `seguranca-de-redes` e `conectividade-e-dns`. **Regiões** e **Multi-AZ** correspondem a `infraestrutura-global` e `multi-az-e-recuperacao`. **IGW** e **NAT** são as demonstrações da ficha Amazon VPC. **Comparador SG** e **Comparador NAT** correspondem a `security-groups-network-acls` e `nat-internet-gateway`. **Desafio de redes** identifica `clf-redes-conectividade`.

| Aula | Slide | Conceito | Objetivo pedagógico | Componente existente | Evolução necessária | Tarefa e nível |
| ---: | ---: | --- | --- | --- | --- | --- |
| 16 | 1 | Identidade e rede | Separar autorização de caminho | Segurança | Reutilizar a distinção entre rota e filtro. | 3.5 · essencial |
| 16 | 2 | Roteiro do módulo | Orientar a leitura | Biblioteca | Dispensar nova página e roteiro de laboratório. | Transição |
| 16 | 3 | Endereço IP | Localizar origem e destino em uma rede | VPC | #296 · Relacionar o IP à interface. | 3.5 · essencial |
| 16 | 4 | Endereço, bairro e cidade | Reconhecer a hierarquia de endereçamento | VPC | #298 · Traduzir a analogia em endereço, sub-rede e VPC. | 3.5 · apoio |
| 16 | 5 | IPv4 | Reconhecer a notação decimal | IGW | #296 · Dar exemplo de 32 bits. | 3.5 · essencial |
| 16 | 6 | IPv6 | Reconhecer a notação hexadecimal | VPC | #296 · Usar um endereço válido de 128 bits e abreviação correta. | 3.5 · essencial |
| 16 | 7 | Passagem para IP público | Conectar os dois tipos de alcance | VPC | Dispensar tela de encerramento. | Transição |
| 17 | 1 | Alcance dos endereços | Distinguir endereçamento de exposição | VPC | #296 · Contrastar privado e público. | 3.5 · essencial |
| 17 | 2 | IPv4 público | Identificar os requisitos da conexão | IGW | Reutilizar o teste de conectividade com rota e filtros. | 3.5 · essencial |
| 17 | 3 | IPv4 privado | Reconhecer o alcance interno | Ficha VPC | #296 · Associar IPv4 privado à rede da interface. | 3.5 · essencial |
| 17 | 4 | Faixas da RFC 1918 | Reconhecer os três intervalos de uso privado | VPC | #296 · Corrigir o caráter da recomendação. | 3.5 · apoio |
| 17 | 5 | Passagem para CIDR | Conectar endereços e intervalos | VPC | Dispensar tela de encerramento. | Transição |
| 18 | 1 | Tamanho do bloco | Relacionar o prefixo à capacidade | VPC | #298 · Introduzir o complemento CIDR. | 3.5 · apoio |
| 18 | 2 | Rede e host | Identificar a parte fixa e a variável | VPC | #298 · Destacar o prefixo no endereço. | 3.5 · apoio |
| 18 | 3 | Notação CIDR | Comparar blocos sem conversão binária | VPC | #298 · Usar /16, /24 e /28 coerentes. | 3.5 · apoio |
| 18 | 4 | Máscara | Entender que o prefixo conta bits de rede | VPC | #298 · Dispensar cálculo obrigatório em binário. | 3.5 · apoio |
| 18 | 5 | Passagem para VPC | Conectar blocos à rede virtual | VPC | Dispensar tela de encerramento. | Transição |
| 19 | 1 | Capacidade da VPC | Identificar se um bloco comporta sub-redes | VPC | #298 · Usar números pequenos e totais explícitos. | 3.5 · apoio |
| 19 | 2 | Rede lógica regional | Localizar o limite da VPC | VPC | Reutilizar a definição da Biblioteca. | 3.5 · essencial |
| 19 | 3 | Região e zonas | Reconhecer que uma VPC abrange várias zonas | Regiões | #293 · Enquadrar duas zonas na mesma VPC. | 3.5 e 3.2 · essencial |
| 19 | 4 | VPC padrão | Identificar o que vem pré-configurado | VPC | #297 · Comparar a configuração inicial com a customizada. | 3.5 · essencial |
| 19 | 5 | Isolamento entre ambientes | Reconhecer a escolha de limites de rede | VPC | #297 · Contextualizar segmentação sem replicar a trilha de contas. | 3.5 · apoio |
| 19 | 6 | Passagem para sub-redes | Relacionar limites e segmentação | VPC | Dispensar tela de encerramento. | Transição |
| 20 | 1 | Segmentação | Localizar a camada de cada carga | VPC | #293 · Separar entrada, aplicação e banco. | 3.5 · essencial |
| 20 | 2 | Sub-rede e zona | Identificar a zona de cada sub-rede | Regiões | #293 · Indicar uma única zona por sub-rede. | 3.5 e 3.2 · essencial |
| 20 | 3 | Divisão do bloco | Distinguir sub-redes sem sobreposição | Ficha VPC | #298 · Mostrar faixas distintas contidas na VPC. | 3.5 · apoio |
| 20 | 4 | Capacidade utilizável | Distinguir total de endereços e reservas AWS | VPC | #298 · Marcar quatro iniciais e o último sem calculadora. | 3.5 · apoio |
| 20 | 5 | Pares de sub-redes | Reconhecer o espaço disponível por sub-rede | Ficha VPC | #298 · Mostrar 251 endereços usuais em uma /24. | 3.5 · apoio |
| 20 | 6 | Sub-rede pública | Distinguir rota direta de acesso efetivo | IGW | #294 · Separar rota, endereço e autorização. | 3.5 · essencial |
| 20 | 7 | Sub-rede privada | Distinguir tráfego interno de saída externa | NAT | #294 · Mostrar caminho local e opção de saída. | 3.5 · essencial |
| 20 | 8 | Resiliência entre zonas | Entender a função do balanceador | Ficha EC2 | #293 · Representar um ALB e destinos privados em duas zonas. | 3.5 e 3.2 · essencial |
| 20 | 9 | Três camadas | Identificar o caminho até o banco protegido | Multi-AZ | #293 · Distinguir primário e reserva do RDS. | 3.5 e 3.2 · essencial |
| 20 | 10 | Passagem para roteamento | Relacionar sub-redes e rotas | VPC | Dispensar tela de encerramento. | Transição |
| 21 | 1 | Caminho de rede | Escolher o próximo salto | VPC | #294 · Usar um destino concreto. | 3.5 · essencial |
| 21 | 2 | Decisão de roteamento | Identificar a rota mais específica | VPC | #294 · Comparar a rede remota com a rota padrão. | 3.5 · essencial |
| 21 | 3 | Tabela principal e personalizada | Identificar a tabela que se aplica | VPC | #294 · Contrastar associação implícita e explícita. | 3.5 · essencial |
| 21 | 4 | Destino e alvo | Ler cada entrada da tabela | NAT | #294 · Destacar local, rede remota e saída. | 3.5 · essencial |
| 21 | 5 | Associação à sub-rede | Explicar a conexão com uma rede externa | Conectividade | #294 · Relacionar a rota remota a um enlace híbrido. | 3.5 · essencial |
| 21 | 6 | Passagem para o IGW | Aplicar a rota de internet | IGW | Dispensar tela de encerramento. | Transição |
| 22 | 1 | Internet Gateway | Reconhecer a conexão entre VPC e internet | IGW | Reutilizar a demonstração sob demanda. | 3.5 · essencial |
| 22 | 2 | IGW gerenciado | Distinguir gateway, rota e endereço | IGW | Reutilizar a sequência de pré-requisitos. | 3.5 · essencial |
| 22 | 3 | IPv4 privado e público | Identificar o endereço visto externamente | IGW | #296 · Explicar o mapeamento público no IGW. | 3.5 · essencial |
| 22 | 4 | Sem caminho público | Explicar a indisponibilidade inicial | IGW | Reutilizar a etapa sem gateway. | 3.5 · essencial |
| 22 | 5 | Entrada até a aplicação | Seguir o tráfego recebido pelo balanceador | Ficha EC2 | #293 · Mostrar o trecho privado até o banco. | 3.5 · essencial |
| 22 | 6 | Rotas por camada | Conferir os destinos locais e públicos | Conectividade | #294 · Manter o CIDR coerente e o S3 fora das sub-redes. | 3.5 · essencial |
| 22 | 7 | Saída IPv6 | Distinguir saída IPv6 nativa de tradução | VPC | #294 · Explicar o gateway somente de saída. | 3.5 · apoio |
| 22 | 8 | Passagem para NAT | Distinguir entrada e saída | Comparador NAT | Reutilizar a comparação existente. | Transição |
| 23 | 1 | Saída privada | Distinguir iniciação e retorno | NAT | Reutilizar a demonstração de saída e resposta. | 3.5 · essencial |
| 23 | 2 | Elastic IP | Reconhecer um IPv4 público estático | VPC | #296 · Distinguir alocação de associação. | 3.5 · apoio |
| 23 | 3 | Uso e custo do EIP | Avaliar o uso de IPv4 público | VPC | #296 · Sinalizar custos qualitativos. | 3.5 · apoio |
| 23 | 4 | Reassociação | Entender a mudança de destino do endereço | VPC | #296 · Explicitar a ação de reassociar o endereço. | 3.5 · apoio |
| 23 | 5 | Tradução de endereços | Identificar a conexão iniciada pela instância privada | NAT | Reutilizar a inspeção de endereços. | 3.5 · essencial |
| 23 | 6 | Modalidades e IP | Reconhecer o cenário ilustrado | Comparador NAT | #294 · Delimitar o NAT público zonal e explicar NAT64. | 3.5 · apoio |
| 23 | 7 | Duas tabelas de saída | Acompanhar a sequência de alvos | NAT | Reutilizar os saltos da instância privada até o IGW. | 3.5 · essencial |
| 23 | 8 | Resiliência e custo | Diferenciar escopo zonal de regional | Ficha VPC | #294 · Delimitar a topologia e o custo da saída. | 3.5 · apoio |
| 23 | 9 | Falha de zona | Relacionar saída e independência por zona | Ficha VPC | Reutilizar a figura zonal com nota sobre a opção regional. | 3.5 e 3.2 · essencial |
| 23 | 10 | IGW e NAT | Escolher a saída adequada | Comparador NAT | Reutilizar os cenários do comparador. | 3.5 · essencial |
| 23 | 11 | Passagem para segurança | Conectar tráfego e permissão | Segurança | Dispensar tela de encerramento. | Transição |
| 24 | 1 | Segurança em camadas | Distinguir alcance de autorização | Segurança | #295 · Separar limite da sub-rede e interface. | 3.5 e 2.4 · essencial |
| 24 | 2 | Interface de rede elástica | Associar interfaces, endereços e grupos | Segurança | #296 · Explicitar o vínculo da ENI a uma zona. | 3.5 · apoio |
| 24 | 3 | TCP e portas | Distinguir porta de origem e destino | Segurança | #295 · Reduzir o exemplo a uma conexão HTTPS. | 3.5 e 2.4 · essencial |
| 24 | 4 | Solicitação e resposta | Reconhecer as duas direções | Comparador SG | #295 · Manter o mesmo par de portas na volta. | 3.5 e 2.4 · essencial |
| 24 | 5 | Ponto de observação | Ler entrada e saída pelo servidor | Segurança | #295 · Rotular o sentido em texto e seta. | 3.5 e 2.4 · essencial |
| 24 | 6 | Filtro sem estado | Entender por que a volta pode falhar | Comparador SG | #295 · Mostrar retorno bloqueado na NACL. | 3.5 e 2.4 · essencial |
| 24 | 7 | Filtro com estado | Identificar o retorno de uma conexão permitida | Comparador SG | #295 · Mostrar o retorno acompanhado pelo SG. | 3.5 e 2.4 · essencial |
| 24 | 8 | Escopo do SG | Identificar onde se aplica a permissão | Segurança | #295 · Localizar o SG na interface do recurso. | 3.5 e 2.4 · essencial |
| 24 | 9 | Acesso HTTPS | Conferir protocolo e porta | Segurança | #295 · Corrigir o exemplo para HTTPS em TCP 443. | 3.5 e 2.4 · essencial |
| 24 | 10 | Regras por direção | Separar resposta de nova conexão | Segurança | #295 · Usar uma ligação entre aplicação e banco. | 3.5 e 2.4 · essencial |
| 24 | 11 | Portas usuais | Relacionar protocolo e serviço | Segurança | #295 · Reter a porta do exemplo sem catálogo para memorização. | 3.5 · apoio |
| 24 | 12 | Referência entre grupos | Distinguir as permissões de cada camada | Segurança | #295 · Mostrar referências diretas sem transitividade. | 3.5 e 2.4 · essencial |
| 24 | 13 | Autorreferência | Reconhecer o alcance da origem de uma regra | Comparador SG | Reutilizar o conceito de referência sem nova bancada. | 3.5 · apoio |
| 24 | 14 | Recursos associados | Identificar onde aplicar um SG | Ficha EC2 | Reutilizar os exemplos EC2 e RDS. | 3.5 · apoio |
| 24 | 15 | Passagem para NACL | Relacionar as duas camadas | Segurança | Dispensar tela de encerramento. | Transição |
| 25 | 1 | Limite da sub-rede | Localizar a NACL no caminho | Segurança | #295 · Representar a passagem pela fronteira. | 3.5 e 2.4 · essencial |
| 25 | 2 | Associação de NACL | Distinguir lista associada e regras próprias | Comparador SG | #295 · Identificar a lista da sub-rede. | 3.5 e 2.4 · essencial |
| 25 | 3 | Exceções de filtragem | Delimitar o exemplo de tráfego comum | Conectividade | Reutilizar referências oficiais para casos especiais. | 3.5 · apoio |
| 25 | 4 | Ordem de avaliação | Determinar a primeira regra correspondente | Segurança | #295 · Mostrar regras numeradas e decisão por direção. | 3.5 e 2.4 · essencial |
| 25 | 5 | NACL padrão | Reconhecer a configuração inicial | Segurança | #295 · Distinguir o exemplo restritivo do padrão inicial. | 3.5 · apoio |
| 25 | 6 | NACL personalizada | Perceber o efeito da ausência de permissão | Segurança | #295 · Explicar negação final sem novas regras editáveis. | 3.5 · apoio |
| 25 | 7 | Tráfego bloqueado | Decidir se a permissão do SG basta | Desafio de redes | #295 · Usar um exemplo fixo com bloqueio na NACL. | 3.5 e 2.4 · essencial |
| 25 | 8 | Comparação dos controles | Consolidar diferenças de escopo e estado | Comparador SG | Reutilizar a comparação e a prática existentes. | 3.5 e 2.4 · essencial |
| 25 | 9 | Passagem para VPC padrão | Relacionar o modelo às escolhas de configuração | VPC | Dispensar tela de encerramento. | Transição |
| 26 | 1 | VPC padrão | Identificar quando adotar o início rápido | VPC | #297 · Mostrar condições iniciais e possibilidade de exclusão. | 3.5 · essencial |
| 26 | 2 | Demonstração | Contrastar escolhas de arquitetura | VPC | #297 · Substituir a chamada à demonstração por dois casos estáticos. | 3.5 · apoio |
| 26 | 3 | Transição para outro módulo | Encerrar o tema | Biblioteca | Dispensar tela de encerramento e referências ao curso seguinte. | Transição |

## Ajustes factuais para a curadoria

- **Aulas 16–18 e 20**. A AWS recomenda as faixas privadas da RFC 1918. Há outras faixas possíveis. O exemplo mantém o endereço dentro do bloco escolhido e separa a capacidade total das cinco reservas de cada sub-rede IPv4 típica. [Blocos da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-cidr-blocks.html) · [Tamanho das sub-redes](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html)
- **Aulas 19–20 e 26**. O modelo usa um balanceador em duas zonas e uma instância RDS Multi-AZ com uma reserva síncrona em outra zona. As consultas vão ao primário. A comparação da VPC padrão considera a configuração inicial, que pode mudar. [Balanceador de aplicação](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html) · [RDS Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html) · [VPC padrão](https://docs.aws.amazon.com/vpc/latest/userguide/default-vpc.html)
- **Aulas 21–23**. A rota mais específica tem prioridade nos exemplos. O NAT público zonal fica em sub-rede pública. O NAT regional pode expandir-se pelas zonas e dispensa sub-rede pública para hospedá-lo. Para IPv6, a saída nativa e a tradução para um destino IPv4 têm finalidades diferentes. [Prioridade de rotas](https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html) · [NAT regional](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html) · [Saída IPv6](https://docs.aws.amazon.com/vpc/latest/userguide/egress-only-internet-gateway.html) · [DNS64 e NAT64](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-nat64-dns64.html)
- **Aulas 23–25**. Reassociar um Elastic IP exige uma ação. Uma interface de rede acompanha sua zona. O exemplo de HTTPS usa TCP 443 no servidor e uma porta efêmera no cliente. O SG acompanha o retorno da conexão e a NACL avalia as duas direções separadamente. [Elastic IP](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/elastic-ip-addresses-eip.html) · [Interfaces](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-eni.html) · [Regras de SG](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html) · [NACL](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html)

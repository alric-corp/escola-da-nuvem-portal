# Evidências · AWS Interactive Learning Animations V1

Capturas determinísticas, gravações em vídeo (`.webm`) e medições de carregamento geradas por [`scripts/capture-interactive-animations.mjs`](../../../scripts/capture-interactive-animations.mjs) sobre o build estático `frontend/dist`.

## Prévia sob demanda e estados por experiência

| Arquivo | Experiência / Cenário | Tema e Viewport |
| --- | --- | --- |
| [`00-previa-compacta-ec2-light.jpg`](00-previa-compacta-ec2-light.jpg) | Seção compacta "Explore como funciona" antes da abertura sob demanda (`s:ec2`) | Claro · 1440 px |
| [`01-elb-demanda-normal-desktop-light.jpg`](01-elb-demanda-normal-desktop-light.jpg) | Exp. 01 (ELB) · Etapa 1: Demanda normal distribuída aos 3 destinos saudáveis | Claro · 1440 px |
| [`02-elb-falha-destino-desktop-light.jpg`](02-elb-falha-destino-desktop-light.jpg) | Exp. 01 (ELB) · Etapa 3: Falha de health check em EC2 B e redistribuição para EC2 A e C | Claro · 1440 px |
| [`03-asg-operacao-normal-desktop-dark.jpg`](03-asg-operacao-normal-desktop-dark.jpg) | Exp. 02 (EC2 Auto Scaling) · Etapa 1: Operação normal (Mín 3, Desejada 3, Máx 5) | Escuro · 1280 px |
| [`04-asg-provisionamento-desktop-dark.jpg`](04-asg-provisionamento-desktop-dark.jpg) | Exp. 02 (EC2 Auto Scaling) · Etapa 4: Pico e provisionamento (`Desejada 5` × `Disponíveis 3`) | Escuro · 1280 px |
| [`05-asg-scale-out-5-instancias-desktop-dark.jpg`](05-asg-scale-out-5-instancias-desktop-dark.jpg) | Exp. 02 (EC2 Auto Scaling) · Etapa 5: Scale out concluído com 5 instâncias `InService` | Escuro · 1280 px |
| [`06-asg-scale-in-retirada-desktop-dark.jpg`](06-asg-scale-in-retirada-desktop-dark.jpg) | Exp. 02 (EC2 Auto Scaling) · Etapa 7: Scale in com `deregistration` sem novas requisições | Escuro · 1280 px |
| [`07-route53-https-direto-desktop-light.jpg`](07-route53-https-direto-desktop-light.jpg) | Exp. 03 (Route 53) · Resolução DNS concluída e conexão HTTPS direta sem passar pelo Route 53 | Claro · 1280 px |
| [`08-route53-failover-cache-desktop-light.jpg`](08-route53-failover-cache-desktop-light.jpg) | Exp. 03 (Route 53) · Failover DNS ativo com coexistência temporária de cache antigo | Claro · 1280 px |
| [`09-vpc-isolada-sem-igw-desktop-light.jpg`](09-vpc-isolada-sem-igw-desktop-light.jpg) | Exp. 04 (VPC + IGW) · Etapa 1: VPC isolada bloqueando tráfego externo por ausência de IGW/rota | Claro · 1280 px |
| [`10-vpc-conectividade-publica-desktop-light.jpg`](10-vpc-conectividade-publica-desktop-light.jpg) | Exp. 04 (VPC + IGW) · Etapa 6: IGW + rota `0.0.0.0/0` + IP público + Security Group com retorno HTTPS | Claro · 1280 px |
| [`11-nat-traducao-elastic-ip-desktop-light.jpg`](11-nat-traducao-elastic-ip-desktop-light.jpg) | Exp. 05 (NAT Gateway) · Etapa 4: Tradução IP (`10.0.2.25` → `10.0.1.10` → EIP `198.51.100.42`) e tabelas de rotas | Claro · 1280 px |
| [`12-nat-entrada-nao-solicitada-bloqueada-desktop-light.jpg`](12-nat-entrada-nao-solicitada-bloqueada-desktop-light.jpg) | Exp. 05 (NAT Gateway) · Etapa 7: Tentativa externa não solicitada descartada no Public NAT Gateway | Claro · 1280 px |
| [`13-nat-equivalente-estatico-desktop-light.jpg`](13-nat-equivalente-estatico-desktop-light.jpg) | Alternativa estática acessível completa acionada pelo controle de visualização estática | Claro · 1280 px |
| [`14-elb-mobile-390-dark.jpg`](14-elb-mobile-390-dark.jpg) | Cabeçalho e controles em tela estreita (Mobile 390 px, tema Escuro, ícone sem placa branca) | Escuro · 390 px |
| [`14b-elb-palco-mobile-390-dark.jpg`](14b-elb-palco-mobile-390-dark.jpg) | Palco SVG, variante Dark oficial (`users.svg`) e resumo textual no celular | Escuro · 390 px |
| [`15-vpc-320-texto200-light.jpg`](15-vpc-320-texto200-light.jpg) | Reflow em `320 px` com texto ampliado a `200%` sem rolagem horizontal da página | Claro · 320 px · 200% |
| [`16-nat-estatico-320-texto200-light.jpg`](16-nat-estatico-320-texto200-light.jpg) | Etapa do NAT na lista estática, com responsável, ação e resultado | Claro · 320 px · 200% |
| [`17-vpc-resultado-mobile-390-dark.jpg`](17-vpc-resultado-mobile-390-dark.jpg) | Diagnóstico de conectividade junto ao controle acionado por toque | Escuro · 390 px |
| [`18-nat-retorno-enderecos-desktop-light.jpg`](18-nat-retorno-enderecos-desktop-light.jpg) | Retorno com destinos distintos no Internet Gateway, no NAT e na EC2 privada | Claro · 1280 px |

## Gravações das demonstrações

- [`videos/demo-ec2-auto-scaling.webm`](videos/demo-ec2-auto-scaling.webm) — Operação normal, pico, provisionamento, scale out para 5 instâncias e scale in.
- [`videos/demo-route-53-failover.webm`](videos/demo-route-53-failover.webm) — Resolução DNS com conexão HTTPS direta e simulação de failover DNS com cache.
- [`videos/demo-vpc-nat-gateway.webm`](videos/demo-vpc-nat-gateway.webm) — Conectividade pública na VPC e tradução de saída / bloqueio de entrada não solicitada no NAT Gateway.

## Medições de impacto

Consulte [`medicoes.json`](medicoes.json) para a contagem de arquivos, tamanho do pacote estático e verificação de que o motor não é baixado antes da interação do aluno.

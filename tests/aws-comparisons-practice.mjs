// #189 (O1 · Pratique a diferença): contrato dos dados da prática no Comparador e HTML do componente.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/", pathname: "/", origin: "https://portal.test" };
const { comparisons, getComparison } = await import("../frontend/aws-comparisons/index.js");
const { comparisonPractice, practiceSituations } = await import("../frontend/aws-comparisons/transfer-decisions.js");
const { awsLibraryCertifications, awsLibraryService, awsServiceNames } = await import("../frontend/data/aws-library/index.js");
const { comparisonsPage } = await import("../frontend/pages/aws-comparisons.js");
const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hasText = (value) => typeof value === "string" && value.trim().length > 0;
const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const practiceGroups = comparisons.filter((group) => group.practice);
const certification = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
const detailsBlocks = /<details\b[^>]*>[\s\S]*?<\/details>/g;

// Critério de vazamento (#189, complemento do Kiro Conductor). Normaliza acentos, caixa, hífen e espaço sem quebra.
const normalize = (text) => String(text).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/[\u00a0\u2011-]/g, " ").replace(/\s+/g, " ").trim();
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Fronteira de palavra própria, porque \b falha com acentos. Os dois lados já estão normalizados.
const mentions = (text, term) => new RegExp(`(^|[^a-z0-9])${escapeRe(normalize(term))}($|[^a-z0-9])`).test(normalize(text));
const vendor = /^(?:amazon|aws|ec2)\s+/;
// Nomes que nenhuma situação nem pista pode citar, de nenhum participante do grupo: rótulo, identificador, nome do
// serviço por extenso e as formas curtas sem o fornecedor ("WAF", "Lambda", "EBS"). Recursos sem ficha própria
// recebem também os nomes em português.
const portugueseNames = {
  "security-groups": ["grupo de segurança", "grupos de segurança"],
  "network-acls": ["NACL", "ACL de rede", "ACLs de rede"],
  "instance-store": ["armazenamento de instância"],
};
function participantNames(participant) {
  const names = [participant.label, participant.id, ...(portugueseNames[participant.id] ?? [])];
  if (participant.ref[0] === "service" && !participant.feature) names.push(...awsServiceNames(awsLibraryService(participant.ref[1])));
  return [...new Set(names.flatMap((name) => [normalize(name), normalize(name).replace(vendor, "")]))].filter((name) => name.length >= 2);
}
// Lista curada de sinônimos e jargão exclusivo da resposta, conferida na situação da própria resposta. Revisão: Codex OP 5.
// Não usa os apelidos de busca da Biblioteca, que valem para a categoria inteira e gerariam falsos positivos.
const curated = {
  "shield-waf/shield": ["DDoS", "negação de serviço", "Shield Advanced"],
  "shield-waf/waf": ["web ACL", "firewall", "rate-based", "regra baseada em taxa", "SQL injection", "injeção de SQL", "camada 7"],
  "security-groups-network-acls/security-groups": ["stateful", "com estado"],
  "security-groups-network-acls/network-acls": ["stateless", "sem estado", "ACL"],
  "computacao-elastica/ec2": ["AMI", "Auto Scaling group"],
  "computacao-elastica/lambda": ["função", "funções", "serverless", "FaaS", "invocação"],
  "computacao-elastica/fargate": ["serverless", "sem servidor"],
  "computacao-elastica/elastic-beanstalk": ["PaaS", "plataforma gerenciada", "registros de saúde", "monitoramento de saúde", "health"],
  "armazenamento-aws/s3": ["bucket", "objeto", "objetos", "armazenamento de objetos"],
  "armazenamento-aws/ebs": ["volume", "snapshot", "Multi-Attach"],
  "armazenamento-aws/efs": ["NFS", "POSIX", "sistema de arquivos compartilhado"],
  "armazenamento-aws/instance-store": ["efêmero", "scratch", "disco local"],
  "bancos-gerenciados/rds": ["SQL Server", "Oracle", "Db2", "MariaDB"],
  "bancos-gerenciados/aurora": ["armazenamento compartilhado", "volume do cluster", "volume compartilhado", "Aurora Replica"],
  "bancos-gerenciados/dynamodb": ["NoSQL", "chave-valor", "partition key", "chave de partição", "tabela global"],
  "direct-connect-vpn/direct-connect": ["conexão dedicada", "enlace dedicado", "circuito dedicado"],
  "direct-connect-vpn/site-to-site-vpn": ["VPN", "IPsec", "túnel", "túneis"],
  "privatelink-transit-gateway-peering/privatelink": ["endpoint de serviço", "endpoint service", "interface endpoint"],
  "privatelink-transit-gateway-peering/transit-gateway": ["hub", "anexo", "anexos", "attachment"],
  "privatelink-transit-gateway-peering/vpc-peering": ["peering", "emparelhamento"],
  "route-53-cloudfront-global-accelerator/route-53": ["DNS", "resolução de nome", "resoluções de nome", "zona hospedada"],
  "route-53-cloudfront-global-accelerator/cloudfront": ["CDN", "cache", "borda", "edge"],
  "route-53-cloudfront-global-accelerator/global-accelerator": ["anycast", "IP estático", "IPs estáticos"],
  "nat-internet-gateway/nat-gateway": ["NAT", "tradução de endereços"],
  "nat-internet-gateway/internet-gateway": ["gateway de internet"],
  "gateway-interface-endpoint/gateway-endpoint": ["tabela de rotas", "lista de prefixos", "prefix list"],
  "gateway-interface-endpoint/interface-endpoint": ["PrivateLink", "interface de rede", "ENI"],
  "capacidade-propria-sob-demanda/capacidade-propria": ["on-premises", "data center próprio", "investimento antecipado", "CapEx"],
  "capacidade-propria-sob-demanda/sob-demanda": ["nuvem", "pague pelo uso", "pay-as-you-go", "custo variável", "OpEx"],
  "containers-na-aws/ecs": ["tarefa", "tarefas", "task definition", "service scheduler"],
  "containers-na-aws/eks": ["Kubernetes", "Helm", "K8s", "pod", "pods"],
  "containers-na-aws/fargate": ["serverless", "sem servidor"],
  "containers-na-aws/ecr": ["registry", "repositório de imagens"],
  "backup-e-recuperacao/backup": ["plano de backup", "backup plan", "cofre"],
  "backup-e-recuperacao/elastic-disaster-recovery": ["recuperação de desastres", "failover", "replicação contínua"],
  "ferramentas-de-custos/budgets": ["orçamento", "orçamentos"],
  "ferramentas-de-custos/cost-explorer": ["previsão de custos"],
  "ferramentas-de-custos/pricing-calculator": ["calculadora"],
  "ferramentas-de-custos/cost-and-usage-reports": ["CUR", "Data Exports", "relatório de custo"],
  "modelos-de-compra/on-demand": ["sob demanda"],
  "modelos-de-compra/reserved-instances": ["reserva de instância", "instância reservada"],
  "modelos-de-compra/spot": ["capacidade ociosa", "spot"],
  "modelos-de-compra/savings-plans": ["plano de economia"],
  "analytics-aws/athena": ["serverless", "consulta interativa"],
  "analytics-aws/redshift": ["data warehouse", "armazém de dados"],
  "analytics-aws/glue": ["ETL", "Data Catalog", "crawler"],
  "analytics-aws/emr": ["Hadoop", "cluster gerenciado"],
  "guardduty-inspector-macie-security-hub/guardduty": ["ameaça", "ameaças", "detecção de ameaças"],
  "guardduty-inspector-macie-security-hub/inspector": ["vulnerabilidade", "vulnerabilidades", "CVE"],
  "guardduty-inspector-macie-security-hub/macie": ["dados sensíveis", "PII"],
  "guardduty-inspector-macie-security-hub/security-hub": ["CSPM", "postura de segurança"],
  "kms-cloudhsm-secrets-manager/kms": ["chave gerenciada", "CMK"],
  "kms-cloudhsm-secrets-manager/cloudhsm": ["HSM", "PKCS", "FIPS"],
  "kms-cloudhsm-secrets-manager/secrets-manager": ["segredo", "segredos", "rotação"],
  "mensageria-e-eventos/sns": ["tópico", "fan-out", "assinante", "assinantes"],
  "mensageria-e-eventos/sqs": ["fila", "filas", "mensagem na fila"],
  "mensageria-e-eventos/eventbridge": ["barramento", "event bus", "regra de evento"],
  "mensageria-e-eventos/step-functions": ["máquina de estados", "state machine", "orquestração"],
  "texto-fala-e-traducao/polly": ["texto para fala", "síntese de voz", "TTS"],
  "texto-fala-e-traducao/transcribe": ["reconhecimento de fala", "fala para texto", "transcrição"],
  "texto-fala-e-traducao/translate": ["tradução", "traduzir"],
  "modelos-de-servico/iaas": ["infraestrutura como serviço"],
  "modelos-de-servico/paas": ["plataforma como serviço"],
  "modelos-de-servico/saas": ["software como serviço"],
  "escala-elasticidade-e-agilidade/escalabilidade": ["escalável", "escalar"],
  "escala-elasticidade-e-agilidade/elasticidade": ["elástico", "elástica"],
  "escala-elasticidade-e-agilidade/agilidade": ["ágil"],
  "escala-vertical-e-horizontal/scale-up": ["escala vertical", "vertical"],
  "escala-vertical-e-horizontal/scale-out": ["escala horizontal", "horizontal"],
  "iam-cognito-identity-center/iam": ["role", "roles", "política", "policy"],
  "iam-cognito-identity-center/cognito": ["user pool", "grupo de usuários", "identity pool"],
  "iam-cognito-identity-center/iam-identity-center": ["SSO", "single sign-on", "conjunto de permissões", "permission set", "portal de acesso"],
  "cloudwatch-cloudtrail-config-x-ray/cloudwatch": ["alarme", "métrica", "métricas"],
  "cloudwatch-cloudtrail-config-x-ray/cloudtrail": ["trilha", "trail", "evento de gerenciamento", "auditoria"],
  "cloudwatch-cloudtrail-config-x-ray/config": ["regra de conformidade", "conformidade", "conforme"],
  "cloudwatch-cloudtrail-config-x-ray/x-ray": ["trace", "traces", "traço", "traços", "rastreamento", "segmento"],
  "disponibilidade-e-recuperacao/alta-disponibilidade": ["disponibilidade", "disponível", "failover"],
  "disponibilidade-e-recuperacao/tolerancia-a-falhas": ["tolerante", "tolera", "tolerar", "redundância", "redundante"],
  "disponibilidade-e-recuperacao/recuperacao-de-desastres": ["RTO", "RPO", "DR", "desastre", "recuperação", "contingência"],
};

// Fatias admitidas na #189: 1 (cinco grupos, 17 situações), 2 · Redes (cinco grupos, 15 situações), o grupo novo do O5
// (#188), que nasce com a prática (quatro situações), 4 · infraestrutura (cinco grupos, 19 situações), 3a · segurança
// (dois grupos, sete situações), 6a · conceitos e integração (cinco grupos, 16 situações), 3b · identidade e
// observabilidade (dois grupos, sete situações) e 6b · disponibilidade e recuperação (um grupo, três situações).
test("as fatias admitidas têm 26 grupos e 88 situações completas", () => {
  assert.deepEqual(practiceGroups.map(({ id }) => id).sort(), [
    "analytics-aws", "armazenamento-aws", "backup-e-recuperacao", "bancos-gerenciados", "capacidade-propria-sob-demanda",
    "cloudwatch-cloudtrail-config-x-ray", "computacao-elastica", "containers-na-aws", "direct-connect-vpn",
    "disponibilidade-e-recuperacao", "escala-elasticidade-e-agilidade", "escala-vertical-e-horizontal",
    "ferramentas-de-custos", "gateway-interface-endpoint", "guardduty-inspector-macie-security-hub", "iam-cognito-identity-center",
    "kms-cloudhsm-secrets-manager", "mensageria-e-eventos", "modelos-de-compra", "modelos-de-servico",
    "nat-internet-gateway", "privatelink-transit-gateway-peering", "route-53-cloudfront-global-accelerator",
    "security-groups-network-acls", "shield-waf", "texto-fala-e-traducao",
  ]);
  assert.equal(practiceGroups.reduce((total, group) => total + group.practice.length, 0), 88);
  // A transferência mantém a própria prática, e nenhum grupo tem as duas.
  assert.ok(getComparison("ferramentas-de-transferencia").decisionScenarios);
  assert.ok(practiceGroups.every((group) => !group.decisionScenarios));
  for (const group of practiceGroups) {
    const ids = group.participants.map(({ id }) => id);
    // O nome de apresentação só pode acrescentar hífens opcionais (U+00AD) ao rótulo.
    for (const participant of group.participants.filter(({ practiceLabel }) => practiceLabel)) {
      assert.equal(participant.practiceLabel.replaceAll("\u00ad", ""), participant.label, `${group.id}/${participant.id}`);
      assert.ok(participant.practiceLabel.includes("\u00ad"), `${group.id}/${participant.id}`);
    }
    const own = group.practice.filter((entry) => typeof entry === "string");
    assert.equal(new Set(own).size, own.length, `${group.id}: cenário próprio repetido`);
    assert.ok(own.every((id) => ids.includes(id)), group.id);
    const situations = practiceSituations(group);
    assert.equal(new Set(situations.map(({ id }) => id)).size, situations.length, `${group.id}: IDs repetidos`);
    for (const entry of group.practice.filter((item) => typeof item === "object")) {
      assert.match(entry.id, slug);
      assert.ok(!ids.includes(entry.id), `${group.id}/${entry.id}: o ID de uma situação extra não pode ser o de um participante`);
      assert.ok(ids.includes(entry.answer), `${group.id}/${entry.id}`);
    }
    for (const situation of situations) {
      const entry = group.practice.find((item) => (typeof item === "string" ? item : item.id) === situation.id);
      const scenario = typeof entry === "string" ? group.participants.find(({ id }) => id === entry).scenario : entry;
      const label = `${group.id}/${situation.id}`;
      assert.ok([situation.situation, situation.clue, scenario.reason].every(hasText), label);
      // Cada alternativa tem exatamente uma explicação: outra resposta aceita ou o motivo de não atender.
      const explained = [...Object.keys(scenario.whyNot ?? {}), ...Object.keys(scenario.alsoValid ?? {})];
      assert.deepEqual(explained.sort(), ids.filter((id) => id !== situation.answer).sort(), label);
      assert.equal(situation.options.length, ids.length, label);
      assert.equal(situation.options.filter(({ result }) => result === "correct").length, 1, label);
      const result = (id) => situation.options.find(({ participant }) => participant.id === id).result;
      assert.equal(result(situation.answer), "correct", label);
      for (const id of Object.keys(scenario.alsoValid ?? {})) assert.equal(result(id), "also", `${label} → ${id}`);
      for (const id of Object.keys(scenario.whyNot ?? {})) assert.equal(result(id), "incorrect", `${label} → ${id}`);
      assert.ok(situation.options.every(({ feedback }) => hasText(feedback)), label);
    }
  }
});

test("a situação e a pista não entregam a resposta por nome, forma curta ou jargão curado", () => {
  // Casos sintéticos antes da varredura: se o detector não se comportar assim, o teste falha sem proteger nada.
  assert.ok(mentions("A equipe usa o DataSync toda noite.", "AWS DataSync".replace(/^AWS /, "")));
  assert.ok(mentions("Os dados ficam no Standard IA.", "S3 Standard-IA".replace(/^S3 /, "")), "forma curta com espaço no lugar do hífen");
  assert.ok(mentions("Um grupo de segurança referencia outro.", "grupo de seguranca"), "acentos e caixa");
  assert.ok(mentions("O banco usa SQL Server.", curated["bancos-gerenciados/rds"][0]), "jargão curado");
  assert.ok(!mentions("Uma foto enviada exige uma miniatura.", "Lambda"), "situação neutra");
  assert.ok(!mentions("Uma instância grava quadros temporários.", "Instance Store"), "palavra parcial não conta");
  assert.ok(participantNames(getComparison("armazenamento-aws").participants[0]).includes("s3"), "forma curta do serviço");

  for (const group of practiceGroups) {
    for (const situation of practiceSituations(group)) {
      const label = `${group.id}/${situation.id}`;
      for (const participant of group.participants) {
        for (const name of participantNames(participant)) {
          assert.ok(!mentions(situation.situation, name), `${label}: a situação cita "${name}"`);
          assert.ok(!mentions(situation.clue, name), `${label}: a pista cita "${name}"`);
        }
      }
      for (const term of curated[`${group.id}/${situation.answer}`] ?? []) {
        assert.ok(!mentions(situation.situation, term), `${label}: a situação usa o jargão "${term}"`);
      }
    }
  }
  // Fora do alcance deste teste, e por isso com a revisão editorial (Codex OP 5), a curadoria factual (#187) e a matriz
  // situação × opção da fatia: sinônimo que ninguém listou, paráfrase da característica exclusiva, situação com duas
  // respostas válidas e resposta que sai por eliminação.
});

// Aceite global da fase 1 (#189): a lista dos grupos que ainda mostram "Cenários concretos" só diminui. A fase 1 fecha
// quando ela estiver vazia. Ao admitir uma fatia, tire daqui os grupos que passam a ter prática.
const pendingGroups = ["disponibilidade-e-replicas-rds"];
// #189 (6b): um grupo com `practiceAt` leva à prática que já existe na ficha do fundamento, em vez de repetir as situações.
const linkedGroups = comparisons.filter((group) => group.practiceAt);
test("os grupos que ainda mostram Cenários concretos estão listados por nome", () => {
  const pending = comparisons.filter((group) => !group.practice && !group.decisionScenarios && !group.practiceAt).map(({ id }) => id).sort();
  assert.deepEqual(pending, pendingGroups);
  assert.equal(pending.length + practiceGroups.length + linkedGroups.length + 1, comparisons.length);
});

test("a ordem das situações não coincide com a ordem das opções", () => {
  for (const group of practiceGroups) {
    const ids = group.participants.map(({ id }) => id);
    const answers = practiceSituations(group).map(({ answer }) => ids.indexOf(answer));
    // Situação n nunca tem a opção n como resposta, enquanto houver opções para comparar.
    answers.slice(0, ids.length).forEach((answer, index) => assert.notEqual(answer, index, `${group.id}: situação ${index + 1}`));
    // Nos pares, a terceira situação impede que a segunda resposta saia por eliminação.
    if (ids.length === 2) assert.ok(answers.length >= 3, group.id);
  }
});

test("o HTML da prática mantém justificativas, pistas e retornos recolhidos até a escolha", () => {
  for (const group of practiceGroups) {
    const situations = practiceSituations(group);
    const html = comparisonPractice(group);
    assert.doesNotMatch(html, /<details\b[^>]*\bopen\b/, group.id);
    assert.equal((html.match(/<details\b/g) ?? []).length, situations.length * group.participants.length, group.id);
    const outside = html.replace(detailsBlocks, "");
    // A premissa do grupo, quando existe, fica antes da primeira situação e fora das opções.
    if (group.practicePremise) {
      assert.ok(hasText(group.practicePremise), group.id);
      assert.ok(outside.indexOf(escape(group.practicePremise)) < outside.indexOf('<h3 id="aws-library-compare-practice-1"'), group.id);
    }
    situations.forEach((situation, index) => {
      assert.ok(outside.includes(escape(situation.situation)), `${group.id}/${situation.id}`);
      assert.match(outside, new RegExp(`<h3 id="aws-library-compare-practice-${index + 1}"><span class="aws-decision-count">Situação ${index + 1} de ${situations.length}</span>`));
      for (const { feedback } of situation.options) assert.ok(!outside.includes(escape(feedback)), `${group.id}/${situation.id}: retorno visível antes da escolha`);
      assert.ok(!outside.includes(escape(situation.clue)), `${group.id}/${situation.id}: pista visível antes da escolha`);
    });
    // Uma opção aberta por situação; cada retorno leva à próxima situação ou, no fim, de volta à tabela.
    const names = [...html.matchAll(/<details name="([^"]+)" data-practice-option="([^"]+)">/g)].map(([, name]) => name);
    assert.equal(new Set(names).size, situations.length, group.id);
    const blocks = html.match(detailsBlocks);
    blocks.forEach((block, position) => {
      const index = Math.floor(position / group.participants.length);
      const target = index + 1 < situations.length ? `aws-library-compare-practice-${index + 2}` : "aws-library-compare-table";
      assert.ok(block.includes(`href="#${target}" data-aws-library-section="${target}"`), `${group.id}: vínculo da situação ${index + 1}`);
      assert.match(block, /<p class="aws-decision-verdict"><svg[^>]*aria-hidden="true"[\s\S]*?<\/svg><strong>(?:Atende ao requisito\.|Também atende\.|Não atende ao requisito\.)<\/strong><\/p>/);
    });
  }
});

test("a página troca Cenários concretos pela prática só nos grupos da fatia", () => {
  for (const group of comparisons) {
    const html = comparisonsPage(certification, group.id, group.initial, {});
    const practice = html.includes('class="aws-decisions aws-decisions-compare"');
    assert.equal(practice, Boolean(group.practice), group.id);
    if (group.practice) {
      assert.doesNotMatch(html, /Cenários concretos/, group.id);
      assert.match(html, /<h2 id="aws-library-compare-scenarios">Pratique a escolha<\/h2>/, group.id);
      assert.match(html, /data-aws-library-section="aws-library-compare-scenarios">Pratique a escolha<\/a>/, group.id);
      // A prática cobre todos os participantes, inclusive os que estão fora da seleção da tabela.
      for (const participant of group.participants) assert.ok(html.includes(`data-practice-option="${participant.id}"`), `${group.id}/${participant.id}`);
      if (group.participants.length > 2) assert.match(html, /A analogia e a prática cobrem todos os participantes\./, group.id);
    } else if (group.decisionScenarios) {
      assert.match(html, /data-transfer-choice=/);
      assert.doesNotMatch(html, /Cenários concretos/);
    } else if (group.practiceAt) {
      assert.doesNotMatch(html, /Cenários concretos/, group.id);
      assert.match(html, /data-aws-library-section="aws-library-compare-scenarios">Pratique a escolha<\/a>/, group.id);
    } else {
      assert.match(html, /<h2 id="aws-library-compare-scenarios">Cenários concretos<\/h2>/, group.id);
      assert.match(html, /data-aws-library-section="aws-library-compare-scenarios">Cenários<\/a>/, group.id);
    }
  }
});

test("um grupo com practiceAt leva à prática da ficha do fundamento, sem repetir as situações", () => {
  assert.deepEqual(linkedGroups.map(({ id }) => id).sort(), ["classes-do-s3", "estrategias-de-migracao"]);
  for (const group of linkedGroups) {
    assert.ok(!group.practice && !group.decisionScenarios, group.id);
    // A prática de destino existe e não muda: o teste só confere que ela está lá.
    const target = decisionScenarios[group.practiceAt];
    assert.ok(target?.items.length > 0, group.id);
    // O destino é o fundamento que os participantes já referenciam.
    assert.ok(group.participants.some(({ ref }) => ref[0] === "fundamental" && ref[1] === group.practiceAt), group.id);
    const html = comparisonsPage(certification, group.id, group.initial, {});
    const section = html.match(/<section class="aws-library-detail-section" aria-labelledby="aws-library-compare-scenarios">[\s\S]*?<\/section>/)?.[0] ?? "";
    assert.match(section, /<h2 id="aws-library-compare-scenarios">Pratique a escolha<\/h2>/, group.id);
    assert.ok(section.includes(`data-aws-library-path="clf-c02/fundamentos/${group.practiceAt}"`), group.id);
    assert.ok(section.includes(`${target.items.length} situações`) && section.includes(escape(`"${target.title}"`)), group.id);
    assert.doesNotMatch(section, /<details\b/, group.id);
    if (group.participants.length > 2) assert.match(html, /A analogia e a prática da ficha cobrem todos os participantes\./, group.id);
  }
});

test("o componente não grava nem envia nada", async () => {
  const source = await readFile(new URL("../frontend/aws-comparisons/transfer-decisions.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /\bfetch\(|localStorage|sessionStorage|indexedDB|XMLHttpRequest|sendBeacon|document\.cookie|addEventListener/);
});

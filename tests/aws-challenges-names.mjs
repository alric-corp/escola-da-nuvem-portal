// Nomes por extenso das peças dos Desafios AWS (#257 etapa 2). A fonte é a Biblioteca AWS (#103): o desafio não guarda
// expansão própria, e só a peça que é o próprio serviço recebe o nome da ficha.
import assert from "node:assert/strict";
import test from "node:test";
import { challengeOptionName, challengeOptionService, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeSolutions } from "../frontend/data/aws-challenges/contract.js";
import { challengeDefinitions } from "../frontend/data/aws-challenges/registry.js";
import { awsLibraryService, awsServiceTitle } from "../frontend/data/aws-library/index.js";

const definitions = [...challengeDefinitions.values()];
const option = (challenge, id) => challengeDefinitions.get(challenge).options.find((item) => item.id === id);

// As 20 peças que passam a mostrar sigla e expansão, por desafio e opção, como a ficha da Biblioteca escreve.
const expanded = {
  "clf-integracao-aplicacoes": { sns: "Amazon SNS (Simple Notification Service)", sqs: "Amazon SQS (Simple Queue Service)", ec2: "Amazon EC2 (Elastic Compute Cloud)" },
  "clf-escolha-computacao": { ec2: "Amazon EC2 (Elastic Compute Cloud)", ecs: "Amazon ECS (Elastic Container Service)", eks: "Amazon EKS (Elastic Kubernetes Service)" },
  "clf-escolha-bancos-de-dados": { rds: "Amazon RDS (Relational Database Service)", dms: "AWS DMS (Database Migration Service)", sct: "AWS SCT (Schema Conversion Tool)" },
  "clf-redes-conectividade": { vpc: "Amazon VPC (Virtual Private Cloud)" },
  "clf-armazenamento-objetos-blocos-arquivos": { s3: "Amazon S3 (Simple Storage Service)", ebs: "Amazon EBS (Elastic Block Store)", efs: "Amazon EFS (Elastic File System)" },
  "clf-criptografia-chaves-segredos": { kms: "AWS KMS (Key Management Service)", acm: "AWS ACM (Certificate Manager)" },
  "clf-implantacao-operacao": { cli: "AWS CLI (Command Line Interface)" },
  "clf-ferramentas-da-equipe": { ses: "Amazon SES (Simple Email Service)", sns: "Amazon SNS (Simple Notification Service)", ec2: "Amazon EC2 (Elastic Compute Cloud)", s3: "Amazon S3 (Simple Storage Service)" },
  "clf-grande-migracao-aws": { dms: "AWS DMS (Database Migration Service)", sct: "AWS SCT (Schema Conversion Tool)" },
};

test("nomes · as 22 peças que são o próprio serviço mostram o título da ficha da Biblioteca, e as demais não mudam", () => {
  const seen = {};
  for (const challenge of definitions) {
    for (const item of challenge.options) {
      const service = challengeOptionService(item);
      const shown = challengeOptionName(item);
      if (service?.fullName) {
        assert.equal(shown, awsServiceTitle(service).text, `${challenge.id}/${item.id}`);
        (seen[challenge.id] ??= {})[item.id] = shown;
      } else assert.equal(shown, item.name, `${challenge.id}/${item.id}`);
    }
  }
  assert.deepEqual(seen, expanded);
  assert.equal(definitions.reduce((total, { options }) => total + options.length, 0), 273);
});

test("nomes · a expansão vem da ficha: nome curto e nome oficial por extenso da Biblioteca, sem texto inventado", () => {
  for (const [challenge, names] of Object.entries(expanded)) {
    for (const [id, shown] of Object.entries(names)) {
      const service = challengeOptionService(option(challenge, id));
      assert.equal(service, awsLibraryService(service.slug));
      const { short, expansion } = awsServiceTitle(service);
      assert.equal(shown, `${short} (${expansion})`);
      assert.ok(service.fullName.endsWith(expansion), `${challenge}/${id}`);
      assert.ok(short.endsWith(service.name.replace(/^(?:Amazon|AWS) /, "")), `${challenge}/${id}`);
    }
  }
});

test("nomes · três formas ligam a peça ao serviço, e citar um serviço não basta", () => {
  // (a) nome curto igual ao da Biblioteca.
  assert.equal(challengeOptionService({ name: "Amazon SQS", icon: ["categories", "integration"] })?.slug, "sqs");
  // (b) nome sem a marca vale só com o ícone do próprio serviço.
  assert.equal(challengeOptionService({ name: "S3", icon: ["services", "s3"] })?.slug, "s3");
  assert.equal(challengeOptionService({ name: "S3", icon: ["resources", "s3-standard"] }), undefined);
  assert.equal(challengeOptionService({ name: "S3", icon: ["services", "ebs"] }), undefined);
  // (c) nome por extenso com a sigla entre parênteses.
  assert.equal(challengeOptionService({ name: "AWS Certificate Manager (ACM)", icon: ["services", "acm"] })?.slug, "acm");
  assert.equal(challengeOptionService({ name: "AWS Certificate Manager", icon: ["services", "acm"] }), undefined);
  // Peças que só citam o serviço, conceitos e recursos ficam como o módulo escreveu.
  for (const [challenge, id] of [["clf-identidades-menor-privilegio", "role-instance"], ["clf-identidades-menor-privilegio", "access-key"],
    ["clf-escolha-bancos-de-dados", "ec2-banco"], ["clf-armazenamento-custos", "standard-ia"], ["clf-criptografia-chaves-segredos", "sse-kms"],
    ["clf-armazenamento-objetos-blocos-arquivos", "instance-store"], ["clf-infraestrutura-global", "s3-sp"], ["clf-gerenciamento-financeiro", "data-exports"]]) {
    const item = option(challenge, id);
    assert.equal(challengeOptionService(item), undefined, `${challenge}/${id}`);
    assert.equal(challengeOptionName(item), item.name, `${challenge}/${id}`);
  }
  // Sem expansão na ficha, a peça ligada pela forma sem marca também fica como o módulo escreveu: a marca não é acrescentada.
  assert.equal(challengeOptionService({ name: "Lambda", icon: ["services", "lambda"] })?.slug, "lambda");
  assert.equal(challengeOptionName({ name: "Lambda", icon: ["services", "lambda"] }), "Lambda");
  // Serviço da Biblioteca sem expansão oficial mantém o nome: nada de expansão fictícia.
  for (const [challenge, id] of [["clf-integracao-aplicacoes", "lambda"], ["clf-central-seguranca", "waf"], ["clf-escolha-bancos-de-dados", "dynamodb"]]) {
    const item = option(challenge, id);
    assert.ok(challengeOptionService(item), `${challenge}/${id}`);
    assert.equal(challengeOptionName(item), item.name, `${challenge}/${id}`);
  }
});

test("nomes · o módulo, os IDs e a validação não mudam: o nome por extenso é só apresentação", () => {
  assert.equal(option("clf-integracao-aplicacoes", "sqs").name, "Amazon SQS");
  assert.equal(option("clf-armazenamento-objetos-blocos-arquivos", "s3").name, "S3");
  assert.equal(option("clf-escolha-bancos-de-dados", "dms").name, "AWS Database Migration Service (DMS)");
  for (const challenge of definitions) {
    const placements = new Map(Object.entries(challengeSolutions(challenge)).map(([slot, [first]]) => [slot, first]));
    const renamed = { ...challenge, options: challenge.options.map((item) => ({ ...item, name: challengeOptionName(item) })) };
    assert.deepEqual(validateChallenge(renamed, placements).metRequirements, validateChallenge(challenge, placements).metRequirements, challenge.id);
    assert.equal(validateChallenge(challenge, placements).complete, true, challenge.id);
  }
});

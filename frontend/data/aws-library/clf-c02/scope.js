// Tarefas de referência para o recorte já revisado do CLF-C02 1.3.
// As relações detalhadas entre conceitos e serviços continuam nas fichas de Fundamentos.
const categoryTasks = {
  compute: ["3.3"], containers: ["3.3"], serverless: ["3.3"], storage: ["3.6"],
  database: ["3.4"], networking: ["3.5"], security: ["2.4"], integration: ["3.8"],
  management: ["3.1"], financial: ["4.2"], analytics: ["3.7"], "machine-learning": ["3.7"],
  migration: ["1.3"], "developer-tools": ["3.8"], frontend: ["3.8"], iot: ["3.8"],
  business: ["3.8"], "end-user": ["3.8"], support: ["4.3"],
};

const specificTasks = {
  ec2: ["2.1", "3.3", "4.1"], lambda: ["2.1", "3.3"], outposts: ["3.2", "3.3"],
  rds: ["3.2", "3.4"], cloudfront: ["3.2", "3.5"], "auto-scaling": ["3.3"],
  artifact: ["2.2"], cloudtrail: ["2.2"], config: ["2.2"], "control-tower": ["2.2"],
  organizations: ["2.2", "4.2"], cloudwatch: ["2.2", "3.1"], "trusted-advisor": ["2.4", "4.3"],
  iam: ["2.3"], "iam-identity-center": ["2.3"], cognito: ["2.3"], "directory-service": ["2.3"],
  ram: ["2.3"], "secrets-manager": ["2.3", "2.4"], "service-catalog": ["2.2", "3.1"],
  marketplace: ["3.8", "4.2"], "well-architected-tool": ["1.2"], "compute-optimizer": ["4.2"],
  "license-manager": ["4.2"], "migration-evaluator": ["1.3", "1.4"],
  "health-dashboard": ["4.3"], cli: ["3.1"], codebuild: ["3.1", "3.8"],
  codepipeline: ["3.1", "3.8"], "x-ray": ["3.1", "3.8"],
};

export const clfServiceTasks = ({ slug, category }) => specificTasks[slug] ?? categoryTasks[category];

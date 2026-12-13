// Único ponto que importa catálogo e módulos. Os módulos importam só catalog.js, então não há ciclo.
// Para registrar um desafio novo: adicione o resumo em catalog.js e o módulo na lista abaixo.
import { challengeCatalogOrdered } from "./catalog.js";
import { storageCosts } from "./storage-costs.js";
import { applicationIntegration } from "./application-integration.js";
import { sharedResponsibility } from "./modules/shared-responsibility.js";
import { iamAccess } from "./modules/iam-access.js";
import { securityCenter } from "./modules/security-center.js";
import { globalInfrastructure } from "./modules/global-infrastructure.js";
import { computeChoice } from "./modules/compute-choice.js";
import { databaseChoice } from "./modules/database-choice.js";
import { networkConnectivity } from "./modules/network-connectivity.js";
import { pricingModels } from "./modules/pricing-models.js";
import { financialManagement } from "./modules/financial-management.js";

export const challengeModules = [
  storageCosts, applicationIntegration, sharedResponsibility, iamAccess, securityCenter, globalInfrastructure, computeChoice,
  databaseChoice, networkConnectivity, pricingModels, financialManagement,
];
export const challengeDefinitions = new Map(challengeModules.map((definition) => [definition.id, definition]));
export const challengeDefinition = (id) => challengeDefinitions.get(id);
export { challengeCatalogOrdered };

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
import { cloudEconomics } from "./modules/cloud-economics.js";
import { auditGovernance } from "./modules/audit-governance.js";
import { storageChoice } from "./modules/storage-choice.js";
import { supportResources } from "./modules/support-resources.js";
import { wellArchitected } from "./modules/well-architected.js";
import { adoptionMigration } from "./modules/adoption-migration.js";
import { dataProtection } from "./modules/data-protection.js";
import { deployOperate } from "./modules/deploy-operate.js";
import { dataAnalyticsAi } from "./modules/data-analytics-ai.js";
import { teamStations } from "./modules/team-stations.js";
import { riskReview } from "./modules/risk-review.js";
import { architectForADay } from "./modules/architect-for-a-day.js";
import { whoCanAccess } from "./modules/who-can-access.js";
import { auditDay } from "./modules/audit-day.js";
import { incidentResponse } from "./modules/incident-response.js";
import { greatMigration } from "./modules/great-migration.js";
import { budgetOwner } from "./modules/budget-owner.js";
import { protectingOrganization } from "./modules/protecting-organization.js";
import { unexpectedInvoice } from "./modules/unexpected-invoice.js";

export const challengeModules = [
  storageCosts, applicationIntegration, sharedResponsibility, iamAccess, securityCenter, globalInfrastructure, computeChoice,
  databaseChoice, networkConnectivity, pricingModels, financialManagement,
  cloudEconomics, auditGovernance, storageChoice, supportResources,
  wellArchitected, adoptionMigration, dataProtection, deployOperate, dataAnalyticsAi, teamStations,
  riskReview,
  architectForADay, whoCanAccess, auditDay, incidentResponse,
  greatMigration, budgetOwner, protectingOrganization, unexpectedInvoice,
];
export const challengeDefinitions = new Map(challengeModules.map((definition) => [definition.id, definition]));
export const challengeDefinition = (id) => challengeDefinitions.get(id);
export { challengeCatalogOrdered };

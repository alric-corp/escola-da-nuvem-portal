// Único ponto que importa catálogo e módulos. Os módulos importam só catalog.js, então não há ciclo.
// Para registrar um desafio novo: adicione o resumo em catalog.js e o módulo na lista abaixo.
import { challengeCatalogOrdered } from "./catalog.js";
import { storageCosts } from "./storage-costs.js";
import { applicationIntegration } from "./application-integration.js";

export const challengeModules = [storageCosts, applicationIntegration];
export const challengeDefinitions = new Map(challengeModules.map((definition) => [definition.id, definition]));
export const challengeDefinition = (id) => challengeDefinitions.get(id);
export { challengeCatalogOrdered };

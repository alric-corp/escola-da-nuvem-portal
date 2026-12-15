// Guia da certificação CLF-C02 (#168): módulos de conteúdo integrados, na ordem de guideModuleRegistry.
// #169 (exam), #170 (scheduling) e #171 (policies). O renderizador só mostra os módulos que cumprem o contrato, e links
// para módulos ausentes não aparecem.
import exam from "./exam.js";
import { policies } from "./policies.js";
import { scheduling } from "./scheduling.js";

export const guideModules = Object.freeze([exam, scheduling, policies]);

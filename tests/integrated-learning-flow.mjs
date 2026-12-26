import assert from "node:assert/strict";
import { test } from "node:test";
import { buildLearningIndex } from "../scripts/build-learning-index.mjs";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";
import { createLearningIndex } from "../frontend/aws-learning.js";
import { learningSession, setLearningSession } from "../frontend/learning-sync.js";
import { state } from "../frontend/state.js";
import { finishPractice, freshPractice, ownedPracticePrefix, practiceKey, practiceTimeLimits, startPractice } from "../frontend/practice.js";
import { importPracticeData } from "../frontend/practice-sync.js";
globalThis.location ??= new URL("https://portal.escoladanuvem.org/");
const { animationsForReference } = await import("../frontend/aws-animations-catalog.js");
const { action, modeModel, navigate, practiceGuidance, setting, studyPracticeModels } = await import("../frontend/handlers/practice.js");
import {
  challengeForReference, challengePath, challengesForReference,
} from "../frontend/aws-challenges-navigation.js";
import {
  comparisonPath, comparisonsForReference, getComparison,
} from "../frontend/aws-comparisons/index.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import { challengeCatalog, challengeDomain } from "../frontend/data/aws-challenges/catalog.js";
import { awsLibraryService } from "../frontend/data/aws-library/index.js";
import { practiceCertificationById, practiceExams } from "../frontend/practice-content.js";
import { practiceExamPath, practiceHref, practiceModePath, resolvePracticeRoute } from "../frontend/practice-navigation.js";
import { firstDestinationsOnMain } from "./fixtures/aws-challenges/first-destinations-main.mjs";
import { firstDestinationsOnMainWave2 } from "./fixtures/aws-challenges/first-destinations-main-wave2.mjs";

const index = buildLearningIndex();
const learning = createLearningIndex(index);
const { references: flashcardRefs } = buildFlashcards();

test("#328: referências centrais de Redes, Segurança e Auditoria resolvem desafios válidos sem quebrar primeiros destinos históricos", () => {
  assert.equal(challengeForReference("f:vpc-e-rotas")?.id, "clf-redes-conectividade");
  assert.equal(challengeForReference("f:seguranca-de-redes")?.id, "clf-redes-conectividade");
  assert.equal(challengeForReference("c:direct-connect-vpn")?.id, "clf-redes-conectividade");
  assert.equal(challengeForReference("f:conectividade-e-dns")?.id, "clf-infraestrutura-global");
  assert.deepEqual(
    challengesForReference("f:conectividade-e-dns").map(({ id }) => id),
    ["clf-infraestrutura-global", "clf-redes-conectividade"],
  );
  assert.equal(challengeForReference("c:guardduty-inspector-macie-security-hub")?.id, "clf-central-seguranca");
  assert.equal(challengeForReference("c:shield-waf")?.id, "clf-central-seguranca");
  assert.equal(challengeForReference("f:auditoria-e-observabilidade")?.id, "clf-auditoria-governanca-conformidade");

  for (const entry of challengeCatalog) {
    assert.equal(new Set(entry.related).size, entry.related.length, `duplicata em ${entry.id}`);
    assert.equal(resolveAwsLibraryRoute(challengePath(entry.id)).challenge, entry.id);
    assert.ok(challengeDomain(entry.domainId)?.number >= 1 && challengeDomain(entry.domainId)?.number <= 4, entry.id);
  }

  for (const [ref, expectedId] of Object.entries(firstDestinationsOnMain.refs)) {
    assert.equal(challengeForReference(ref)?.id, expectedId, `main wave1: ${ref}`);
  }
  for (const [ref, expectedId] of Object.entries(firstDestinationsOnMainWave2.refs)) {
    assert.equal(challengeForReference(ref)?.id, expectedId, `main wave2: ${ref}`);
  }
});

test("#328: percurso EC2 em sub-rede privada conecta serviços, fundamentos, animações, comparações, flashcards e desafios sem duplicatas", () => {
  const ec2 = awsLibraryService("ec2");
  const vpc = awsLibraryService("vpc");
  assert.ok(ec2.relatedServices.includes("vpc"), "s:ec2 deve apontar para s:vpc");
  assert.ok(vpc.relatedServices.includes("ec2"), "s:vpc deve apontar para s:ec2");
  assert.equal(new Set(ec2.relatedServices).size, ec2.relatedServices.length);

  const ec2Comparisons = comparisonsForReference("service", "ec2").map(({ group }) => group.id);
  assert.equal(new Set(ec2Comparisons).size, ec2Comparisons.length);
  assert.ok(ec2Comparisons.includes("security-groups-network-acls"));
  assert.ok(ec2Comparisons.includes("nat-internet-gateway"));

  const vpcRoutesComparisons = comparisonsForReference("fundamental", "vpc-e-rotas").map(({ group }) => group.id);
  assert.equal(new Set(vpcRoutesComparisons).size, vpcRoutesComparisons.length);
  for (const expected of ["nat-internet-gateway", "security-groups-network-acls", "gateway-interface-endpoint"]) {
    assert.ok(vpcRoutesComparisons.includes(expected), `f:vpc-e-rotas deve listar c:${expected}`);
    assert.equal(resolveAwsLibraryRoute(comparisonPath(getComparison(expected))).comparison, expected);
  }

  for (const ref of ["s:vpc", "f:vpc-e-rotas", "c:nat-internet-gateway"]) {
    const animIds = animationsForReference(ref).map(({ id }) => id);
    assert.ok(animIds.includes("vpc-internet-gateway"), `${ref} → IGW`);
    assert.ok(animIds.includes("vpc-nat-gateway"), `${ref} → NAT`);
  }

  for (const ref of [
    "s:ec2", "s:vpc", "f:vpc-e-rotas", "f:seguranca-de-redes", "f:conectividade-e-dns",
    "c:nat-internet-gateway", "c:security-groups-network-acls",
    "c:direct-connect-vpn", "c:guardduty-inspector-macie-security-hub", "c:shield-waf",
  ]) {
    assert.ok(flashcardRefs[ref]?.count > 0, `flashcards para ${ref}`);
    assert.ok(challengeForReference(ref), `desafio para ${ref}`);
  }
  // Preserva o invariante da #165: endpoints de VPC têm flashcards, sem falso vínculo a um desafio que não os exercita.
  assert.ok(flashcardRefs["c:gateway-interface-endpoint"]?.count > 0);
  assert.equal(challengeForReference("c:gateway-interface-endpoint"), undefined);
});

test("#328: practiceModePath e resolvePracticeRoute suportam Treino rápido por domínio e falham fechados para domínios inválidos", () => {
  assert.equal(practiceModePath("clf-c02", "quick"), "clf-c02/treino-rapido");
  assert.equal(practiceModePath("clf-c02", "quick", ""), "clf-c02/treino-rapido");
  assert.equal(practiceModePath("clf-c02", "quick", "all"), "clf-c02/treino-rapido");
  assert.equal(practiceModePath("clf-c02", "review", "3"), "clf-c02/revisar-erros");

  const certification = practiceCertificationById("clf-c02");
  for (const domain of certification.domains) {
    const path = practiceModePath("clf-c02", "quick", domain.id);
    assert.equal(path, `clf-c02/treino-rapido/dominio/${domain.id}`);
    const resolved = resolvePracticeRoute(path);
    assert.equal(resolved.screen, "quick");
    assert.equal(resolved.path, path);
    assert.equal(resolved.quickDomainId, domain.id);
    const href = practiceHref(path, "https://portal.escoladanuvem.org/?biblioteca=clf-c02/fundamentos/vpc-e-rotas#topo");
    assert.equal(href, `/?simulados=${encodeURIComponent(path)}`);
  }

  const baseQuick = resolvePracticeRoute("clf-c02/treino-rapido");
  assert.equal(baseQuick.screen, "quick");
  assert.equal(baseQuick.quickDomainId, undefined);

  for (const invalid of [
    "clf-c02/treino-rapido/dominio",
    "clf-c02/treino-rapido/dominio/",
    "clf-c02/treino-rapido/dominio/0",
    "clf-c02/treino-rapido/dominio/5",
    "clf-c02/treino-rapido/dominio/all",
    "clf-c02/treino-rapido/dominio/seguranca",
    "clf-c02/treino-rapido/dominio/3/extra",
  ]) {
    const resolved = resolvePracticeRoute(invalid);
    assert.equal(resolved.screen, "certification", invalid);
    assert.equal(resolved.quickDomainId, undefined, invalid);
    assert.match(resolved.message, /Domínio não encontrado para treino rápido/, invalid);
  }
});

test("#328: relatedDomains deriva os domínios oficiais CLF-C02 a partir do índice de questões e aplica fallback vazio quando indisponível", () => {
  assert.equal(learning.relatedDomains("f:beneficios-da-nuvem")[0]?.id, "1");
  assert.equal(learning.relatedDomains("f:seguranca-de-redes")[0]?.id, "2");
  assert.equal(learning.relatedDomains("c:guardduty-inspector-macie-security-hub")[0]?.id, "2");
  assert.equal(learning.relatedDomains("f:vpc-e-rotas")[0]?.id, "3");
  assert.equal(learning.relatedDomains("s:vpc")[0]?.id, "3");
  assert.equal(learning.relatedDomains("c:nat-internet-gateway")[0]?.id, "3");
  assert.equal(learning.relatedDomains("f:modelos-de-compra")[0]?.id, "4");

  for (const [ref, rows] of Object.entries(index.content).map(([key]) => [key, learning.relatedDomains(key)])) {
    assert.ok(rows.length >= 1, `domínio mapeado para ${ref}`);
    const totalByDomain = rows.reduce((sum, { count }) => sum + count, 0);
    const totalByExam = learning.relatedExams(ref).reduce((sum, { count }) => sum + count, 0);
    assert.equal(totalByDomain, totalByExam, `soma de questões consistente em ${ref}`);
    for (let i = 1; i < rows.length; i += 1) {
      assert.ok(
        rows[i - 1].count > rows[i].count || (rows[i - 1].count === rows[i].count && rows[i - 1].id < rows[i].id),
        `ordem determinística em ${ref}`,
      );
    }
  }

  assert.deepEqual(learning.relatedDomains("s:servico-inexistente"), []);
  assert.deepEqual(learning.relatedExams("s:servico-inexistente"), []);
  const emptyLearning = createLearningIndex({ content: {}, questions: {} }, []);
  assert.deepEqual(emptyLearning.relatedDomains("f:vpc-e-rotas"), []);
});

test("#328: a guarda de estudo espera a confirmação de um início de exame sincronizado", () => {
  const sync = {
    hasLoaded: (kind) => kind === "attempt",
    pending: (kind) => kind === "attempt" ? [{ status: "queued", command: { action: "create", data: { mode: "exam" } } }] : [],
  };
  assert.equal(practiceGuidance("clf-c02", sync), "history");
  assert.equal(practiceGuidance("clf-c02", { ...sync, pending: () => [], now: Date.now }), "ready");
});

test("#328: a guarda distingue banco local ausente de ilegível e conserva um exame em memória da mesma conta", (t) => {
  const previous = { me: state.me, practice: state.practice };
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    Object.assign(state, previous);
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else delete globalThis.localStorage;
  });
  const owner = "conta-local";
  const email = "conta-local@example.test";
  const [exam] = practiceExams;
  const bankKey = practiceKey(email, exam.id);
  const bindingKey = `avanca.practice-owner.v1.${encodeURIComponent(email)}`;
  const persisted = new Map([[bindingKey, owner]]);
  let blockedKey;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem(key) {
      if (key === blockedKey) throw new DOMException("Leitura indisponível", "SecurityError");
      return persisted.get(key) ?? null;
    },
  } });
  state.me = { email, userId: owner };
  state.practice = null;
  assert.equal(practiceGuidance("clf-c02"), "ready", "uma chave ausente confirma que o banco está vazio");

  const model = freshPractice(exam.id);
  assert.ok(startPractice(model, { mode: "exam" }, Date.now()));
  persisted.set(bankKey, JSON.stringify(model));
  assert.equal(practiceGuidance("clf-c02"), "exam");
  blockedKey = bankKey;
  assert.equal(practiceGuidance("clf-c02"), "history", "a disponibilidade do vínculo não confirma a leitura do banco");
  blockedKey = undefined;
  for (const invalid of ["{", "", "{}", JSON.stringify({ ...model, current: {} })]) {
    persisted.set(bankKey, invalid);
    assert.equal(practiceGuidance("clf-c02"), "history", `registro inválido ${invalid}`);
  }

  persisted.set(bankKey, JSON.stringify(model));
  const path = practiceExamPath(exam);
  assert.equal(navigate(path).model.current.id, model.current.id);

  const otherExam = practiceExams[1];
  const otherKey = practiceKey(email, otherExam.id);
  const otherModel = freshPractice(otherExam.id);
  assert.ok(startPractice(otherModel, { mode: "exam" }, Date.now()));
  persisted.set(otherKey, JSON.stringify(otherModel));
  assert.equal(navigate(practiceExamPath(otherExam)).model.current.index, 0);
  otherModel.current.index = 1;
  persisted.set(otherKey, JSON.stringify(otherModel));
  persisted.set(bankKey, "{");
  assert.equal(studyPracticeModels("clf-c02").get(otherExam.id).current.index, 1,
    "a falha de um banco não troca a leitura válida do outro por um cache antigo");
  assert.equal(state.practice.storageError, false, "consultar o histórico não altera a tela de Simulados");
  persisted.delete(otherKey);
  assert.equal(practiceGuidance("clf-c02"), "exam", "preserva o exame já carregado no vínculo atual");
  assert.equal(navigate(path).model.current.id, model.current.id, "a retomada usa o exame já carregado");

  state.practice.storageError = true;
  state.practice.models.set(exam.id, freshPractice(exam.id));
  persisted.set(bankKey, JSON.stringify(model));
  assert.equal(practiceGuidance("clf-c02"), "exam", "o cache vazio após erro de escrita não esconde um exame legível");
  assert.equal(navigate(path).model.current.id, model.current.id);

  state.me = { email, userId: "outra-conta" };
  const protectedKey = `avanca.practice-sub.v1.outra-conta.${exam.id}`;
  assert.equal(practiceGuidance("clf-c02"), "ready", "a chave antiga e o cache pertencem à primeira conta");
  blockedKey = protectedKey;
  assert.equal(practiceGuidance("clf-c02"), "history", "a leitura protegida do banco também é obrigatória");
  blockedKey = undefined;
  assert.equal(practiceGuidance("clf-c02"), "ready");
});

test("#328: histórico remoto confirmado não encobre leitura local incompleta da conta sincronizada", (t) => {
  const previous = { me: state.me, practice: state.practice };
  const previousSync = learningSession();
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    setLearningSession(previousSync);
    Object.assign(state, previous);
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else delete globalThis.localStorage;
  });

  const subject = "conta-sincronizada";
  const email = `${subject}@example.test`;
  const [exam] = practiceExams;
  const now = Date.now();
  const model = freshPractice(exam.id);
  assert.ok(startPractice(model, { mode: "exam" }, now - 1_000));
  const ownedKey = ownedPracticePrefix(subject, exam.id) + model.current.id;
  const protectedKey = `avanca.practice-sub.v1.${subject}.${exam.id}`;
  const legacyKey = practiceKey(email, exam.id);
  const bindingKey = `avanca.practice-owner.v1.${encodeURIComponent(email)}`;
  const persisted = new Map();
  let deniedKey, deniedEnumeration;

  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    get length() {
      if (deniedEnumeration === "length") throw new DOMException("Enumeração indisponível", "SecurityError");
      return persisted.size;
    },
    key(index) {
      if (deniedEnumeration === "key") throw new DOMException("Enumeração indisponível", "SecurityError");
      return [...persisted.keys()][index] ?? null;
    },
    getItem(key) {
      if (key === deniedKey) throw new DOMException("Leitura indisponível", "SecurityError");
      return persisted.get(key) ?? null;
    },
  } });
  state.me = { userId: subject, email };
  state.practice = null;
  const confirmed = [];
  setLearningSession({ subject, hasLoaded: () => true, records: () => confirmed, pending: () => [], now: () => now, stop() {} });

  const guidance = () => practiceGuidance("clf-c02");
  assert.equal(guidance(), "ready");
  persisted.set(ownedKey, JSON.stringify(model.current));
  assert.equal(guidance(), "exam");
  deniedKey = ownedKey;
  assert.equal(guidance(), "history", "a leitura falha só na chave da tentativa própria");
  deniedKey = undefined;
  for (const denied of ["length", "key"]) {
    deniedEnumeration = denied;
    assert.equal(guidance(), "history", `a enumeração falha em ${denied}`);
  }
  deniedEnumeration = undefined;
  for (const invalid of ["{", "", JSON.stringify({ ...model.current, id: "id-diferente-da-chave" })]) {
    persisted.set(ownedKey, invalid);
    assert.equal(guidance(), "history", `registro próprio inválido ${invalid}`);
  }
  const completed = structuredClone(model);
  assert.ok(finishPractice(completed, now));
  persisted.set(ownedKey, JSON.stringify(completed.current));
  assert.equal(guidance(), "ready", "uma tentativa própria concluída e legível não bloqueia o estudo");
  persisted.delete(ownedKey);

  persisted.set(protectedKey, JSON.stringify(model));
  assert.equal(guidance(), "exam");
  persisted.set(protectedKey, "{");
  assert.equal(guidance(), "history", "um registro protegido ilegível também impede confirmar o estado");
  persisted.delete(protectedKey);

  persisted.set(legacyKey, "{");
  persisted.set(bindingKey, "outro-subject");
  assert.equal(guidance(), "ready", "o registro por e-mail de outra conta fica fora da leitura");
  persisted.set(bindingKey, subject);
  assert.equal(guidance(), "history", "o registro por e-mail vinculado deve estar legível");
  persisted.set(legacyKey, JSON.stringify(model));
  assert.equal(guidance(), "exam");
  deniedKey = bindingKey;
  assert.equal(guidance(), "history", "vínculo ilegível não autoriza usar dados por e-mail");
  confirmed.push({ id: model.current.id, version: 1, data: { ...importPracticeData(model.current), status: "active" } });
  assert.equal(guidance(), "exam", "a prova confirmada continua retomável com histórico local ilegível");
});

test("#328: gravar outro banco não remove da guarda o exame que ainda está só em memória", (t) => {
  const previous = { me: state.me, practice: state.practice, view: state.view };
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    Object.assign(state, previous);
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else delete globalThis.localStorage;
  });

  const me = { userId: "erro-gravacao-conta-a", email: "erro-gravacao-a@example.test" };
  const [exam, otherExam] = practiceExams;
  const bankKey = practiceKey(me.email, exam.id);
  const persisted = new Map();
  let deniedWrite = bankKey;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key) => persisted.get(key) ?? null,
    setItem(key, value) {
      if (key === deniedWrite) throw new DOMException("Gravação indisponível", "QuotaExceededError");
      persisted.set(key, value);
    },
  } });
  Object.assign(state, { me, practice: null, view: "practice" });

  const first = navigate(practiceExamPath(exam));
  assert.equal(action("setup"), "question");
  assert.equal(action("start"), "question");
  const firstId = first.model.current.id;
  assert.equal(practiceGuidance("clf-c02"), "exam");
  assert.equal(persisted.has(bankKey), false);

  const other = navigate(practiceExamPath(otherExam));
  assert.equal(action("setup"), "question");
  assert.equal(action("start"), "question");
  action("request-finish");
  action("finish");
  assert.ok(other.model.current.completedAt);
  assert.equal(practiceGuidance("clf-c02"), "exam", "a prova do primeiro banco ainda está ativa");
  assert.equal(navigate(practiceExamPath(exam)).model.current.id, firstId,
    "reabrir o banco conserva a prova que ainda não foi gravada");
  assert.equal(practiceGuidance("clf-c02"), "exam", "reabrir o banco não libera as ações de estudo");

  state.me = { userId: "erro-gravacao-conta-b", email: "erro-gravacao-b@example.test" };
  assert.equal(practiceGuidance("clf-c02"), "ready", "outra conta não herda a prova da memória");
  state.me = me;
  deniedWrite = undefined;
  assert.equal(navigate(practiceExamPath(exam)).model.current.id, firstId);
  assert.equal(action("resume"), "question");
  action("request-finish");
  action("finish");
  assert.equal(practiceGuidance("clf-c02"), "ready", "concluir a prova libera o estudo");
});

test("#328: a mudança de vínculo conserva a guarda da prova da mesma conta", async (t) => {
  const previous = { me: state.me, practice: state.practice, view: state.view };
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    Object.assign(state, previous);
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else delete globalThis.localStorage;
  });

  const me = { userId: "vinculo-recuperado-a", email: "vinculo-recuperado@example.test" };
  const [exam] = practiceExams;
  const bindingKey = `avanca.practice-owner.v1.${encodeURIComponent(me.email)}`;
  const protectedKey = `avanca.practice-sub.v1.${me.userId}.${exam.id}`;
  const legacyKey = practiceKey(me.email, exam.id);
  const stored = new Map([[bindingKey, me.userId]]);
  let bindingUnavailable = true;
  let blockedWriteKey = "";
  let legacyReads = 0;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem(key) {
      if (bindingUnavailable && key === bindingKey) throw new DOMException("Vínculo indisponível", "SecurityError");
      if (key === legacyKey) legacyReads++;
      return stored.get(key) ?? null;
    },
    setItem(key, value) {
      if (key === blockedWriteKey) throw new DOMException("Gravação indisponível", "QuotaExceededError");
      stored.set(key, value);
    },
  } });

  await t.test("prova persistida sem prazo retoma e termina o mesmo ID", () => {
    Object.assign(state, { me, practice: null, view: "practice" });
    const opened = navigate(practiceExamPath(exam));
    assert.equal(action("setup"), "question");
    setting("extended", true);
    setting("time", "none");
    assert.equal(action("start"), "question");
    const protectedAttempt = JSON.parse(stored.get(protectedKey)).current;
    assert.equal(protectedAttempt.id, opened.model.current.id);
    assert.equal(protectedAttempt.deadline, null);
    assert.equal(stored.has(legacyKey), false);
    assert.notEqual(practiceGuidance("clf-c02"), "ready");

    bindingUnavailable = false;
    assert.equal(practiceGuidance("clf-c02"), "exam", "vínculo legível não apaga o exame protegido da conta");
    state.me = { userId: "vinculo-recuperado-b", email: me.email };
    assert.equal(practiceGuidance("clf-c02"), "ready", "outro sub com o mesmo e-mail não herda a prova protegida");
    state.me = me;

    const alternate = freshPractice(exam.id);
    assert.ok(startPractice(alternate, { mode: "study" }, Date.now()));
    stored.set(legacyKey, JSON.stringify(alternate));
    state.practice = null;
    navigate("clf-c02/treino-rapido/dominio/3");
    const { quickGuard } = modeModel();
    assert.ok(quickGuard, "a rota direta mantém a guarda fechada");
    assert.equal(quickGuard.activeExam?.id, protectedAttempt.id, "a rota oferece retomar a prova protegida no mesmo banco");
    const unrelated = structuredClone(alternate);
    assert.ok(finishPractice(unrelated, Date.now()));
    stored.set(legacyKey, JSON.stringify(unrelated));
    assert.equal(practiceGuidance("clf-c02"), "exam", "encerrar outro ID não encerra a prova protegida");
    const legacyBytes = JSON.stringify(alternate);
    stored.set(legacyKey, legacyBytes);

    const recovered = navigate(practiceExamPath(exam));
    assert.equal(recovered.model.current.id, protectedAttempt.id);
    assert.equal(action("resume", "id-de-outra-conta"), undefined, "a ação dirigida exige um ID acessível na conta atual");
    assert.equal(action("resume", protectedAttempt.id), "question");
    action("request-finish");
    action("finish");
    const terminal = JSON.parse(stored.get(protectedKey)).current;
    assert.equal(terminal.id, protectedAttempt.id);
    assert.ok(terminal.completedAt);
    assert.equal(stored.get(legacyKey), legacyBytes, "encerrar a prova não regrava a tentativa de estudo na chave por e-mail");
    assert.equal(practiceGuidance("clf-c02"), "ready");
  });

  await t.test("prova sem gravação sobrevive à recuperação do vínculo e à mudança de banco", () => {
    stored.clear();
    stored.set(bindingKey, me.userId);
    state.practice = null;
    bindingUnavailable = true;
    blockedWriteKey = protectedKey;
    const pending = navigate(practiceExamPath(exam));
    assert.equal(action("setup"), "question");
    assert.equal(action("start"), "question");
    const pendingId = pending.model.current.id;
    assert.equal(stored.has(protectedKey), false);
    bindingUnavailable = false;
    navigate(practiceExamPath(practiceExams[1]));
    assert.equal(practiceGuidance("clf-c02"), "exam", "mudar de banco após recuperar o vínculo mantém a prova não gravada");
    assert.equal(navigate(practiceExamPath(exam)).model.current.id, pendingId);
    assert.equal(action("resume", pendingId), "question");
    blockedWriteKey = "";
    action("request-finish");
    action("finish");
    const savedPending = JSON.parse(stored.get(protectedKey)).current;
    assert.equal(savedPending.id, pendingId);
    assert.ok(savedPending.completedAt);
    assert.equal(stored.has(legacyKey), false, "o rascunho protegido não migra de chave ao encerrar");
    assert.equal(practiceGuidance("clf-c02"), "ready");
  });

  await t.test("o descarte confirmado só limpa a prova protegida na chave de origem", () => {
    stored.clear();
    stored.set(bindingKey, me.userId);
    state.practice = null;
    bindingUnavailable = true;
    const original = navigate(practiceExamPath(exam));
    assert.equal(action("setup"), "question");
    assert.equal(action("start"), "question");
    const id = original.model.current.id;
    const raw = stored.get(protectedKey);
    bindingUnavailable = false;
    const study = freshPractice(exam.id);
    assert.ok(startPractice(study, { mode: "study" }, Date.now()));
    const legacy = JSON.stringify(study);
    stored.set(legacyKey, legacy);

    const recovered = navigate(practiceExamPath(exam));
    assert.equal(action("resume", id), "question");
    blockedWriteKey = protectedKey;
    action("request-discard");
    action("discard");
    assert.equal(recovered.model.current.id, id);
    assert.equal(recovered.storageError, true);
    assert.equal(stored.get(protectedKey), raw);
    assert.equal(practiceGuidance("clf-c02"), "exam");

    blockedWriteKey = "";
    action("request-discard");
    action("discard");
    assert.equal(JSON.parse(stored.get(protectedKey)).current, null);
    assert.equal(stored.get(legacyKey), legacy);
    assert.equal(practiceGuidance("clf-c02"), "ready");
  });

  await t.test("a prova da chave legada sobrevive à falha temporária do vínculo e à mudança de banco", () => {
    stored.clear();
    stored.set(bindingKey, me.userId);
    state.practice = null;
    bindingUnavailable = false;
    blockedWriteKey = legacyKey;
    const opened = navigate(practiceExamPath(exam));
    assert.equal(action("setup"), "question");
    setting("extended", true);
    setting("time", "none");
    assert.equal(action("start"), "question");
    const id = opened.model.current.id;
    assert.equal(stored.has(legacyKey), false);
    assert.equal(stored.has(protectedKey), false);

    bindingUnavailable = true;
    const beforeFailure = legacyReads;
    navigate(practiceExamPath(practiceExams[1]));
    assert.notEqual(practiceGuidance("clf-c02"), "ready");
    assert.equal(legacyReads, beforeFailure, "o banco por e-mail permanece fora da leitura durante a falha do vínculo");
    bindingUnavailable = false;
    assert.equal(practiceGuidance("clf-c02"), "exam", "a volta do vínculo não apaga a prova legada que ficou em memória");
    state.me = { userId: "vinculo-recuperado-b", email: me.email };
    assert.equal(practiceGuidance("clf-c02"), "ready", "a conta com outro sub não herda o rascunho legado");
    state.me = me;

    assert.equal(navigate(practiceExamPath(exam)).model.current.id, id);
    assert.equal(action("resume", id), "question");
    blockedWriteKey = "";
    action("request-finish");
    action("finish");
    const terminal = JSON.parse(stored.get(legacyKey)).current;
    assert.equal(terminal.id, id);
    assert.ok(terminal.completedAt);
    assert.equal(stored.has(protectedKey), false, "a prova legada não muda de chave ao encerrar");
    assert.equal(practiceGuidance("clf-c02"), "ready");
  });
});

test("#328: uma prova iniciada no navegador usa o relógio local com sincronização ligada", (t) => {
  const previous = { me: state.me, practice: state.practice, view: state.view };
  const previousSync = learningSession();
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    setLearningSession(previousSync);
    Object.assign(state, previous);
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else delete globalThis.localStorage;
  });

  const subject = "conta-relogios-distintos";
  let localNow = Date.now();
  const remoteNow = localNow + 2_000;
  t.mock.method(Date, "now", () => localNow);
  const [exam] = practiceExams;
  const minutes = practiceTimeLimits(exam.id)[0];
  const model = freshPractice(exam.id);
  assert.ok(startPractice(model, { mode: "exam", timeLimitMinutes: minutes }, localNow - minutes * 60_000 + 1_000));
  const bankKey = ownedPracticePrefix(subject, exam.id) + model.current.id;
  const persisted = new Map([[bankKey, JSON.stringify(model.current)]]);
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    get length() { return persisted.size; },
    key: (index) => [...persisted.keys()][index] ?? null,
    getItem: (key) => persisted.get(key) ?? null,
  } });
  Object.assign(state, { me: { userId: subject, email: `${subject}@example.test` }, practice: null, view: "practice" });
  setLearningSession({ subject, hasLoaded: () => true, records: () => [], pending: () => [],
    now: () => remoteNow, status: () => "ready", stop() {} });
  navigate("clf-c02/treino-rapido/dominio/3");
  assert.equal(practiceGuidance("clf-c02"), "exam", "o relógio remoto já passou da data-limite");
  assert.equal(modeModel().quickGuard?.activeExam?.id, model.current.id, "retoma a tentativa enquanto resta tempo local");
  localNow = model.current.deadline;
  assert.equal(practiceGuidance("clf-c02"), "ready", "o relógio local libera o treino ao chegar ao prazo");
  assert.equal(modeModel().quickGuard, undefined);
});

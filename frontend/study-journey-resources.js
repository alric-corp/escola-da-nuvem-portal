import { flashCardKey } from "./aws-flashcards.js";
import { createFlashStorage } from "./aws-flashcards-storage.js";

async function readIndex(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error("Índice de estudos indisponível.");
  return response.json();
}

const [references, schedule] = await Promise.all([
  readIndex("./data/aws-flashcards/references.json"),
  readIndex("./data/aws-flashcards/schedule.json"),
]);

export const journeyContent = new Map(Object.entries(references).map(([key, entry]) =>
  [key, { ...entry, key, title: entry.name }]));

export function storedFlashcardSnapshot({ me, certificationId, local, session, locks, memoryOnly, sync }) {
  const cards = schedule.filter((card) => card.certification === certificationId);
  const store = createFlashStorage({ ownerId: me.userId || "local", certificationId, local, session, locks, memoryOnly, sync });
  const progress = store.progress(cards);
  return {
    cards,
    progress,
    localAgendaAvailable: !store.warning().progress,
    agenda: store.confirmedAgenda(cards),
    session: store.loadSession(new Map(cards.map((card) => [flashCardKey(card), card]))),
  };
}

import { awsLibrarySearchTerms, matchesAwsLibrarySearch } from "../../index.js";
import { clfEdition, libraryCoverage } from "../../certifications.js";
import { fundamentalDomains, fundamentalsGuide } from "./domains.js";
import { domain1Topics } from "./domain-1.js";
import { domain2Topics } from "./domain-2.js";
import { domain3Topics } from "./domain-3.js";
import { domain4Topics } from "./domain-4.js";

export { fundamentalDomains, fundamentalsGuide };

const groups = [
  { domain: "1", topics: domain1Topics },
  { domain: "2", topics: domain2Topics },
  { domain: "3", topics: domain3Topics },
  { domain: "4", topics: domain4Topics },
];

export const fundamentals = groups.flatMap(({ domain, topics }) =>
  topics.map((topic) => ({
    ...topic, domain, reviewedAt: topic.reviewedAt ?? fundamentalsGuide.reviewedAt,
    coverage: [libraryCoverage(clfEdition, topic.tasks, "in-scope", "foundational", "reviewed")],
  })),
);

export function filterFundamentals({ query = "", domain = "" } = {}) {
  const terms = awsLibrarySearchTerms(query);
  return fundamentals.filter((topic) =>
    (!domain || topic.tasks.some((task) => task.startsWith(`${domain}.`))) &&
    (!terms.length || matchesAwsLibrarySearch(
      [topic.title, topic.english, topic.summary, ...topic.keywords, ...(topic.aliases || [])], terms,
    )),
  );
}

export const getFundamental = (id) => fundamentals.find((topic) => topic.id === id);
export const fundamentalsForService = (slug) => fundamentals.filter((topic) => topic.services.includes(slug));

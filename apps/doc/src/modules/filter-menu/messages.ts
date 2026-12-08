import type { FilterMenuMessages } from "@botiverse/raft-ui/wip";

const list = new Intl.ListFormat("en", { type: "unit" });

/** The words FilterMenu shows and says, in English. A product writes these in its own catalog. */
export const FILTER_MESSAGES: FilterMenuMessages = {
  button: "Filter",
  buttonApplied: (count) => `Filter, ${count} applied`,
  search: { label: "Search filters", placeholder: "Filter…" },
  noMatch: (query) => `No filter matches “${query}”`,
  match: (field, option) => `${field}: ${option}`,
  chosen: (count) => (count > 0 ? `${count} chosen, opens values` : "opens values"),
  chip: (field, options) => `${field}: ${list.format(options)}`,
  removeChip: (field) => `Clear ${field}`,
  clearAll: "Clear all",
  chips: "Applied filters",
  back: "Back",
  done: "Done",
};

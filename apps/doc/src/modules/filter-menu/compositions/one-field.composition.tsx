import { useState } from "react";
import { LayoutGrid } from "lucide-react";
import { FilterMenu, FilterMenuButton, FilterMenuChips } from "@botiverse/raft-ui/wip";
import type { FilterField, FilterMenuValue } from "@botiverse/raft-ui/wip";
import { FILTER_MESSAGES } from "../messages";

const FIELDS: FilterField[] = [
  {
    key: "category",
    label: "Category",
    icon: <LayoutGrid aria-hidden />,
    options: [
      { value: "communication", label: "Communication" },
      { value: "design", label: "Design" },
      { value: "developer-tools", label: "Developer tools" },
      { value: "productivity", label: "Productivity" },
    ],
  },
];

export function FilterMenuOneFieldContent() {
  const [filters, setFilters] = useState<FilterMenuValue>({ category: ["design"] });
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <FilterMenu
        fields={FIELDS}
        value={filters}
        onValueChange={setFilters}
        messages={FILTER_MESSAGES}
      >
        <div className="flex items-center gap-2">
          <FilterMenuButton />
        </div>
        <FilterMenuChips />
      </FilterMenu>
    </div>
  );
}

import { useCallback, useState } from "react";
import { ArrowDownUp, FileText, LayoutGrid, List } from "lucide-react";
import {
  SegmentedControl,
  SegmentedControlItem,
  SegmentedControlLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectTrigger,
} from "@botiverse/raft-ui";
import {
  FitToolbar,
  FitToolbarGroup,
  FitToolbarPicker,
  FitToolbarSearch,
} from "@botiverse/raft-ui/wip";

const TYPES = [
  { value: "all", label: "All types" },
  { value: "documents", label: "Documents" },
  { value: "pages", label: "Pages" },
  { value: "charts", label: "Charts" },
] as const;

const SORTS = [
  { value: "updated", label: "Last updated" },
  { value: "created", label: "Date created" },
  { value: "name", label: "Name" },
] as const;

/**
 * A list's filter row: its search is a filter like the pickers beside it, so
 * it is a FitToolbarSearch, which rests on their seam outline, not a plain
 * InputGroup with a form field's border (Input › Rules).
 */
export function InputGroupFilterRowComposition() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>("all");
  const [sort, setSort] = useState<string>("updated");
  const [view, setView] = useState("grid");
  const handleTypeChange = useCallback((value: string | null) => setType(value ?? "all"), []);
  const handleSortChange = useCallback((value: string | null) => setSort(value ?? "updated"), []);
  const typeLabel = TYPES.find((option) => option.value === type)!.label;
  const sortLabel = SORTS.find((option) => option.value === sort)!.label;

  return (
    <FitToolbar aria-label="Artifacts" wrap className="w-full gap-2">
      <FitToolbarSearch
        aria-label="Search artifacts"
        placeholder="Search artifacts"
        clearLabel="Clear search"
        value={query}
        onValueChange={setQuery}
      />
      <FitToolbarGroup overflow="scroll" wrapOrder={30} className="gap-2">
        <Select value={type} onValueChange={handleTypeChange} items={TYPES} modal={false}>
          <FitToolbarPicker
            trigger={<SelectTrigger />}
            icon={<FileText />}
            labelOrder={20}
            value={type === "all" ? undefined : typeLabel}
          >
            Type
          </FitToolbarPicker>
          <SelectContent className="w-[180px]">
            <SelectList>
              {TYPES.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <SelectItemText>{option.label}</SelectItemText>
                  <SelectItemIndicator />
                </SelectItem>
              ))}
            </SelectList>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={handleSortChange} items={SORTS} modal={false}>
          <FitToolbarPicker
            trigger={<SelectTrigger />}
            icon={<ArrowDownUp />}
            labelOrder={10}
            aria-label={`Sort ${sortLabel}`}
          >
            {sortLabel}
          </FitToolbarPicker>
          <SelectContent className="w-[180px]">
            <SelectList>
              {SORTS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <SelectItemText>{option.label}</SelectItemText>
                  <SelectItemIndicator />
                </SelectItem>
              ))}
            </SelectList>
          </SelectContent>
        </Select>
      </FitToolbarGroup>
      <FitToolbarGroup firstLine className="ms-auto gap-2">
        <SegmentedControl aria-label="View" value={view} onValueChange={setView}>
          <SegmentedControlItem value="grid">
            <LayoutGrid />
            <SegmentedControlLabel>Grid</SegmentedControlLabel>
          </SegmentedControlItem>
          <SegmentedControlItem value="list">
            <List />
            <SegmentedControlLabel>List</SegmentedControlLabel>
          </SegmentedControlItem>
        </SegmentedControl>
      </FitToolbarGroup>
    </FitToolbar>
  );
}

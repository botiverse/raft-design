import { CircleDot, UserRound } from "lucide-react";
import { useCallback, useState } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItemLabel,
  DropdownMenuTrigger,
} from "@botiverse/raft-ui";
import {
  FilterChip,
  FilterChipRemove,
  FilterChipRow,
  FilterChipTrigger,
} from "@botiverse/raft-ui/wip";

const STATUSES = ["Todo", "In progress", "Done"];
const list = new Intl.ListFormat("en", { type: "unit" });

export function FilterChipChipRowContent() {
  const [status, setStatus] = useState(["In progress", "Done"]);
  const [assignee, setAssignee] = useState(true);
  const toggle = useCallback(
    (value: string, checked: boolean) =>
      setStatus((current) =>
        checked
          ? STATUSES.filter((each) => each === value || current.includes(each))
          : current.filter((each) => each !== value),
      ),
    [],
  );
  const clearStatus = useCallback(() => setStatus([]), []);
  const clearAssignee = useCallback(() => setAssignee(false), []);
  const clearAll = useCallback(() => {
    setStatus([]);
    setAssignee(false);
  }, []);
  // The line is there only while a filter applies.
  if (status.length === 0 && !assignee) return null;
  return (
    <div className="w-full max-w-xl">
      <FilterChipRow
        aria-label="Applied filters"
        end={
          <Button variant="ghost" size="md" onClick={clearAll}>
            Clear all
          </Button>
        }
      >
        {status.length > 0 ? (
          <FilterChip>
            <DropdownMenu>
              <DropdownMenuTrigger render={<FilterChipTrigger />}>
                <CircleDot aria-hidden />
                <span>Status: {list.format(status)}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent aria-label="Status">
                {STATUSES.map((value) => (
                  <StatusItem
                    key={value}
                    value={value}
                    checked={status.includes(value)}
                    onToggle={toggle}
                  />
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <FilterChipRemove aria-label="Clear Status" onClick={clearStatus} />
          </FilterChip>
        ) : null}
        {assignee ? (
          <FilterChip>
            <DropdownMenu>
              <DropdownMenuTrigger render={<FilterChipTrigger />}>
                <UserRound aria-hidden />
                <span>Assignee: Kirby</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent aria-label="Assignee">
                <DropdownMenuCheckboxItem checked onCheckedChange={setAssignee}>
                  <DropdownMenuItemLabel>Kirby</DropdownMenuItemLabel>
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <FilterChipRemove aria-label="Clear Assignee" onClick={clearAssignee} />
          </FilterChip>
        ) : null}
      </FilterChipRow>
    </div>
  );
}

function StatusItem({
  value,
  checked,
  onToggle,
}: {
  value: string;
  checked: boolean;
  onToggle: (value: string, checked: boolean) => void;
}) {
  const change = useCallback((next: boolean) => onToggle(value, next), [onToggle, value]);
  return (
    <DropdownMenuCheckboxItem checked={checked} onCheckedChange={change} closeOnClick={false}>
      <DropdownMenuItemLabel>{value}</DropdownMenuItemLabel>
    </DropdownMenuCheckboxItem>
  );
}

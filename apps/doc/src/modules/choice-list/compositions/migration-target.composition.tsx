import { useState } from "react";
import { Info } from "lucide-react";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  helperText,
  Text,
} from "@botiverse/raft-ui";
import { ChoiceList, PopoverBody } from "@botiverse/raft-ui/wip";

function ComputerDetails({ name, details }: { name: string; details: string }) {
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-md" aria-label={`${name} details`} />}
      >
        <Info />
      </PopoverTrigger>
      <PopoverContent className="w-[300px]">
        <PopoverBody>
          <PopoverTitle>{name}</PopoverTitle>
          <Text.Sans size="small">{details}</Text.Sans>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
}

const COMPUTERS = [
  {
    value: "studio-mac",
    label: "Studio Mac",
    meta: [
      "Claude Max · 5h 72% left · this week 40% left",
      // Every fact here is compared, so the line wraps by groups instead of cutting.
      {
        groups: [
          ["Claude Code", "Codex"],
          ["3 agents", "RAM 62% used", "Disk 40% used"],
        ],
      },
    ],
    action: (
      <ComputerDetails
        name="Studio Mac"
        details="macOS 15 · 64 GB memory · daemon 1.0.52. Kirby's workspace moves here in one step."
      />
    ),
  },
  {
    value: "hetzner-ex63-2",
    label: "hetzner-ex63-2",
    meta: [
      <>
        Claude Max · 5h <span className="text-warning-strong">used up</span> · this week 12% left
      </>,
      { groups: [["Claude Code"], ["9 agents", "RAM 81% used", "Disk 76% used"]] },
    ],
    action: (
      <ComputerDetails
        name="hetzner-ex63-2"
        details="Linux x64 · 128 GB memory · daemon 1.0.52. The 5-hour window resets at 14:00."
      />
    ),
  },
  {
    value: "old-laptop",
    label: "old-laptop",
    meta: ["No Claude login", "Offline since Monday"],
    disabled: true,
  },
  {
    value: "raft-cloud",
    label: "Raft Cloud",
    // A consequence of choosing the row: a HelperText. The rows' data is meta.
    description: helperText("Its agents can't reach files on your computers", {
      why: "consequence",
      about: "computer",
    }),
    meta: "Runs in Raft's cloud",
  },
];

export function ChoiceListMigrationTargetComposition() {
  const [target, setTarget] = useState<string | null>("studio-mac");
  return (
    <div className="w-104 max-w-full">
      <ChoiceList
        aria-label="Move Kirby to"
        searchLabel="Search computers"
        clearSearchLabel="Clear search"
        noMatchLabel="No matches"
        items={COMPUTERS}
        value={target}
        onValueChange={setTarget}
      />
    </div>
  );
}

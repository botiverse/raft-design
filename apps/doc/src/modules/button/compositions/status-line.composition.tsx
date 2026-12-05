import { useCallback, useState } from "react";
import { Badge, Button } from "@botiverse/raft-ui";

export function ButtonStatusLineContent() {
  const [checking, setChecking] = useState(false);
  const recheck = useCallback(() => {
    setChecking(true);
    window.setTimeout(() => setChecking(false), 1200);
  }, []);

  return (
    <div className="flex w-80 flex-col gap-1">
      <span className="text-body font-bold">Wug</span>
      <div className="flex items-center gap-2">
        <Badge appearance="soft" variant="warning">
          Can't reach its computer
        </Badge>
        <Button
          variant="outline"
          size="compact"
          loading={checking}
          loadingLabel="Checking"
          onClick={recheck}
        >
          Retry
        </Button>
      </div>
    </div>
  );
}

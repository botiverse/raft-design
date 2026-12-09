import { Timecode, TimecodeCurrent, TimecodeDuration } from "@botiverse/raft-ui/wip";

export function TimecodePreviewContent() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Timecode>
        <TimecodeCurrent value={42.567} />
        <TimecodeDuration value={135} />
      </Timecode>
      <Timecode>
        <TimecodeCurrent value={3723.004} />
      </Timecode>
      <Timecode precision="seconds">
        <TimecodeCurrent value={42.567} />
        <TimecodeDuration value={135} />
      </Timecode>
    </div>
  );
}

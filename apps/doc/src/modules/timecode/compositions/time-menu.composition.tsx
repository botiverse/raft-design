import { Copy, Link2, MessageSquare } from "lucide-react";
import { useCallback, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@botiverse/raft-ui";
import {
  formatTimecode,
  Timecode,
  TimecodeCurrent,
  TimecodeDuration,
  useVideoControlsMenuFocus,
  VideoControls,
  VideoControlsButton,
  VideoControlsRow,
} from "@botiverse/raft-ui/wip";

/** The time on the control bar, and its menu: put it on the comment, copy it, copy a link to it. */
export function TimeMenu({
  time,
  duration,
  onAnchorTime,
  onCopied,
}: {
  time: number;
  duration?: number;
  onAnchorTime: () => void;
  onCopied?: (text: string) => void;
}) {
  const focus = useVideoControlsMenuFocus();
  const now = formatTimecode(time);
  const copy = useCallback(
    (text: string) => {
      void navigator.clipboard?.writeText(text).catch(() => {});
      onCopied?.(text);
    },
    [onCopied],
  );
  const copyTime = useCallback(() => copy(now), [copy, now]);
  const copyLink = useCallback(
    () => copy(`https://app.raft.build/f/trial-07#t=${time.toFixed(3)}`),
    [copy, time],
  );

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        onPointerDown={focus.triggerProps.onPointerDown}
        onKeyDown={focus.triggerProps.onKeyDown}
        aria-label={`Current time ${now}`}
        render={<VideoControlsButton size="text" />}
      >
        <Timecode>
          <TimecodeCurrent value={time} />
          {duration === undefined ? null : <TimecodeDuration value={duration} />}
        </Timecode>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" finalFocus={focus.finalFocus}>
        <DropdownMenuItem onClick={onAnchorTime}>
          <MessageSquare />
          Comment at {now}
          <DropdownMenuShortcut>T</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={copyTime}>
          <Copy />
          Copy time
        </DropdownMenuItem>
        <DropdownMenuItem onClick={copyLink}>
          <Link2 />
          Copy link to this moment
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TimecodeTimeMenuContent() {
  const [done, setDone] = useState<string | null>(null);
  const handleAnchorTime = useCallback(() => setDone("Comment at 0:42.567"), []);
  const handleCopied = useCallback((text: string) => setDone(`Copied ${text}`), []);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <VideoControls aria-label="Video controls">
        <VideoControlsRow>
          <TimeMenu
            time={42.567}
            duration={135}
            onAnchorTime={handleAnchorTime}
            onCopied={handleCopied}
          />
        </VideoControlsRow>
      </VideoControls>
      {/* @docs-source-strip-start */}
      <p role="status" className="text-caption text-foreground-hint">
        {done ?? " "}
      </p>
      {/* @docs-source-strip-end */}
    </div>
  );
}

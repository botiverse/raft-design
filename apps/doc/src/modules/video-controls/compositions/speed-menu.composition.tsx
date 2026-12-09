import { useCallback, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Kbd,
} from "@botiverse/raft-ui";
import {
  PLAYBACK_RATES,
  useVideoControlsMenuFocus,
  VideoControls,
  VideoControlsButton,
  VideoControlsRow,
  VideoControlsSpacer,
} from "@botiverse/raft-ui/wip";

/** The speed button (`1×`) and its menu, from 0.25× to 2×. */
export function SpeedMenu({
  rate,
  onRateChange,
}: {
  rate: number;
  onRateChange: (rate: number) => void;
}) {
  const focus = useVideoControlsMenuFocus();
  const handleValueChange = useCallback(
    (value: unknown) => onRateChange(Number(value)),
    [onRateChange],
  );

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        onPointerDown={focus.triggerProps.onPointerDown}
        onKeyDown={focus.triggerProps.onKeyDown}
        aria-label={`Speed ${rate}×`}
        render={<VideoControlsButton size="text" />}
      >
        {rate}×
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" finalFocus={focus.finalFocus}>
        <DropdownMenuLabel>
          Speed <Kbd>&lt;</Kbd> <Kbd>&gt;</Kbd>
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup value={rate} onValueChange={handleValueChange}>
          {PLAYBACK_RATES.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>
              {option === 1 ? "Normal" : `${option}×`}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function VideoControlsSpeedMenuContent() {
  const [rate, setRate] = useState(1);

  return (
    <VideoControls aria-label="Video controls" className="max-w-md">
      <VideoControlsRow>
        <VideoControlsSpacer />
        <SpeedMenu rate={rate} onRateChange={setRate} />
      </VideoControlsRow>
    </VideoControls>
  );
}

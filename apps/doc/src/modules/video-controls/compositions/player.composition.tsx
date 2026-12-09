import {
  Clock,
  Maximize,
  Pause,
  PictureInPicture2,
  Play,
  Send,
  StepBack,
  StepForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, KeyboardEvent, MouseEvent } from "react";
import type { VideoPlayback } from "@botiverse/raft-ui/wip";
import {
  Avatar,
  AvatarFallback,
  Button,
  Composer,
  ComposerActions,
  ComposerInput,
  ComposerMeta,
  ComposerRoot,
  ComposerSubmit,
  ComposerToolbar,
} from "@botiverse/raft-ui";
import {
  CommentCard,
  CommentEntry,
  CommentEntryAuthor,
  CommentEntryBody,
  CommentEntryHeader,
  ComposerAnchor,
  ComposerAnchorRemove,
  formatTimecode,
  Scrubber,
  ScrubberBuffered,
  ScrubberControl,
  ScrubberIndicator,
  ScrubberMarker,
  ScrubberMarkers,
  ScrubberThumb,
  Timecode,
  TimecodeCurrent,
  useVideoPlayback,
  useVideoShortcuts,
  useVideoTime,
  VideoControls,
  VideoControlsButton,
  VideoControlsRow,
  VideoControlsSpacer,
} from "@botiverse/raft-ui/wip";
import { TimeMenu } from "#/modules/timecode/compositions/time-menu.composition.tsx";
import { VIDEO_CLIP_SRC } from "../video-controls.fixtures.ts";
import { SpeedMenu } from "./speed-menu.composition.tsx";

type VideoComment = { id: number; time: number | null; body: string };

// The time moves every frame: only these two re-render with it, not the composer.
type Playback = Omit<VideoPlayback, "ref">;

function PlayerScrubber({
  playback,
  comments,
  onSeekToComment,
}: {
  playback: Playback;
  comments: VideoComment[];
  onSeekToComment: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const time = useVideoTime(playback);

  return (
    <Scrubber value={time} max={playback.duration} onValueChange={playback.seek}>
      {comments.some((comment) => comment.time !== null) ? (
        <ScrubberMarkers>
          {comments.map((comment) =>
            comment.time === null ? null : (
              <ScrubberMarker
                key={comment.id}
                value={comment.time}
                data-time={comment.time}
                aria-label={`Comment at ${formatTimecode(comment.time)}`}
                onClick={onSeekToComment}
              />
            ),
          )}
        </ScrubberMarkers>
      ) : null}
      <ScrubberControl>
        <ScrubberBuffered value={playback.bufferedEnd} />
        <ScrubberIndicator />
        <ScrubberThumb aria-label="Seek" />
      </ScrubberControl>
    </Scrubber>
  );
}

function PlayerTimeMenu({
  playback,
  onAnchorTime,
}: {
  playback: Playback;
  onAnchorTime: () => void;
}) {
  const time = useVideoTime(playback);
  return <TimeMenu time={time} duration={playback.duration} onAnchorTime={onAnchorTime} />;
}

export function VideoControlsPlayerContent() {
  // The clip is 30 fps; a real file's frame rate comes with the file.
  const { ref: videoRef, ...playback } = useVideoPlayback({ frameRate: 30 });
  const { getCurrentTime, seek, stepFrame } = playback;
  const player = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState("");
  // The time the comment being written is about: taken at its first keystroke, `null` once removed.
  const [anchor, setAnchor] = useState<number | null | undefined>(undefined);
  const [comments, setComments] = useState<VideoComment[]>([]);

  const anchorNow = useCallback(() => {
    setAnchor(getCurrentTime());
    input.current?.focus();
  }, [getCurrentTime]);
  const removeAnchor = useCallback(() => setAnchor(null), []);
  const fullScreen = useCallback(
    () => void player.current?.requestFullscreen?.().catch(() => {}),
    [],
  );
  const previousFrame = useCallback(() => stepFrame(-1), [stepFrame]);
  const nextFrame = useCallback(() => stepFrame(1), [stepFrame]);
  const seekToComment = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => seek(Number(event.currentTarget.dataset.time)),
    [seek],
  );

  const onPlayerKeyDown = useVideoShortcuts(playback, {
    onAnchorTime: anchorNow,
    onToggleFullscreen: fullScreen,
  });

  const send = useCallback(() => {
    if (!draft.trim()) return;
    setComments((list) => [
      ...list,
      { id: list.length + 1, time: anchor ?? null, body: draft.trim() },
    ]);
    setDraft("");
    setAnchor(undefined);
    player.current?.focus();
  }, [anchor, draft]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      send();
    },
    [send],
  );

  const handleDraftChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      const next = event.currentTarget.value;
      if (!draft && next && anchor === undefined) setAnchor(getCurrentTime());
      setDraft(next);
    },
    [anchor, getCurrentTime, draft],
  );

  const handleComposerKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Escape") {
        // The first Esc leaves the composer; it doesn't reach a preview's own Esc.
        event.preventDefault();
        event.stopPropagation();
        player.current?.focus();
      } else if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        send();
      }
    },
    [send],
  );

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-container border border-line-seam bg-layer-sidebar lg:flex-row">
      <div
        ref={player}
        tabIndex={-1}
        role="region"
        aria-label="Video"
        onKeyDown={onPlayerKeyDown}
        className="flex min-w-0 flex-1 flex-col outline-none"
      >
        <video
          ref={videoRef}
          src={VIDEO_CLIP_SRC}
          preload="auto"
          muted
          playsInline
          onClick={playback.togglePlaying}
          className="aspect-video w-full bg-black object-contain"
        />
        <VideoControls aria-label="Video controls">
          <PlayerScrubber playback={playback} comments={comments} onSeekToComment={seekToComment} />
          <VideoControlsRow>
            <VideoControlsButton
              aria-label={playback.playing ? "Pause" : "Play"}
              onClick={playback.togglePlaying}
            >
              {playback.playing ? <Pause /> : <Play />}
            </VideoControlsButton>
            <VideoControlsButton aria-label="Previous frame" onClick={previousFrame}>
              <StepBack />
            </VideoControlsButton>
            <VideoControlsButton aria-label="Next frame" onClick={nextFrame}>
              <StepForward />
            </VideoControlsButton>
            <PlayerTimeMenu playback={playback} onAnchorTime={anchorNow} />
            <VideoControlsSpacer />
            <SpeedMenu rate={playback.playbackRate} onRateChange={playback.setPlaybackRate} />
            <VideoControlsButton
              aria-label={playback.muted ? "Unmute" : "Mute"}
              aria-pressed={playback.muted}
              onClick={playback.toggleMuted}
              className="@max-[40rem]/video-controls:hidden"
            >
              {playback.muted ? <VolumeX /> : <Volume2 />}
            </VideoControlsButton>
            {playback.canPictureInPicture ? (
              <VideoControlsButton
                aria-label="Picture in picture"
                aria-pressed={playback.pictureInPicture}
                onClick={playback.togglePictureInPicture}
                className="@max-[40rem]/video-controls:hidden"
              >
                <PictureInPicture2 />
              </VideoControlsButton>
            ) : null}
            <VideoControlsButton aria-label="Full screen" onClick={fullScreen}>
              <Maximize />
            </VideoControlsButton>
          </VideoControlsRow>
        </VideoControls>
      </div>
      <aside
        aria-label="Comments"
        className="flex min-h-0 flex-col gap-3 border-line-seam p-3 max-lg:border-t lg:w-80 lg:shrink-0 lg:border-l"
      >
        {comments.map((comment) => (
          <CommentCard key={comment.id}>
            <CommentEntry>
              <CommentEntryHeader>
                <Avatar size="xs" type="human">
                  <AvatarFallback>Y</AvatarFallback>
                </Avatar>
                <CommentEntryAuthor>you</CommentEntryAuthor>
              </CommentEntryHeader>
              <CommentEntryBody>
                {comment.time === null ? null : (
                  <Button
                    size="compact"
                    variant="ghost"
                    data-time={comment.time}
                    aria-label={`Play from ${formatTimecode(comment.time)}`}
                    onClick={seekToComment}
                  >
                    <Timecode>
                      <TimecodeCurrent value={comment.time} />
                    </Timecode>
                  </Button>
                )}{" "}
                {comment.body}
              </CommentEntryBody>
            </CommentEntry>
          </CommentCard>
        ))}
        <ComposerRoot onSubmit={handleSubmit}>
          <Composer>
            {anchor === undefined || anchor === null ? null : (
              <ComposerAnchor>
                <Clock aria-hidden />
                at {formatTimecode(anchor)}
                <ComposerAnchorRemove aria-label="Comment without a time" onClick={removeAnchor}>
                  <X />
                </ComposerAnchorRemove>
              </ComposerAnchor>
            )}
            <ComposerInput
              ref={input}
              aria-label="Comment"
              placeholder="Comment at the current time"
              value={draft}
              onChange={handleDraftChange}
              onKeyDown={handleComposerKeyDown}
            />
            <ComposerToolbar>
              <ComposerActions />
              <ComposerMeta>
                <ComposerSubmit size="icon-md" aria-label="Send" disabled={!draft.trim()}>
                  <Send />
                </ComposerSubmit>
              </ComposerMeta>
            </ComposerToolbar>
          </Composer>
        </ComposerRoot>
      </aside>
    </div>
  );
}

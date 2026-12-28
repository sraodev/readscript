"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { useSettings } from "@/lib/mac/settings";
import { usePrompter } from "@/lib/mac/use-prompter";
import { useRecorder } from "@/lib/mac/use-recorder";
import { formatTime } from "@/lib/teleprompter-utils";
import { CameraPreview, RecordingDot } from "./Camera";
import { PauseIcon, PlayIcon } from "./icons";
import { PrompterLines, type Row } from "./PrompterLines";

const READY_WIDTH = 300;
const PREVIEW_HEIGHT = 153;
const PROBLEM_HEIGHT = 62;
const COUNTDOWN_WIDTH = 185;
const READING_WIDTH = 520;
const SIDE_PADDING = 28;
const EASE = "0.35s cubic-bezier(0.3, 0.7, 0.2, 1)";
const DIM = "#83838C";

/** The rounded corner that joins the Island to the top edge of the screen. */
function Ear({ side }: { side: "left" | "right" }) {
  const corner = side === "left" ? "0 100%" : "100% 100%";
  return (
    <span
      aria-hidden
      className="absolute top-0 size-[11px]"
      style={{ [side]: -11, background: `radial-gradient(circle at ${corner}, transparent 10.5px, #000 11px)` }}
    />
  );
}

/**
 * The script at the top of the screen. On a Mac with a camera notch it grows out of
 * the notch; on other screens it is a floating bar.
 */
export function IslandView() {
  const { textScale } = useSettings();
  const notch = window.readscript.session.info?.notch ?? null;
  const prompter = usePrompter({
    maxWidth: READING_WIDTH - 2 * SIDE_PADDING,
    fontSize: 26 * textScale,
    fontWeight: 500,
  });
  const { camera, waiting, recording, problem } = useRecorder(prompter?.title ?? "", prompter?.phase);
  const [hover, setHover] = useState(false);

  if (!prompter) return null;
  const { phase, actions } = prompter;
  const notice = problem ?? prompter.notice;

  const pointerOver = (inside: boolean) => {
    setHover(inside);
    window.readscript.session.setHover(inside);
  };

  const band = notch?.height ?? 0;
  const paused = phase === "paused";
  const inProgress = phase === "reading" || paused;
  const controls = inProgress && (hover || paused);
  const rows: Row[] = [
    { fontSize: 26 * textScale, lineHeight: 38 * textScale, fontWeight: 500, color: "#fff" },
    { fontSize: 22 * textScale, lineHeight: 34 * textScale, fontWeight: 400, color: DIM },
  ];
  const textHeight = rows[0].lineHeight + rows[1].lineHeight;

  let width = READING_WIDTH;
  let height = band + (notch ? 6 : 16) + textHeight + (controls ? 68 : 18);
  if (phase === "ready") {
    width = READY_WIDTH;
    height = band + 56 + (camera || waiting ? PREVIEW_HEIGHT + 8 : 0) + (problem ? PROBLEM_HEIGHT : 0);
  } else if (phase === "countdown") {
    width = notch?.width ?? COUNTDOWN_WIDTH;
    height = band + 72;
  }

  const timeLeft = (
    <span className="text-[14px] text-[#B4B4BC] tabular-nums">{formatTime(Math.ceil(prompter.secondsLeft))}</span>
  );
  const closeButton = (
    <button
      type="button"
      aria-label="Close"
      onClick={actions.close}
      className="glass-button size-7"
    >
      <X aria-hidden size={14} strokeWidth={2.5} />
    </button>
  );
  const paceButton = (label: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="glass-button h-9 w-[76px] text-[14px] font-medium">
      {label}
    </button>
  );

  return (
    <div className="flex justify-center">
      <div
        className="relative"
        style={{ width, transition: `width ${EASE}` }}
        onMouseEnter={() => pointerOver(true)}
        onMouseLeave={() => pointerOver(false)}
      >
        {notch && <Ear side="left" />}
        {notch && <Ear side="right" />}
        <div
          className="overflow-hidden bg-black text-white"
          style={{ height, borderRadius: notch ? "0 0 26px 26px" : 26, transition: `height ${EASE}` }}
        >
          {/* Beside the camera. The middle of this strip is behind the notch itself. */}
          {notch && (
            <div className="flex items-center justify-between pr-2.5 pl-5" style={{ height: band }}>
              <span className="flex items-center gap-2.5">
                {recording && <RecordingDot />}
                {hover && inProgress && timeLeft}
              </span>
              {hover && phase !== "countdown" && <span className="ml-auto">{closeButton}</span>}
            </div>
          )}

          {!notch && recording && <RecordingDot className="absolute top-4 left-4" />}

          {phase === "ready" && (camera || waiting) && (
            <CameraPreview camera={camera} className="mx-auto mt-3 -mb-1 block h-[153px] w-[272px] rounded-2xl" />
          )}
          {phase === "ready" && (
            <div
              className="mac-fade relative left-1/2 flex -translate-x-1/2 items-center justify-between gap-3 pr-3.5 pl-5"
              style={{ width: READY_WIDTH, paddingTop: notch ? 6 : 10 }}
            >
              <span className="min-w-0 truncate text-[15px] font-medium">{prompter.title || "Untitled"}</span>
              <span className="flex flex-none items-center gap-1">
                {!notch && hover && closeButton}
                <button
                  type="button"
                  aria-label={camera ? "Start and record" : "Start"}
                  onClick={actions.toggle}
                  className={`flex size-9 items-center justify-center rounded-full ${
                    camera ? "bg-[#FF3B30] text-white" : "bg-white text-black"
                  }`}
                >
                  <PlayIcon size={16} />
                </button>
              </span>
            </div>
          )}

          {phase === "ready" && problem && (
            <p role="status" className="mx-auto w-[260px] pt-1.5 text-[12px] leading-[15px] text-[#B4B4BC]">
              {problem}
            </p>
          )}

          {phase === "countdown" && (
            <div
              key={prompter.count}
              className="mac-fade text-center text-[44px] leading-[52px] font-medium"
              style={{ paddingTop: notch ? 4 : 10 }}
            >
              {prompter.count}
            </div>
          )}

          {phase !== "ready" && phase !== "countdown" && (
            <div
              className="mac-fade relative left-1/2 -translate-x-1/2"
              style={{ width: READING_WIDTH, padding: `${notch ? 6 : 16}px ${SIDE_PADDING}px 0` }}
            >
              <div className="relative" style={{ height: textHeight, fontFamily: prompter.fontFamily }}>
                <PrompterLines
                  lines={prompter.lines}
                  line={prompter.line}
                  spoken={prompter.spoken}
                  spokenColor={DIM}
                  rows={notice ? rows.slice(0, 1) : rows}
                />
                {notice && (
                  <p
                    role="status"
                    className="absolute inset-x-0 text-center text-[12px] leading-[15px] text-[#B4B4BC]"
                    style={{ top: rows[0].lineHeight + 2 }}
                  >
                    {notice}
                  </p>
                )}
              </div>

              {controls && (
                <div className="mac-fade flex items-center pt-2.5">
                  {!notch && <span className="w-12">{timeLeft}</span>}
                  <div className="flex flex-1 items-center justify-center gap-3.5">
                    {!prompter.following && paceButton("Slower", actions.slower)}
                    <button
                      type="button"
                      aria-label={paused ? "Resume" : "Pause"}
                      onClick={actions.toggle}
                      className="flex size-11 items-center justify-center rounded-full bg-white text-black"
                    >
                      {paused ? <PlayIcon size={20} /> : <PauseIcon size={20} />}
                    </button>
                    {!prompter.following && paceButton("Faster", actions.faster)}
                  </div>
                  {!notch && <span className="flex w-12 justify-end">{closeButton}</span>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

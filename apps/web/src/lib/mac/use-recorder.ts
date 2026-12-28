"use client";

import { useEffect, useRef, useState } from "react";
import type { Phase } from "./bridge";

const FORMAT: MediaRecorderOptions & { videoKeyFrameIntervalDuration: number } = {
  // Plays in QuickTime, Photos and every editor.
  mimeType: "video/mp4;codecs=avc1.640028,mp4a.40.2",
  videoBitsPerSecond: 8_000_000,
  // The recorder hands over the video up to the last key frame, so this is the most a crash can lose.
  videoKeyFrameIntervalDuration: 2000,
};
const PIECE_MS = 1000;

// The camera is only for the speaker's picture. Their voice is better without the clean-up meant for calls.
const CAMERA: MediaStreamConstraints = {
  video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
};

const CAMERA_OFF =
  "The camera or microphone is off for ReadScript, so this isn’t recorded. Turn it on in System Settings, under Privacy & Security.";
const CAMERA_MISSING = "No camera and microphone were found, so this isn’t recorded.";
const CAMERA_FAILED = "The camera can’t be used right now, so this isn’t recorded.";

function cameraProblem(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return CAMERA_OFF;
  if (name === "NotFoundError") return CAMERA_MISSING;
  return CAMERA_FAILED;
}

export interface Recorder {
  /** What the camera sees, for a preview. Null until it is on, and when nothing is recorded. */
  camera: MediaStream | null;
  /** The camera was asked for and has not answered yet. */
  waiting: boolean;
  recording: boolean;
  problem: string | null;
}

/**
 * Films the speaker when "Record video" is on, from the first line until the window closes.
 * Pausing the script does not pause the video, so nothing said in between is lost.
 */
export function useRecorder(title: string, phase: Phase | undefined): Recorder {
  const wanted = window.readscript.session.info?.record ?? false;
  const [camera, setCamera] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!wanted) return;
    let closed = false;
    let stream: MediaStream | null = null;
    navigator.mediaDevices.getUserMedia(CAMERA).then(
      (opened) => {
        stream = opened;
        if (closed) stream.getTracks().forEach((track) => track.stop());
        else setCamera(stream);
      },
      (error) => setProblem(cameraProblem(error)),
    );
    return () => {
      closed = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [wanted]);

  useEffect(() => {
    if (!camera || phase !== "reading" || started.current) return;
    started.current = true;
    const { recording: file } = window.readscript;
    const recorder = new MediaRecorder(camera, FORMAT);

    // Each piece is written after the one before it.
    let written = file.start(title);
    const fail = (reason: string) => {
      setProblem(reason);
      setRecording(false);
      if (recorder.state !== "inactive") recorder.stop();
    };
    written.then((reason) => (reason ? fail(reason) : setRecording(true)));
    recorder.ondataavailable = ({ data }) => {
      written = written.then(async (reason) => {
        if (reason) return reason;
        const failed = await file.write(await data.arrayBuffer());
        if (failed) fail(failed);
        return failed;
      });
    };
    recorder.onerror = () => fail(CAMERA_FAILED);
    recorder.start(PIECE_MS);

    file.onStop(() => {
      const finish = () => written.then(() => file.finish());
      if (recorder.state === "inactive") return finish();
      // The last piece arrives before this event.
      recorder.onstop = finish;
      recorder.stop();
    });
  }, [camera, phase, title]);

  const waiting = wanted && !camera && !problem;
  return {
    camera,
    waiting,
    recording,
    // Reading can start without the camera, but never without saying so.
    problem: waiting && phase !== undefined && phase !== "ready" ? CAMERA_FAILED : problem,
  };
}

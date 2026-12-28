"use client";

import { useCallback } from "react";

/** The speaker, mirrored like the preview in every camera app. */
export function CameraPreview({ camera, className }: { camera: MediaStream | null; className: string }) {
  const show = useCallback(
    (video: HTMLVideoElement | null) => {
      if (video) video.srcObject = camera;
    },
    [camera],
  );
  return (
    <video
      ref={show}
      autoPlay
      muted
      playsInline
      aria-label="Camera preview"
      className={`-scale-x-100 bg-[#1D1D21] object-cover ${className}`}
    />
  );
}

export function RecordingDot({ className = "" }: { className?: string }) {
  return <span role="img" aria-label="Recording" className={`size-2 rounded-full bg-[#FF3B30] ${className}`} />;
}

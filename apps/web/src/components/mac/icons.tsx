/** Solid play and pause marks, as on the Island's round button. */

export function PlayIcon({ size }: { size: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5l11 7-11 7z" />
    </svg>
  );
}

export function PauseIcon({ size }: { size: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
      <path d="M9 6v12M15 6v12" />
    </svg>
  );
}

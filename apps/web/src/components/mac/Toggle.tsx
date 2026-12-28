"use client";

interface Props {
  label: string;
  on: boolean;
  onChange(on: boolean): void;
}

export function Toggle({ label, on, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`flex h-[25px] w-[42px] rounded-[13px] p-0.5 transition-colors ${
        on ? "justify-end bg-white" : "justify-start bg-[#4A4A51]"
      }`}
    >
      <span className={`size-[21px] rounded-full ${on ? "bg-[#0C0C0E]" : "bg-white"}`} />
    </button>
  );
}

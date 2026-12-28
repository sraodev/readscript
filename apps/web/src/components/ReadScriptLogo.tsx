import Image from "next/image";

export function ReadScriptLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`flex items-center justify-center text-white ${compact ? "gap-2 text-lg font-bold tracking-tight" : "gap-[0.2em]"}`}>
      <Image src="/icon.svg" alt="" width={48} height={48} unoptimized className={compact ? "size-7" : "size-[0.84em]"} />
      <span>
        Read<span className="text-[#a99fc5]">Script</span>
        <span aria-hidden className="ml-[0.06em] inline-block size-[0.15em] min-h-1 min-w-1 rounded-full bg-[#ef3934]" />
      </span>
    </span>
  );
}

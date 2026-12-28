import { Upload } from "lucide-react";

export function DropOverlay() {
  return (
    <div className="drop-overlay fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-dashed border-white/30 bg-white/[0.04]">
          <Upload size={32} className="text-white/60" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-white/80">Drop to import</p>
          <p className="mt-1 text-sm text-white/30">PDF, DOCX, TXT, or Markdown</p>
        </div>
      </div>
    </div>
  );
}

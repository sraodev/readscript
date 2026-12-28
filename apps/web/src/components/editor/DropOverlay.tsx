export function DropOverlay() {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center border-2 border-dashed border-white/30 bg-black/80 backdrop-blur-sm">
      <div className="text-center animate-fade-in">
        <p className="text-lg font-semibold text-white">Drop to import</p>
        <p className="mt-1 text-sm text-[#b7b8c1]">PDF, DOCX, TXT, or Markdown</p>
      </div>
    </div>
  );
}

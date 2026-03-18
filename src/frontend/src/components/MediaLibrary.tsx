import type React from "react";
import { useRef } from "react";
import { useLang } from "../i18n/LanguageContext";
import type { VideoClip } from "../types/editor";

interface Props {
  clips: VideoClip[];
  selectedClipId: string | null;
  onImport: (file: File) => void;
  onSelectClip: (id: string) => void;
  onRemoveClip: (id: string) => void;
}

export default function MediaLibrary({
  clips,
  selectedClipId,
  onImport,
  onSelectClip,
  onRemoveClip,
}: Props) {
  const { t } = useLang();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList | null) {
    if (!files) return;
    for (const f of Array.from(files)) {
      if (f.type.startsWith("video/")) onImport(f);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-[#A2A8B6] uppercase tracking-wider">
          Media Library
        </h3>
        <span className="text-xs text-[#A2A8B6]">{clips.length} clips</span>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-xl transition-all hover:shadow-[0_0_16px_rgba(139,92,246,0.4)] active:scale-95"
      >
        <span>+</span> {t("importVideo")}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {clips.length === 0 ? (
        // biome-ignore lint/a11y/useKeyWithClickEvents: drag-drop zone
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-[#242834] rounded-xl p-6 text-center text-xs text-[#A2A8B6] hover:border-violet-500/50 transition-colors cursor-pointer"
          onClick={() => inputRef.current?.click()}
        >
          <div className="text-2xl mb-2">🎬</div>
          <div>{t("dragDrop")}</div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {clips.map((clip) => (
            // biome-ignore lint/a11y/useKeyWithClickEvents: thumbnail grid item
            <div
              key={clip.id}
              onClick={() => onSelectClip(clip.id)}
              className={`relative group rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                selectedClipId === clip.id
                  ? "border-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.4)]"
                  : "border-transparent hover:border-[#242834]"
              }`}
            >
              {clip.thumbnail ? (
                <img
                  src={clip.thumbnail}
                  alt={clip.name}
                  className="w-full h-14 object-cover bg-[#0F1118]"
                />
              ) : (
                <div className="w-full h-14 bg-[#0F1118] flex items-center justify-center text-xl">
                  🎞️
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 py-1">
                <p className="text-white text-xs truncate">{clip.name}</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveClip(clip.id);
                }}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-red-600"
              >
                ×
              </button>
            </div>
          ))}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: add more drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            className="h-14 rounded-xl border-2 border-dashed border-[#242834] flex items-center justify-center text-[#A2A8B6] hover:border-violet-500/50 transition-colors cursor-pointer text-xl"
          >
            +
          </div>
        </div>
      )}
    </div>
  );
}

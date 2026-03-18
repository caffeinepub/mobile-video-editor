import React from "react";
import { useLang } from "../i18n/LanguageContext";
import type { VideoClip } from "../types/editor";

interface Props {
  clip: VideoClip;
  onUpdateTrim: (id: string, start: number, end: number) => void;
  onCut: (id: string) => void;
  onMerge: (id: string) => void;
  onDelete: (id: string) => void;
  canMerge: boolean;
}

export default function ClipEditor({
  clip,
  onUpdateTrim,
  onCut,
  onMerge,
  onDelete,
  canMerge,
}: Props) {
  const { t } = useLang();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-[#A2A8B6] uppercase tracking-wider">
          Clip Editor
        </h3>
        <span className="text-xs text-violet-400 truncate max-w-[120px]">
          {clip.name}
        </span>
      </div>

      {/* Trim controls */}
      <div className="bg-[#0F1118] rounded-xl p-3 border border-[#242834] space-y-2">
        <div className="flex items-center justify-between text-xs text-[#A2A8B6]">
          <span>Trim In</span>
          <span className="text-white font-mono">
            {clip.startTrim.toFixed(2)}s
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={clip.duration - 0.1}
          step={0.01}
          value={clip.startTrim}
          onChange={(e) =>
            onUpdateTrim(
              clip.id,
              Number.parseFloat(e.target.value),
              clip.endTrim,
            )
          }
          className="w-full h-1.5 rounded-full accent-cyan-500 cursor-pointer"
        />

        <div className="flex items-center justify-between text-xs text-[#A2A8B6] mt-2">
          <span>Trim Out</span>
          <span className="text-white font-mono">
            {clip.endTrim.toFixed(2)}s
          </span>
        </div>
        <input
          type="range"
          min={0.1}
          max={clip.duration}
          step={0.01}
          value={clip.endTrim}
          onChange={(e) =>
            onUpdateTrim(
              clip.id,
              clip.startTrim,
              Number.parseFloat(e.target.value),
            )
          }
          className="w-full h-1.5 rounded-full accent-cyan-500 cursor-pointer"
        />

        <div className="text-xs text-[#A2A8B6] text-center mt-1">
          Duration:{" "}
          <span className="text-white">
            {(clip.endTrim - clip.startTrim).toFixed(2)}s
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onCut(clip.id)}
          className="py-2 text-xs bg-[#0F1118] border border-[#242834] rounded-xl text-[#E8EAF2] hover:border-cyan-500/50 hover:text-cyan-400 transition-all"
        >
          ✂ {t("cut")}
        </button>
        <button
          type="button"
          onClick={() => onMerge(clip.id)}
          disabled={!canMerge}
          className={`py-2 text-xs rounded-xl border transition-all ${
            canMerge
              ? "bg-[#0F1118] border-[#242834] text-[#E8EAF2] hover:border-cyan-500/50 hover:text-cyan-400"
              : "bg-[#0F1118] border-[#1a1f2e] text-[#A2A8B6]/40 cursor-not-allowed"
          }`}
        >
          ⊕ {t("merge")}
        </button>
        <button
          type="button"
          onClick={() => onDelete(clip.id)}
          className="col-span-2 py-2 text-xs bg-[#0F1118] border border-[#242834] rounded-xl text-red-400/70 hover:border-red-500/50 hover:text-red-400 transition-all"
        >
          ✕ {t("delete")}
        </button>
      </div>
    </div>
  );
}

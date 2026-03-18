import React, { useRef } from "react";
import { useLang } from "../i18n/LanguageContext";
import type { BackgroundMusic } from "../types/editor";

interface Props {
  music: BackgroundMusic;
  onImportMusic: (file: File) => void;
  onVideoVolumeChange: (v: number) => void;
  onMusicVolumeChange: (v: number) => void;
}

export default function AudioPanel({
  music,
  onImportMusic,
  onVideoVolumeChange,
  onMusicVolumeChange,
}: Props) {
  const { t } = useLang();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-[#A2A8B6] uppercase tracking-wider">
        {t("audio")}
      </h3>

      {/* Music import */}
      <div className="bg-[#0F1118] rounded-xl p-3 border border-[#242834] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#A2A8B6]">BGM Track</span>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-xs px-2.5 py-1 bg-[#151824] border border-[#242834] hover:border-cyan-500/50 hover:text-cyan-400 text-[#E8EAF2] rounded-lg transition-all"
          >
            {t("importMusic")}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportMusic(f);
            }}
          />
        </div>

        {music.name ? (
          <div className="flex items-center gap-2 py-1">
            <span className="text-sm">🎵</span>
            <span className="text-xs text-cyan-400 truncate flex-1">
              {music.name}
            </span>
          </div>
        ) : (
          <div className="text-xs text-[#A2A8B6]/60">{t("noMusic")}</div>
        )}
      </div>

      {/* Volume sliders */}
      <div className="bg-[#0F1118] rounded-xl p-3 border border-[#242834] space-y-3">
        <VolumeSlider
          label={t("videoAudio")}
          value={music.videoVolume}
          onChange={onVideoVolumeChange}
          color="violet"
        />
        <VolumeSlider
          label={t("bgMusic")}
          value={music.volume}
          onChange={onMusicVolumeChange}
          color="cyan"
        />
      </div>
    </div>
  );
}

function VolumeSlider({
  label,
  value,
  onChange,
  color,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  color: "violet" | "cyan";
}) {
  const pct = Math.round(value * 100);
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-[#A2A8B6]">{label}</span>
        <span
          className={`text-xs ${color === "violet" ? "text-violet-400" : "text-cyan-400"}`}
        >
          {pct}%
        </span>
      </div>
      <div className="relative h-2 flex items-center">
        <div className="w-full h-1.5 bg-[#242834] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${color === "violet" ? "bg-violet-500" : "bg-cyan-500"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={value}
          onChange={(e) => onChange(Number.parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
        <div
          className={`absolute w-3.5 h-3.5 rounded-full shadow-md border-2 pointer-events-none transition-all ${color === "violet" ? "border-violet-500 bg-white" : "border-cyan-500 bg-white"}`}
          style={{ left: `calc(${pct}% - 7px)` }}
        />
      </div>
    </div>
  );
}

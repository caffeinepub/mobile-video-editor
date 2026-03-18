import React from "react";
import { useLang } from "../i18n/LanguageContext";
import { LANGUAGES, type VideoClip } from "../types/editor";

interface Props {
  clip: VideoClip | null;
  onUpdate: (clipId: string, field: string, value: string | boolean) => void;
}

export default function SubtitleEditor({ clip, onUpdate }: Props) {
  const { t } = useLang();

  function speakText() {
    if (!clip?.subtitle.text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(clip.subtitle.text);
    utt.lang = clip.subtitle.language;
    window.speechSynthesis.speak(utt);
  }

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-[#A2A8B6] uppercase tracking-wider">
        {t("subtitles")}
      </h3>

      {!clip ? (
        <div className="text-xs text-[#A2A8B6]/60 bg-[#0F1118] rounded-xl p-3 border border-[#242834]">
          {t("selectClip")}
        </div>
      ) : (
        <div className="space-y-2">
          {/* Format toolbar */}
          <div className="flex gap-1">
            {[
              { key: "bold", label: "B", style: "font-bold" },
              { key: "italic", label: "I", style: "italic" },
              { key: "underline", label: "U", style: "underline" },
            ].map(({ key, label, style }) => (
              <button
                type="button"
                key={key}
                onClick={() =>
                  onUpdate(
                    clip.id,
                    key,
                    !clip.subtitle[key as "bold" | "italic" | "underline"],
                  )
                }
                className={`w-8 h-8 rounded-lg text-sm border transition-all ${
                  clip.subtitle[key as "bold" | "italic" | "underline"]
                    ? "border-violet-500 bg-violet-500/20 text-violet-300"
                    : "border-[#242834] bg-[#0F1118] text-[#A2A8B6] hover:border-violet-500/50"
                } ${style}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Text area */}
          <textarea
            value={clip.subtitle.text}
            onChange={(e) => onUpdate(clip.id, "text", e.target.value)}
            placeholder={t("subtitleText")}
            className="w-full h-20 bg-[#0F1118] border border-[#242834] rounded-xl px-3 py-2 text-sm text-[#E8EAF2] placeholder-[#A2A8B6]/50 resize-none focus:border-violet-500/50 focus:outline-none transition-colors"
          />

          {/* Language */}
          <select
            value={clip.subtitle.language}
            onChange={(e) => onUpdate(clip.id, "language", e.target.value)}
            className="w-full bg-[#0F1118] border border-[#242834] rounded-xl px-3 py-2 text-xs text-[#E8EAF2] focus:border-violet-500/50 focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel} ({l.label})
              </option>
            ))}
          </select>

          {/* TTS Button */}
          <button
            type="button"
            onClick={speakText}
            disabled={!clip.subtitle.text}
            className={`w-full py-2 text-xs rounded-xl border transition-all ${
              clip.subtitle.text
                ? "border-cyan-500/50 text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20"
                : "border-[#242834] text-[#A2A8B6]/40 cursor-not-allowed"
            }`}
          >
            🔊 {t("previewTTS")}
          </button>
        </div>
      )}
    </div>
  );
}

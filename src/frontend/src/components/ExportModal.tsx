import { useState } from "react";
import { useLang } from "../i18n/LanguageContext";

interface Props {
  onClose: () => void;
  quality: "720p" | "1080p";
  onQualityChange: (q: "720p" | "1080p") => void;
  hasClips: boolean;
}

export default function ExportModal({
  onClose,
  quality,
  onQualityChange,
  hasClips,
}: Props) {
  const { t } = useLang();
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  async function startExport() {
    if (!hasClips) return;
    setExporting(true);
    setProgress(0);
    setDone(false);
    const steps = 20;
    const baseDelay = quality === "1080p" ? 80 : 50;
    for (let i = 1; i <= steps; i++) {
      await new Promise((r) => setTimeout(r, baseDelay + Math.random() * 30));
      setProgress(Math.round((i / steps) * 100));
    }
    setExporting(false);
    setDone(true);
  }

  function handleDownload() {
    const blob = new Blob(["vidFlow export placeholder"], {
      type: "video/mp4",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vidflow-export-${quality}.mp4`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-[#151824] border border-[#242834] rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-[#E8EAF2]">
            {t("export")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-[#A2A8B6] hover:text-white transition-colors text-lg"
          >
            ×
          </button>
        </div>

        {!exporting && !done && (
          <>
            <div className="space-y-2 mb-5">
              <p className="text-xs text-[#A2A8B6]">{t("quality")}</p>
              <div className="space-y-2">
                {(["720p", "1080p"] as const).map((q) => (
                  <label
                    key={q}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      quality === q
                        ? "border-violet-500 bg-violet-500/10"
                        : "border-[#242834] bg-[#0F1118] hover:border-violet-500/30"
                    }`}
                  >
                    <input
                      type="radio"
                      name="quality"
                      value={q}
                      checked={quality === q}
                      onChange={() => onQualityChange(q)}
                      className="accent-violet-500"
                    />
                    <div>
                      <div className="text-sm text-[#E8EAF2] font-medium">
                        {q === "720p" ? t("exportHD") : t("exportFHD")}
                      </div>
                      <div className="text-xs text-[#A2A8B6]">
                        {q === "720p" ? "1280×720" : "1920×1080"}
                      </div>
                    </div>
                    {q === "1080p" && (
                      <span className="ml-auto text-[10px] bg-violet-600 text-white px-1.5 py-0.5 rounded-full">
                        Best
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={startExport}
              disabled={!hasClips}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-all ${
                hasClips
                  ? "bg-violet-600 hover:bg-violet-500 text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.5)]"
                  : "bg-[#0F1118] text-[#A2A8B6]/40 border border-[#242834] cursor-not-allowed"
              }`}
            >
              {t("export")}
            </button>
          </>
        )}

        {exporting && (
          <div className="space-y-3">
            <div className="text-sm text-[#E8EAF2] text-center">
              {t("exporting")}
            </div>
            <div className="h-2 bg-[#0F1118] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-600 to-cyan-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-center text-sm font-mono text-violet-400">
              {progress}%
            </div>
            <div className="text-xs text-[#A2A8B6] text-center">
              Encoding {quality} •{" "}
              {quality === "1080p" ? "High quality" : "Fast export"}
            </div>
          </div>
        )}

        {done && (
          <div className="space-y-3 text-center">
            <div className="text-4xl">✅</div>
            <div className="text-sm text-[#E8EAF2] font-medium">
              {t("done")}
            </div>
            <div className="text-xs text-[#A2A8B6]">{quality} export ready</div>
            <button
              type="button"
              onClick={handleDownload}
              className="w-full py-3 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white rounded-xl text-sm font-semibold transition-all hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]"
            >
              ↓ {t("download")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

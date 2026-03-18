import React, { useState } from "react";
import { useLang } from "../i18n/LanguageContext";
import {
  TRANSITIONS,
  type TransitionSettings,
  type TransitionType,
} from "../types/editor";

interface Props {
  transitions: TransitionSettings[];
  selectedIndex: number | null;
  clipCount: number;
  onSelectIndex: (i: number | null) => void;
  onUpdate: (i: number, s: Partial<TransitionSettings>) => void;
  onAdd: (i: number, s: TransitionSettings) => void;
}

const CATEGORIES = ["Basic", "Slide", "Zoom", "Motion", "FX"];

export default function TransitionPicker({
  transitions,
  selectedIndex,
  clipCount,
  onUpdate,
  onAdd,
}: Props) {
  const { t } = useLang();
  const [activeCategory, setActiveCategory] = useState<string>("Basic");
  const [previewType, setPreviewType] = useState<TransitionType | null>(null);
  const [insertIdx, setInsertIdx] = useState<number>(0);

  const filteredTransitions = TRANSITIONS.filter(
    (tr) => tr.category === activeCategory,
  );

  const currentSettings: TransitionSettings =
    selectedIndex !== null && transitions[selectedIndex]
      ? transitions[selectedIndex]
      : { type: "fade", duration: 0.5, speed: 5, intensity: 50 };

  function applyTransition(type: TransitionType) {
    const s: TransitionSettings = { ...currentSettings, type };
    if (selectedIndex !== null) {
      onUpdate(selectedIndex, { type });
    } else {
      onAdd(insertIdx, s);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-[#A2A8B6] uppercase tracking-wider">
          {t("transitions")}
        </h3>
      </div>

      <div className="flex gap-1 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-2.5 py-1 text-xs rounded-full transition-all ${
              activeCategory === cat
                ? "bg-violet-600 text-white"
                : "bg-[#0F1118] text-[#A2A8B6] hover:text-white border border-[#242834]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {filteredTransitions.map((tr) => {
          const isActive =
            selectedIndex !== null &&
            transitions[selectedIndex]?.type === tr.type;
          return (
            <button
              type="button"
              key={tr.type}
              onMouseEnter={() => setPreviewType(tr.type)}
              onMouseLeave={() => setPreviewType(null)}
              onClick={() => applyTransition(tr.type)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-xs transition-all ${
                isActive
                  ? "border-violet-500 bg-violet-500/20 text-violet-300 shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                  : "border-[#242834] bg-[#0F1118] text-[#A2A8B6] hover:border-violet-500/50 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="text-lg leading-none">{tr.icon}</span>
              <span className="truncate w-full text-center">{tr.label}</span>
            </button>
          );
        })}
      </div>

      {previewType && <TransitionMiniPreview type={previewType} />}

      {(selectedIndex !== null || clipCount > 1) && (
        <div className="mt-2 space-y-3 bg-[#0F1118] rounded-xl p-3 border border-[#242834]">
          {selectedIndex === null && clipCount > 1 && (
            <div>
              <label
                htmlFor="gap-select"
                className="text-xs text-[#A2A8B6] mb-1 block"
              >
                Insert at gap
              </label>
              <select
                id="gap-select"
                value={insertIdx}
                onChange={(e) => setInsertIdx(+e.target.value)}
                className="w-full bg-[#151824] border border-[#242834] rounded-lg px-2 py-1.5 text-xs text-white"
              >
                {Array.from({ length: clipCount - 1 }, (_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: gap indices are positional
                  <option key={i} value={i}>
                    Gap {i + 1}
                  </option>
                ))}
              </select>
            </div>
          )}
          <Slider
            label={t("duration")}
            min={0.2}
            max={3}
            step={0.1}
            value={currentSettings.duration}
            onChange={(v) =>
              selectedIndex !== null
                ? onUpdate(selectedIndex, { duration: v })
                : null
            }
            display={(v) => `${v.toFixed(1)}s`}
          />
          <Slider
            label={t("speed")}
            min={1}
            max={10}
            step={0.5}
            value={currentSettings.speed}
            onChange={(v) =>
              selectedIndex !== null
                ? onUpdate(selectedIndex, { speed: v })
                : null
            }
            display={(v) => `${v.toFixed(1)}x`}
          />
          <Slider
            label={t("intensity")}
            min={0}
            max={100}
            step={1}
            value={currentSettings.intensity}
            onChange={(v) =>
              selectedIndex !== null
                ? onUpdate(selectedIndex, { intensity: v })
                : null
            }
            display={(v) => `${Math.round(v)}%`}
          />
        </div>
      )}
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  display,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  display: (v: number) => string;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs text-[#A2A8B6] mb-1">
        <span>{label}</span>
        <span className="text-violet-400">{display(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number.parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full accent-violet-500 cursor-pointer"
      />
    </div>
  );
}

function TransitionMiniPreview({ type }: { type: TransitionType }) {
  const [frame, setFrame] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setFrame((f) => (f + 1) % 60), 16);
    return () => clearInterval(id);
  }, []);

  const progress = (frame % 60) / 60;

  const getStyle = (): React.CSSProperties => {
    switch (type) {
      case "fade":
        return { opacity: progress };
      case "zoomIn":
        return {
          transform: `scale(${0.5 + progress * 0.5})`,
          opacity: progress,
        };
      case "zoomOut":
        return {
          transform: `scale(${1.5 - progress * 0.5})`,
          opacity: progress,
        };
      case "slideLeft":
        return {
          transform: `translateX(${(1 - progress) * 100}%)`,
          opacity: 1,
        };
      case "slideRight":
        return {
          transform: `translateX(${-(1 - progress) * 100}%)`,
          opacity: 1,
        };
      case "slideUp":
        return {
          transform: `translateY(${(1 - progress) * 100}%)`,
          opacity: 1,
        };
      case "slideDown":
        return {
          transform: `translateY(${-(1 - progress) * 100}%)`,
          opacity: 1,
        };
      case "blur":
        return { filter: `blur(${(1 - progress) * 8}px)`, opacity: progress };
      case "glitch":
        return {
          transform: `translateX(${Math.sin(progress * 20) * 4}px)`,
          filter: `hue-rotate(${progress * 360}deg)`,
        };
      case "spin":
        return {
          transform: `rotate(${progress * 360}deg) scale(${0.5 + progress * 0.5})`,
          opacity: progress,
        };
      case "pixelate":
        return {
          filter: `contrast(${1 + (1 - progress) * 2})`,
          opacity: progress,
        };
      case "ripple":
        return {
          transform: `scale(${1 + Math.sin(progress * Math.PI) * 0.1})`,
          opacity: progress,
        };
      case "wipe":
        return { clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)` };
      case "flip3d":
        return {
          transform: `perspective(200px) rotateY(${(1 - progress) * 90}deg)`,
        };
      case "colorBurn":
        return {
          filter: `saturate(${2 - progress}) brightness(${0.5 + progress * 0.5})`,
          opacity: progress,
        };
      case "doorway":
        return { transform: `scaleX(${progress})`, opacity: 1 };
      case "cinematic":
        return {
          opacity: progress,
          filter: `brightness(${0.3 + progress * 0.7}) contrast(1.2)`,
        };
      case "crossDissolve":
        return { opacity: progress };
      case "filmBurn":
        return {
          filter: `sepia(${1 - progress}) brightness(${0.5 + progress * 0.8})`,
          opacity: progress,
        };
      case "kaleidoscope":
        return {
          transform: `rotate(${progress * 45}deg) scale(${0.8 + progress * 0.2})`,
          filter: `hue-rotate(${progress * 180}deg)`,
        };
      default:
        return { opacity: progress };
    }
  };

  return (
    <div className="relative h-16 bg-[#0F1118] rounded-xl overflow-hidden border border-[#242834]">
      <div className="absolute inset-0 bg-gradient-to-r from-violet-900 to-cyan-900 opacity-40" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="w-12 h-8 rounded bg-gradient-to-r from-violet-500 to-cyan-500"
          style={getStyle()}
        />
      </div>
      <div className="absolute inset-x-0 bottom-1 text-center text-xs text-[#A2A8B6]">
        preview
      </div>
    </div>
  );
}

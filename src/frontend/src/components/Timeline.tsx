import React, { useRef, useState } from "react";
import { useLang } from "../i18n/LanguageContext";
import {
  TRANSITIONS,
  type TransitionSettings,
  type VideoClip,
} from "../types/editor";

interface Props {
  clips: VideoClip[];
  transitions: TransitionSettings[];
  playheadTime: number;
  selectedClipId: string | null;
  selectedTransitionIndex: number | null;
  totalDuration: number;
  onSelectClip: (id: string) => void;
  onSelectTransition: (i: number) => void;
  onReorder: (from: number, to: number) => void;
  onSeek: (t: number) => void;
  onImport: (file: File) => void;
}

const PX_PER_SEC = 60;
const TRACK_H = 52;

export default function Timeline({
  clips,
  transitions,
  playheadTime,
  selectedClipId,
  selectedTransitionIndex,
  totalDuration,
  onSelectClip,
  onSelectTransition,
  onReorder,
  onSeek,
  onImport,
}: Props) {
  const { t } = useLang();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{
    idx: number;
    startX: number;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalW = Math.max(totalDuration * PX_PER_SEC, 400);

  function handleRulerClick(e: React.MouseEvent) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left + (containerRef.current?.scrollLeft ?? 0);
    const t2 = x / PX_PER_SEC;
    onSeek(Math.max(0, Math.min(t2, totalDuration)));
  }

  function onDragStart(e: React.DragEvent, idx: number) {
    e.dataTransfer.effectAllowed = "move";
    setDragging({ idx, startX: e.clientX });
  }
  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }
  function onDrop(e: React.DragEvent, toIdx: number) {
    e.preventDefault();
    if (dragging !== null && dragging.idx !== toIdx)
      onReorder(dragging.idx, toIdx);
    setDragging(null);
  }

  let clipOffset = 0;
  const clipPositions: { x: number; w: number }[] = [];
  for (const c of clips) {
    const w = (c.endTrim - c.startTrim) * PX_PER_SEC;
    clipPositions.push({ x: clipOffset, w });
    clipOffset += w;
  }

  const playheadX = playheadTime * PX_PER_SEC;

  const tickInterval = totalDuration > 60 ? 10 : totalDuration > 20 ? 5 : 1;
  const ticks: number[] = [];
  for (let i = 0; i <= totalDuration; i += tickInterval) ticks.push(i);

  return (
    <div className="flex flex-col bg-[#0F1118] border-t border-[#242834] flex-shrink-0">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#242834]">
        <span className="text-xs font-semibold text-[#A2A8B6] uppercase tracking-wider">
          {t("timeline")} ({formatTime(0)} – {formatTime(totalDuration)})
        </span>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            multiple
            className="hidden"
            onChange={(e) => {
              for (const f of Array.from(e.target.files ?? [])) onImport(f);
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-1 px-3 py-1 text-xs bg-[#151824] border border-[#242834] hover:border-violet-500/50 text-[#E8EAF2] rounded-lg transition-all"
          >
            {t("addClip")}
          </button>
        </div>
      </div>

      <div
        className="overflow-x-auto overflow-y-hidden"
        ref={containerRef}
        style={{ height: TRACK_H + 40 + 16 }}
      >
        <div className="relative" style={{ width: totalW + 80 }}>
          {/* Time ruler - biome-ignore lint/a11y/useKeyWithClickEvents: seek on click */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: ruler seek */}
          <div
            className="h-7 bg-[#0F1118] border-b border-[#242834] relative cursor-pointer select-none"
            onClick={handleRulerClick}
          >
            {ticks.map((tick) => (
              <div
                key={tick}
                className="absolute flex flex-col items-center"
                style={{ left: tick * PX_PER_SEC }}
              >
                <div className="w-px h-2 bg-[#242834]" />
                <span className="text-[9px] text-[#A2A8B6] mt-0.5">
                  {formatTime(tick)}
                </span>
              </div>
            ))}
          </div>

          <div
            className="relative"
            style={{ height: TRACK_H + 16, marginTop: 4 }}
          >
            <div className="absolute left-0 top-0 bottom-0 w-14 flex flex-col justify-around pl-2 z-10">
              <span className="text-[9px] text-[#A2A8B6] uppercase">Video</span>
              <span className="text-[9px] text-cyan-500/70 uppercase">
                Audio
              </span>
            </div>

            <div className="absolute left-14 top-0" style={{ height: TRACK_H }}>
              {clips.map((clip, idx) => {
                const { x, w } = clipPositions[idx];
                const isSelected = clip.id === selectedClipId;
                const trans = transitions[idx];
                const transInfo = trans
                  ? TRANSITIONS.find((tr) => tr.type === trans.type)
                  : null;
                return (
                  <React.Fragment key={clip.id}>
                    {/* biome-ignore lint/a11y/useKeyWithClickEvents: draggable clip */}
                    <div
                      draggable
                      onDragStart={(e) => onDragStart(e, idx)}
                      onDragOver={onDragOver}
                      onDrop={(e) => onDrop(e, idx)}
                      onClick={() => onSelectClip(clip.id)}
                      className={`absolute top-1 rounded-lg cursor-pointer border-2 overflow-hidden transition-all ${
                        isSelected
                          ? "border-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.5)]"
                          : "border-blue-600/50 hover:border-blue-500"
                      }`}
                      style={{
                        left: x,
                        width: Math.max(w - 2, 24),
                        height: TRACK_H - 8,
                        background: isSelected ? "#1d4ed8" : "#1e40af",
                      }}
                    >
                      {clip.thumbnail && (
                        <img
                          src={clip.thumbnail}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover opacity-40"
                        />
                      )}
                      <div className="absolute inset-0 px-2 flex items-center">
                        <span className="text-white text-xs font-medium truncate">
                          {clip.name}
                        </span>
                      </div>
                    </div>

                    {trans && idx < clips.length - 1 && (
                      <button
                        type="button"
                        onClick={() => onSelectTransition(idx)}
                        className={`absolute top-1/2 -translate-y-1/2 z-10 px-1.5 py-0.5 rounded-full text-xs transition-all ${
                          selectedTransitionIndex === idx
                            ? "bg-violet-500 text-white shadow-[0_0_8px_rgba(139,92,246,0.6)]"
                            : "bg-violet-700/80 text-violet-200 hover:bg-violet-600"
                        }`}
                        style={{
                          left: x + w - 20,
                          transform: "translate(-50%,-50%)",
                        }}
                      >
                        {transInfo?.icon ?? "•"}
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Audio waveform */}
            <div
              className="absolute left-14 bottom-0 h-3"
              style={{ width: totalW }}
            >
              <svg
                width={totalW}
                height={12}
                aria-label="Audio waveform"
                role="img"
              >
                <title>Audio waveform</title>
                <rect
                  x={0}
                  y={2}
                  width={totalW}
                  height={2}
                  fill="#22C1C3"
                  opacity={0.3}
                  rx={1}
                />
                <rect
                  x={0}
                  y={6}
                  width={totalW}
                  height={1}
                  fill="#22C1C3"
                  opacity={0.2}
                  rx={0}
                />
                <rect
                  x={0}
                  y={9}
                  width={totalW}
                  height={1.5}
                  fill="#22C1C3"
                  opacity={0.15}
                  rx={0}
                />
              </svg>
            </div>

            {totalDuration > 0 && (
              <div
                className="absolute top-0 bottom-0 z-20 pointer-events-none"
                style={{ left: 56 + playheadX }}
              >
                <div className="w-px h-full bg-white/80" />
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 bg-white text-[#0B0D12] text-[9px] px-1 rounded font-mono">
                  {formatTime(playheadTime)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LanguageContext";
import type { TransitionSettings, VideoClip } from "../types/editor";

interface Props {
  clips: VideoClip[];
  transitions: TransitionSettings[];
  playheadTime: number;
  isPlaying: boolean;
  onPlayPause: (v: boolean) => void;
  onTimeUpdate: (t: number) => void;
  videoVolume: number;
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

export default function VideoPreview({
  clips,
  transitions,
  playheadTime,
  isPlaying,
  onPlayPause,
  onTimeUpdate,
  videoVolume,
}: Props) {
  const { t } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoEls = useRef<Map<string, HTMLVideoElement>>(new Map());
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const playheadRef = useRef(playheadTime);
  playheadRef.current = playheadTime;

  const totalDuration = clips.reduce(
    (s, c) => s + (c.endTrim - c.startTrim),
    0,
  );

  useEffect(() => {
    for (const clip of clips) {
      if (!videoEls.current.has(clip.id)) {
        const v = document.createElement("video");
        v.src = clip.url;
        v.preload = "auto";
        v.muted = false;
        v.crossOrigin = "anonymous";
        videoEls.current.set(clip.id, v);
      }
    }
    const ids = new Set(clips.map((c) => c.id));
    for (const [id] of videoEls.current) {
      if (!ids.has(id)) videoEls.current.delete(id);
    }
  }, [clips]);

  useEffect(() => {
    for (const [, v] of videoEls.current) {
      v.volume = videoVolume;
    }
  }, [videoVolume]);

  function getClipAtTime(time: number) {
    let acc = 0;
    for (let i = 0; i < clips.length; i++) {
      const d = clips[i].endTrim - clips[i].startTrim;
      if (time < acc + d)
        return { clip: clips[i], localTime: time - acc, clipIndex: i };
      acc += d;
    }
    return clips.length > 0
      ? {
          clip: clips[clips.length - 1],
          localTime:
            clips[clips.length - 1].endTrim - clips[clips.length - 1].startTrim,
          clipIndex: clips.length - 1,
        }
      : null;
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: getClipAtTime is stable closure
  const drawFrame = useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas || clips.length === 0) {
        const ctx = canvasRef.current?.getContext("2d");
        if (ctx && canvasRef.current) {
          ctx.fillStyle = "#0B0D12";
          ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);

      const info = getClipAtTime(time);
      if (!info) return;
      const { clip, localTime, clipIndex } = info;
      const vid = videoEls.current.get(clip.id);
      if (!vid) return;

      const targetTime = clip.startTrim + localTime;
      if (Math.abs(vid.currentTime - targetTime) > 0.1)
        vid.currentTime = targetTime;

      const trans = transitions[clipIndex];
      const clipDur = clip.endTrim - clip.startTrim;
      const transOutDur = trans?.duration ?? 0;

      if (
        trans &&
        clipIndex < clips.length - 1 &&
        localTime > clipDur - transOutDur
      ) {
        const nextClip = clips[clipIndex + 1];
        const nextVid = videoEls.current.get(nextClip.id);
        const progress = (localTime - (clipDur - transOutDur)) / transOutDur;
        const p = Math.max(0, Math.min(1, progress));
        if (nextVid) nextVid.currentTime = nextClip.startTrim;
        ctx.save();
        applyTransitionOut(ctx, vid, nextVid || null, trans, p, W, H);
        ctx.restore();
      } else {
        ctx.save();
        try {
          ctx.drawImage(vid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.restore();
      }

      if (clip.subtitle.text) {
        ctx.save();
        ctx.font = `${clip.subtitle.bold ? "bold" : "normal"} ${clip.subtitle.italic ? "italic" : "normal"} 20px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        const textW = ctx.measureText(clip.subtitle.text).width;
        ctx.fillRect(W / 2 - textW / 2 - 8, H - 44, textW + 16, 28);
        ctx.fillStyle = "#fff";
        ctx.fillText(clip.subtitle.text, W / 2, H - 25);
        if (clip.subtitle.underline) {
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(W / 2 - textW / 2, H - 23);
          ctx.lineTo(W / 2 + textW / 2, H - 23);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    [clips, transitions],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: onTimeUpdate/onPlayPause stable refs
  useEffect(() => {
    if (!isPlaying) {
      cancelAnimationFrame(rafRef.current);
      drawFrame(playheadRef.current);
      return;
    }
    lastTimeRef.current = performance.now();
    function loop(now: number) {
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      const newT = playheadRef.current + dt;
      if (newT >= totalDuration) {
        onTimeUpdate(0);
        onPlayPause(false);
        return;
      }
      onTimeUpdate(newT);
      drawFrame(newT);
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, totalDuration, drawFrame]);

  useEffect(() => {
    if (!isPlaying) drawFrame(playheadTime);
  }, [playheadTime, isPlaying, drawFrame]);

  const [showControls, setShowControls] = useState(true);

  return (
    <div
      className="relative w-full bg-[#0B0D12] rounded-2xl overflow-hidden flex flex-col"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      <div className="relative" style={{ paddingBottom: "56.25%" }}>
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ background: "#000" }}
        />

        {clips.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="text-5xl mb-3">🎬</div>
            <div className="text-[#E8EAF2] font-semibold text-lg">
              {t("welcome")}
            </div>
            <div className="text-[#A2A8B6] text-sm mt-1">{t("welcomeSub")}</div>
          </div>
        )}

        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-200 ${
            showControls || clips.length === 0 ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onPlayPause(!isPlaying)}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-violet-600 backdrop-blur-sm flex items-center justify-center text-white text-lg transition-all hover:scale-110"
            >
              {isPlaying ? "⏸" : "▶"}
            </button>
            {totalDuration > 0 && (
              <input
                type="range"
                min={0}
                max={totalDuration}
                step={0.01}
                value={playheadTime}
                onChange={(e) => {
                  onTimeUpdate(Number.parseFloat(e.target.value));
                  if (isPlaying) onPlayPause(false);
                }}
                className="flex-1 h-1 rounded-full accent-violet-500 cursor-pointer"
              />
            )}
            <span className="text-white text-xs font-mono tabular-nums">
              {formatTime(playheadTime)} / {formatTime(totalDuration)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function applyTransitionOut(
  ctx: CanvasRenderingContext2D,
  fromVid: HTMLVideoElement,
  toVid: HTMLVideoElement | null,
  trans: TransitionSettings,
  p: number,
  W: number,
  H: number,
) {
  const intensity = trans.intensity / 100;
  switch (trans.type) {
    case "fade":
    case "crossDissolve": {
      try {
        ctx.globalAlpha = 1;
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      if (toVid) {
        try {
          ctx.globalAlpha = p;
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "slideLeft": {
      const ox = -p * W;
      try {
        ctx.drawImage(fromVid, ox, 0, W, H);
      } catch {
        /* ignore */
      }
      if (toVid) {
        try {
          ctx.drawImage(toVid, ox + W, 0, W, H);
        } catch {
          /* ignore */
        }
      }
      break;
    }
    case "slideRight": {
      const ox = p * W;
      try {
        ctx.drawImage(fromVid, ox, 0, W, H);
      } catch {
        /* ignore */
      }
      if (toVid) {
        try {
          ctx.drawImage(toVid, ox - W, 0, W, H);
        } catch {
          /* ignore */
        }
      }
      break;
    }
    case "slideUp": {
      const oy = -p * H;
      try {
        ctx.drawImage(fromVid, 0, oy, W, H);
      } catch {
        /* ignore */
      }
      if (toVid) {
        try {
          ctx.drawImage(toVid, 0, oy + H, W, H);
        } catch {
          /* ignore */
        }
      }
      break;
    }
    case "slideDown": {
      const oy = p * H;
      try {
        ctx.drawImage(fromVid, 0, oy, W, H);
      } catch {
        /* ignore */
      }
      if (toVid) {
        try {
          ctx.drawImage(toVid, 0, oy - H, W, H);
        } catch {
          /* ignore */
        }
      }
      break;
    }
    case "zoomIn": {
      const scale = 1 + p * intensity * 0.5;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      ctx.translate(-W / 2, -H / 2);
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      ctx.restore();
      if (toVid) {
        ctx.globalAlpha = p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "zoomOut": {
      const scale = 1 - p * intensity * 0.3;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(Math.max(0.1, scale), Math.max(0.1, scale));
      ctx.translate(-W / 2, -H / 2);
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      ctx.restore();
      if (toVid) {
        ctx.globalAlpha = p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "wipe": {
      const wipeX = p * W;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W - wipeX, H);
      ctx.clip();
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      ctx.restore();
      if (toVid) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(W - wipeX, 0, wipeX, H);
        ctx.clip();
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.restore();
      }
      break;
    }
    case "blur": {
      const blurAmt = (1 - p) * intensity * 10;
      ctx.globalAlpha = 1;
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      if (blurAmt > 0) {
        ctx.globalAlpha = 0.3;
        for (let d = 1; d <= 3; d++) {
          try {
            ctx.drawImage(fromVid, (d * blurAmt) / 3, 0, W, H);
          } catch {
            /* ignore */
          }
          try {
            ctx.drawImage(fromVid, (-d * blurAmt) / 3, 0, W, H);
          } catch {
            /* ignore */
          }
        }
        ctx.globalAlpha = 1;
      }
      if (toVid) {
        ctx.globalAlpha = p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "glitch": {
      for (let s = 0; s < 8; s++) {
        const sy = (s / 8) * H;
        const sh = H / 8;
        const offsetX = (Math.random() - 0.5) * intensity * 30 * (1 - p);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, sy, W, sh);
        ctx.clip();
        try {
          ctx.drawImage(fromVid, offsetX, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.restore();
      }
      if (toVid) {
        ctx.globalAlpha = p * p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "spin": {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(p * Math.PI * 2 * intensity);
      const sc = 1 - p * 0.5;
      ctx.scale(sc, sc);
      ctx.translate(-W / 2, -H / 2);
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      ctx.restore();
      if (toVid) {
        ctx.globalAlpha = p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "cinematic": {
      try {
        ctx.globalAlpha = 1 - p;
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      if (toVid) {
        try {
          ctx.globalAlpha = p;
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
      }
      ctx.globalAlpha = 1;
      const barH = H * 0.12 * intensity;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, barH);
      ctx.fillRect(0, H - barH, W, barH);
      break;
    }
    case "flip3d": {
      const phase = p < 0.5 ? p * 2 : (p - 0.5) * 2;
      const scaleX = p < 0.5 ? 1 - phase : phase;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(scaleX, 1);
      ctx.translate(-W / 2, -H / 2);
      if (p < 0.5) {
        try {
          ctx.drawImage(fromVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
      } else if (toVid) {
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
      }
      ctx.restore();
      break;
    }
    case "pixelate": {
      const pixelSize = Math.max(
        1,
        Math.floor(((1 - p) * intensity * 0.4 * Math.min(W, H)) / 10),
      );
      if (pixelSize <= 1) {
        try {
          ctx.drawImage(fromVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
      } else {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const tmpW = Math.floor(W / pixelSize);
        const tmpH = Math.floor(H / pixelSize);
        const off = document.createElement("canvas");
        off.width = tmpW;
        off.height = tmpH;
        const offCtx = off.getContext("2d")!;
        try {
          offCtx.drawImage(fromVid, 0, 0, tmpW, tmpH);
        } catch {
          /* ignore */
        }
        ctx.drawImage(off, 0, 0, W, H);
        ctx.restore();
      }
      if (toVid) {
        ctx.globalAlpha = p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "ripple": {
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      const rippleR = p * Math.max(W, H);
      ctx.save();
      ctx.globalAlpha = 0.4 * (1 - p);
      ctx.strokeStyle = "white";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, rippleR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (toVid) {
        ctx.globalAlpha = p * p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "colorBurn": {
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      ctx.fillStyle = `rgba(255, 80, 0, ${(1 - p) * intensity * 0.8})`;
      ctx.fillRect(0, 0, W, H);
      if (toVid) {
        ctx.globalAlpha = p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "doorway": {
      const half = W / 2;
      const gap = p * half;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, half - gap, H);
      ctx.clip();
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(half + gap, 0, half - gap, H);
      ctx.clip();
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      ctx.restore();
      if (toVid) {
        ctx.globalAlpha = p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "filmBurn": {
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      const grad = ctx.createRadialGradient(
        W * 0.6,
        H * 0.3,
        0,
        W * 0.6,
        H * 0.3,
        W * 0.8,
      );
      grad.addColorStop(0, `rgba(255,200,50,${(1 - p) * intensity * 0.9})`);
      grad.addColorStop(0.4, `rgba(200,80,0,${(1 - p) * intensity * 0.5})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      if (toVid) {
        ctx.globalAlpha = p;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "kaleidoscope": {
      for (let s = 0; s < 6; s++) {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate((s / 6) * Math.PI * 2 + p * Math.PI);
        ctx.scale(p + 0.3, p + 0.3);
        ctx.translate(-W / 2, -H / 2);
        ctx.globalAlpha = 1 / 6;
        try {
          ctx.drawImage(fromVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (toVid) {
        ctx.globalAlpha = p * 0.8;
        try {
          ctx.drawImage(toVid, 0, 0, W, H);
        } catch {
          /* ignore */
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    default: {
      try {
        ctx.drawImage(fromVid, 0, 0, W, H);
      } catch {
        /* ignore */
      }
      break;
    }
  }
}

import { useCallback, useRef, useState } from "react";
import type {
  BackgroundMusic,
  EditorState,
  TransitionSettings,
  VideoClip,
} from "../types/editor";

function generateId() {
  return Math.random().toString(36).slice(2);
}

const defaultMusic: BackgroundMusic = {
  file: null,
  url: "",
  name: "",
  volume: 0.5,
  videoVolume: 1.0,
};

export function useVideoEditor() {
  const [state, setState] = useState<EditorState>({
    clips: [],
    transitions: [],
    selectedClipId: null,
    selectedTransitionIndex: null,
    playheadTime: 0,
    isPlaying: false,
    totalDuration: 0,
    music: defaultMusic,
    quality: "1080p",
    language: "en",
  });

  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());

  const calcTotal = (clips: VideoClip[]) =>
    clips.reduce((s, c) => s + (c.endTrim - c.startTrim), 0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: calcTotal is stable
  const addClip = useCallback(async (file: File) => {
    const url = URL.createObjectURL(file);
    const duration = await getVideoDuration(url);
    const thumbnail = await extractThumbnail(url);
    const clip: VideoClip = {
      id: generateId(),
      name: file.name.replace(/\.[^.]+$/, ""),
      file,
      url,
      duration,
      startTrim: 0,
      endTrim: duration,
      subtitle: {
        text: "",
        language: "en",
        bold: false,
        italic: false,
        underline: false,
      },
      thumbnail,
    };
    setState((s) => {
      const clips = [...s.clips, clip];
      const transitions =
        s.transitions.length < clips.length - 1
          ? [
              ...s.transitions,
              { type: "fade" as const, duration: 0.5, speed: 5, intensity: 50 },
            ]
          : s.transitions;
      return { ...s, clips, transitions, totalDuration: calcTotal(clips) };
    });
    return clip;
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: calcTotal is stable
  const removeClip = useCallback((id: string) => {
    setState((s) => {
      const idx = s.clips.findIndex((c) => c.id === id);
      const clips = s.clips.filter((c) => c.id !== id);
      const transitions = s.transitions.filter(
        (_, i) => i !== idx && i !== idx - 1,
      );
      return {
        ...s,
        clips,
        transitions,
        totalDuration: calcTotal(clips),
        selectedClipId: null,
      };
    });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: calcTotal is stable
  const reorderClips = useCallback((fromIdx: number, toIdx: number) => {
    setState((s) => {
      const clips = [...s.clips];
      const [moved] = clips.splice(fromIdx, 1);
      clips.splice(toIdx, 0, moved);
      return { ...s, clips, totalDuration: calcTotal(clips) };
    });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: calcTotal is stable
  const updateTrim = useCallback(
    (id: string, startTrim: number, endTrim: number) => {
      setState((s) => {
        const clips = s.clips.map((c) =>
          c.id === id ? { ...c, startTrim, endTrim } : c,
        );
        return { ...s, clips, totalDuration: calcTotal(clips) };
      });
    },
    [],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: calcTotal is stable
  const cutAtPlayhead = useCallback((clipId: string) => {
    setState((s) => {
      const idx = s.clips.findIndex((c) => c.id === clipId);
      if (idx === -1) return s;
      const clip = s.clips[idx];
      // Find playhead relative to this clip
      let t = 0;
      for (let i = 0; i < idx; i++)
        t += s.clips[i].endTrim - s.clips[i].startTrim;
      const localTime = s.playheadTime - t;
      const cutPoint = clip.startTrim + localTime;
      if (cutPoint <= clip.startTrim + 0.1 || cutPoint >= clip.endTrim - 0.1)
        return s;
      const a: VideoClip = { ...clip, id: generateId(), endTrim: cutPoint };
      const b: VideoClip = { ...clip, id: generateId(), startTrim: cutPoint };
      const clips = [...s.clips.slice(0, idx), a, b, ...s.clips.slice(idx + 1)];
      const newTrans: TransitionSettings = {
        type: "fade",
        duration: 0.5,
        speed: 5,
        intensity: 50,
      };
      const transitions = [
        ...s.transitions.slice(0, idx),
        newTrans,
        ...s.transitions.slice(idx),
      ];
      return {
        ...s,
        clips,
        transitions,
        totalDuration: calcTotal(clips),
        selectedClipId: a.id,
      };
    });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: calcTotal is stable
  const mergeClips = useCallback((clipId: string) => {
    setState((s) => {
      const idx = s.clips.findIndex((c) => c.id === clipId);
      if (idx === -1 || idx >= s.clips.length - 1) return s;
      const a = s.clips[idx];
      const b = s.clips[idx + 1];
      if (a.url !== b.url) return s; // only merge same source
      const merged: VideoClip = { ...a, endTrim: b.endTrim };
      const clips = [
        ...s.clips.slice(0, idx),
        merged,
        ...s.clips.slice(idx + 2),
      ];
      const transitions = s.transitions.filter((_, i) => i !== idx);
      return {
        ...s,
        clips,
        transitions,
        totalDuration: calcTotal(clips),
        selectedClipId: merged.id,
      };
    });
  }, []);

  const updateSubtitle = useCallback(
    (clipId: string, field: string, value: string | boolean) => {
      setState((s) => ({
        ...s,
        clips: s.clips.map((c) =>
          c.id === clipId
            ? { ...c, subtitle: { ...c.subtitle, [field]: value } }
            : c,
        ),
      }));
    },
    [],
  );

  const addTransition = useCallback(
    (index: number, settings: TransitionSettings) => {
      setState((s) => {
        const transitions = [...s.transitions];
        transitions[index] = settings;
        return { ...s, transitions };
      });
    },
    [],
  );

  const updateTransition = useCallback(
    (index: number, settings: Partial<TransitionSettings>) => {
      setState((s) => {
        const transitions = s.transitions.map((t, i) =>
          i === index ? { ...t, ...settings } : t,
        );
        return { ...s, transitions };
      });
    },
    [],
  );

  const setMusic = useCallback(async (file: File) => {
    const url = URL.createObjectURL(file);
    setState((s) => ({
      ...s,
      music: { ...s.music, file, url, name: file.name },
    }));
  }, []);

  const updateMusicVolume = useCallback((volume: number) => {
    setState((s) => ({ ...s, music: { ...s.music, volume } }));
  }, []);

  const updateVideoVolume = useCallback((videoVolume: number) => {
    setState((s) => ({ ...s, music: { ...s.music, videoVolume } }));
  }, []);

  const setPlayhead = useCallback((t: number) => {
    setState((s) => ({
      ...s,
      playheadTime: Math.max(0, Math.min(t, s.totalDuration)),
    }));
  }, []);

  const setPlaying = useCallback((v: boolean) => {
    setState((s) => ({ ...s, isPlaying: v }));
  }, []);

  const selectClip = useCallback((id: string | null) => {
    setState((s) => ({
      ...s,
      selectedClipId: id,
      selectedTransitionIndex: null,
    }));
  }, []);

  const selectTransition = useCallback((idx: number | null) => {
    setState((s) => ({
      ...s,
      selectedTransitionIndex: idx,
      selectedClipId: null,
    }));
  }, []);

  const setQuality = useCallback((q: "720p" | "1080p") => {
    setState((s) => ({ ...s, quality: q }));
  }, []);

  return {
    state,
    videoRefs,
    addClip,
    removeClip,
    reorderClips,
    updateTrim,
    cutAtPlayhead,
    mergeClips,
    updateSubtitle,
    addTransition,
    updateTransition,
    setMusic,
    updateMusicVolume,
    updateVideoVolume,
    setPlayhead,
    setPlaying,
    selectClip,
    selectTransition,
    setQuality,
  };
}

async function getVideoDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.src = url;
    v.onloadedmetadata = () => resolve(v.duration || 5);
    v.onerror = () => resolve(5);
  });
}

async function extractThumbnail(url: string): Promise<string> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.src = url;
    v.currentTime = 0.5;
    v.onloadeddata = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 120;
        c.height = 68;
        c.getContext("2d")?.drawImage(v, 0, 0, 120, 68);
        resolve(c.toDataURL("image/jpeg", 0.6));
      } catch {
        resolve("");
      }
    };
    v.onerror = () => resolve("");
  });
}

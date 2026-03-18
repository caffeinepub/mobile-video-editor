export type TransitionType =
  | "fade"
  | "zoomIn"
  | "zoomOut"
  | "slideLeft"
  | "slideRight"
  | "slideUp"
  | "slideDown"
  | "blur"
  | "glitch"
  | "spin"
  | "cinematic"
  | "flip3d"
  | "crossDissolve"
  | "wipe"
  | "pixelate"
  | "ripple"
  | "colorBurn"
  | "doorway"
  | "kaleidoscope"
  | "filmBurn";

export interface TransitionSettings {
  type: TransitionType;
  duration: number; // seconds, 0.2 – 3.0
  speed: number; // 1 – 10
  intensity: number; // 0 – 100
}

export interface Subtitle {
  text: string;
  language: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
}

export interface VideoClip {
  id: string;
  name: string;
  file: File | null;
  url: string;
  duration: number;
  startTrim: number;
  endTrim: number;
  subtitle: Subtitle;
  thumbnail: string;
}

export interface BackgroundMusic {
  file: File | null;
  url: string;
  name: string;
  volume: number;
  videoVolume: number;
}

export interface EditorState {
  clips: VideoClip[];
  transitions: TransitionSettings[];
  selectedClipId: string | null;
  selectedTransitionIndex: number | null;
  playheadTime: number;
  isPlaying: boolean;
  totalDuration: number;
  music: BackgroundMusic;
  quality: "720p" | "1080p";
  language: string;
}

export type Language = {
  code: string;
  label: string;
  nativeLabel: string;
  rtl?: boolean;
};

export const LANGUAGES: Language[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिंदी" },
  { code: "es", label: "Spanish", nativeLabel: "Español" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", rtl: true },
  { code: "fr", label: "French", nativeLabel: "Français" },
  { code: "pt", label: "Portuguese", nativeLabel: "Português" },
  { code: "de", label: "German", nativeLabel: "Deutsch" },
  { code: "ja", label: "Japanese", nativeLabel: "日本語" },
];

export const TRANSITIONS: {
  type: TransitionType;
  label: string;
  icon: string;
  category: string;
}[] = [
  { type: "fade", label: "Fade", icon: "◑", category: "Basic" },
  {
    type: "crossDissolve",
    label: "Cross Dissolve",
    icon: "⊕",
    category: "Basic",
  },
  { type: "wipe", label: "Wipe", icon: "▷", category: "Basic" },
  { type: "slideLeft", label: "Slide Left", icon: "←", category: "Slide" },
  { type: "slideRight", label: "Slide Right", icon: "→", category: "Slide" },
  { type: "slideUp", label: "Slide Up", icon: "↑", category: "Slide" },
  { type: "slideDown", label: "Slide Down", icon: "↓", category: "Slide" },
  { type: "zoomIn", label: "Zoom In", icon: "⊕", category: "Zoom" },
  { type: "zoomOut", label: "Zoom Out", icon: "⊖", category: "Zoom" },
  { type: "spin", label: "Spin", icon: "↻", category: "Motion" },
  { type: "flip3d", label: "3D Flip", icon: "⟁", category: "Motion" },
  { type: "doorway", label: "Doorway", icon: "⫿", category: "Motion" },
  { type: "blur", label: "Blur", icon: "◎", category: "FX" },
  { type: "glitch", label: "Glitch", icon: "▨", category: "FX" },
  { type: "pixelate", label: "Pixelate", icon: "⊞", category: "FX" },
  { type: "ripple", label: "Ripple", icon: "◉", category: "FX" },
  { type: "colorBurn", label: "Color Burn", icon: "🔥", category: "FX" },
  { type: "cinematic", label: "Cinematic", icon: "🎬", category: "FX" },
  { type: "filmBurn", label: "Film Burn", icon: "🎞", category: "FX" },
  { type: "kaleidoscope", label: "Kaleidoscope", icon: "✦", category: "FX" },
];

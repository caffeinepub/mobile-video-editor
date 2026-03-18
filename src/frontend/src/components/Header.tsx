import React, { useState, useRef, useEffect } from "react";
import { useLang } from "../i18n/LanguageContext";
import { LANGUAGES } from "../types/editor";

const NAV_TABS = [
  "project",
  "media",
  "tools",
  "effects",
  "audio",
  "export",
] as const;
type Tab = (typeof NAV_TABS)[number];

interface HeaderProps {
  activeTab: Tab;
  onTabChange: (t: Tab) => void;
}

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  const { lang, setLang, t } = useLang();
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node))
        setLangOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const currentLang = LANGUAGES.find((l) => l.code === lang);
  const tabLabels: Record<Tab, string> = {
    project: t("project"),
    media: t("media"),
    tools: t("tools"),
    effects: t("effects"),
    audio: t("audio"),
    export: t("export"),
  };

  return (
    <header className="flex items-center h-14 px-4 bg-[#0F1118] border-b border-[#242834] flex-shrink-0 gap-4">
      {/* Brand */}
      <div className="flex items-center gap-2 min-w-[100px]">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-sm"
          style={{ background: "linear-gradient(135deg,#8B5CF6,#22C1C3)" }}
        >
          V
        </div>
        <span className="text-white font-semibold text-base tracking-tight">
          vidFlow
        </span>
      </div>

      {/* Nav tabs */}
      <nav className="hidden md:flex items-center gap-1 flex-1">
        {NAV_TABS.map((tab) => (
          <button
            type="button"
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`px-3 py-1.5 text-sm rounded-md transition-all duration-150 capitalize ${
              activeTab === tab
                ? "text-violet-400 bg-violet-500/10"
                : "text-[#A2A8B6] hover:text-[#E8EAF2] hover:bg-white/5"
            }`}
          >
            {tabLabels[tab]}
            {activeTab === tab && (
              <div className="h-0.5 bg-violet-500 mt-1 rounded-full" />
            )}
          </button>
        ))}
      </nav>

      {/* Right controls */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Language */}
        <div className="relative" ref={langRef}>
          <button
            type="button"
            onClick={() => setLangOpen((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#151824] border border-[#242834] rounded-full text-sm text-[#A2A8B6] hover:text-white hover:border-violet-500/50 transition-all"
          >
            <span className="text-base">🌐</span>
            <span className="hidden sm:inline">
              {currentLang?.nativeLabel ?? "EN"}
            </span>
          </button>
          {langOpen && (
            <div className="absolute right-0 top-10 z-50 w-48 bg-[#151824] border border-[#242834] rounded-xl shadow-2xl overflow-hidden">
              {LANGUAGES.map((l) => (
                <button
                  type="button"
                  key={l.code}
                  onClick={() => {
                    setLang(l.code);
                    setLangOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-white/5 transition-colors ${
                    l.code === lang ? "text-violet-400" : "text-[#E8EAF2]"
                  }`}
                >
                  <span>{l.nativeLabel}</span>
                  <span className="text-xs text-[#A2A8B6]">{l.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="px-4 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-full transition-all hover:shadow-[0_0_16px_rgba(139,92,246,0.5)]"
        >
          {t("upgrade")}
        </button>

        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
          U
        </div>
      </div>
    </header>
  );
}

export type { Tab };

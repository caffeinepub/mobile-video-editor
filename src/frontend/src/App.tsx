import React, { useState, lazy, Suspense } from "react";
import AudioPanel from "./components/AudioPanel";
import ClipEditor from "./components/ClipEditor";
import ExportModal from "./components/ExportModal";
import Header, { type Tab } from "./components/Header";
import MediaLibrary from "./components/MediaLibrary";
import SubtitleEditor from "./components/SubtitleEditor";
import Timeline from "./components/Timeline";
import VideoPreview from "./components/VideoPreview";
import { useVideoEditor } from "./hooks/useVideoEditor";
import { LanguageProvider } from "./i18n/LanguageContext";
import { useLang } from "./i18n/LanguageContext";

const TransitionPicker = lazy(() => import("./components/TransitionPicker"));

function EditorApp() {
  const { t, isRTL } = useLang();
  const editor = useVideoEditor();
  const { state } = editor;

  const [activeTab, setActiveTab] = useState<Tab>("media");
  const [showExport, setShowExport] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<
    "media" | "transitions" | "subtitles" | "audio"
  >("media");

  const selectedClip =
    state.clips.find((c) => c.id === state.selectedClipId) ?? null;
  const selectedClipIndex = state.clips.findIndex(
    (c) => c.id === state.selectedClipId,
  );
  const canMerge =
    selectedClipIndex >= 0 && selectedClipIndex < state.clips.length - 1;

  // Sync activeTab -> mobilePanel
  function handleTabChange(tab: Tab) {
    setActiveTab(tab);
    if (tab === "export") {
      setShowExport(true);
      return;
    }
    const map: Partial<Record<Tab, typeof mobilePanel>> = {
      media: "media",
      effects: "transitions",

      audio: "audio",
    };
    if (map[tab]) setMobilePanel(map[tab]!);
  }

  return (
    <div
      className="flex flex-col h-screen bg-[#0B0D12] text-[#E8EAF2] overflow-hidden"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <Header activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT PANEL */}
        <div className="hidden lg:flex flex-col w-72 bg-[#0F1118] border-r border-[#242834] overflow-y-auto p-4 gap-5 flex-shrink-0">
          <MediaLibrary
            clips={state.clips}
            selectedClipId={state.selectedClipId}
            onImport={editor.addClip}
            onSelectClip={editor.selectClip}
            onRemoveClip={editor.removeClip}
          />
          <div className="border-t border-[#242834]" />
          <Suspense
            fallback={<div className="text-xs text-[#A2A8B6]">Loading...</div>}
          >
            <TransitionPicker
              transitions={state.transitions}
              selectedIndex={state.selectedTransitionIndex}
              clipCount={state.clips.length}
              onSelectIndex={editor.selectTransition}
              onUpdate={editor.updateTransition}
              onAdd={editor.addTransition}
            />
          </Suspense>
        </div>

        {/* CENTER */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Preview area */}
          <div className="flex-1 flex items-center justify-center p-4 overflow-hidden min-h-0">
            <div className="w-full max-w-3xl">
              <VideoPreview
                clips={state.clips}
                transitions={state.transitions}
                playheadTime={state.playheadTime}
                isPlaying={state.isPlaying}
                onPlayPause={editor.setPlaying}
                onTimeUpdate={editor.setPlayhead}
                videoVolume={state.music.videoVolume}
              />
            </div>
          </div>

          {/* Toolbar (desktop) */}
          <div className="hidden lg:flex items-center justify-between px-4 py-2 bg-[#0F1118] border-t border-[#242834]">
            <div className="flex items-center gap-2">
              {selectedClip && (
                <>
                  <button
                    type="button"
                    onClick={() => editor.cutAtPlayhead(selectedClip.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#151824] border border-[#242834] rounded-lg text-[#E8EAF2] hover:border-cyan-500/50 hover:text-cyan-400 transition-all"
                  >
                    ✂ {t("cut")}
                  </button>
                  <button
                    type="button"
                    onClick={() => editor.mergeClips(selectedClip.id)}
                    disabled={!canMerge}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border transition-all ${
                      canMerge
                        ? "bg-[#151824] border-[#242834] text-[#E8EAF2] hover:border-cyan-500/50 hover:text-cyan-400"
                        : "opacity-40 cursor-not-allowed bg-[#151824] border-[#242834] text-[#A2A8B6]"
                    }`}
                  >
                    ⊕ {t("merge")}
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => editor.setPlaying(!state.isPlaying)}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-all hover:shadow-[0_0_12px_rgba(139,92,246,0.4)]"
              >
                {state.isPlaying ? `⏸ ${t("pause")}` : `▶ ${t("preview")}`}
              </button>
              <button
                type="button"
                onClick={() => setShowExport(true)}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white rounded-lg transition-all hover:shadow-[0_0_12px_rgba(139,92,246,0.4)]"
              >
                ⤓ {t("export")}
              </button>
            </div>
          </div>

          {/* Timeline */}
          <Timeline
            clips={state.clips}
            transitions={state.transitions}
            playheadTime={state.playheadTime}
            selectedClipId={state.selectedClipId}
            selectedTransitionIndex={state.selectedTransitionIndex}
            totalDuration={state.totalDuration}
            onSelectClip={editor.selectClip}
            onSelectTransition={editor.selectTransition}
            onReorder={editor.reorderClips}
            onSeek={editor.setPlayhead}
            onImport={editor.addClip}
          />

          {/* Mobile bottom nav */}
          <div className="lg:hidden flex items-center justify-around border-t border-[#242834] bg-[#0F1118] py-2">
            {(["media", "transitions", "subtitles", "audio"] as const).map(
              (p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setMobilePanel(p)}
                  className={`text-xs px-2 py-1 rounded-lg transition-all ${
                    mobilePanel === p
                      ? "text-violet-400 bg-violet-500/10"
                      : "text-[#A2A8B6]"
                  }`}
                >
                  {p === "media"
                    ? t("media")
                    : p === "transitions"
                      ? t("transitions")
                      : p === "subtitles"
                        ? t("subtitles")
                        : t("audio")}
                </button>
              ),
            )}
            <button
              type="button"
              onClick={() => setShowExport(true)}
              className="text-xs px-3 py-1 bg-violet-600 text-white rounded-lg"
            >
              {t("export")}
            </button>
          </div>
        </div>

        {/* RIGHT PANEL (desktop) */}
        <div className="hidden lg:flex flex-col w-72 bg-[#0F1118] border-l border-[#242834] overflow-y-auto p-4 gap-5 flex-shrink-0">
          {selectedClip && (
            <>
              <ClipEditor
                clip={selectedClip}
                onUpdateTrim={editor.updateTrim}
                onCut={editor.cutAtPlayhead}
                onMerge={editor.mergeClips}
                onDelete={editor.removeClip}
                canMerge={canMerge}
              />
              <div className="border-t border-[#242834]" />
            </>
          )}
          <SubtitleEditor
            clip={selectedClip}
            onUpdate={editor.updateSubtitle}
          />
          <div className="border-t border-[#242834]" />
          <AudioPanel
            music={state.music}
            onImportMusic={editor.setMusic}
            onVideoVolumeChange={editor.updateVideoVolume}
            onMusicVolumeChange={editor.updateMusicVolume}
          />
        </div>

        {/* Mobile sliding panel */}
        <div className="lg:hidden fixed inset-x-0 bottom-12 z-30 bg-[#151824] border-t border-[#242834] max-h-64 overflow-y-auto p-4 transition-all duration-300">
          {mobilePanel === "media" && (
            <MediaLibrary
              clips={state.clips}
              selectedClipId={state.selectedClipId}
              onImport={editor.addClip}
              onSelectClip={editor.selectClip}
              onRemoveClip={editor.removeClip}
            />
          )}
          {mobilePanel === "transitions" && (
            <Suspense
              fallback={
                <div className="text-xs text-[#A2A8B6]">Loading...</div>
              }
            >
              <TransitionPicker
                transitions={state.transitions}
                selectedIndex={state.selectedTransitionIndex}
                clipCount={state.clips.length}
                onSelectIndex={editor.selectTransition}
                onUpdate={editor.updateTransition}
                onAdd={editor.addTransition}
              />
            </Suspense>
          )}
          {mobilePanel === "subtitles" && (
            <SubtitleEditor
              clip={selectedClip}
              onUpdate={editor.updateSubtitle}
            />
          )}
          {mobilePanel === "audio" && (
            <AudioPanel
              music={state.music}
              onImportMusic={editor.setMusic}
              onVideoVolumeChange={editor.updateVideoVolume}
              onMusicVolumeChange={editor.updateMusicVolume}
            />
          )}
        </div>
      </div>

      {showExport && (
        <ExportModal
          onClose={() => setShowExport(false)}
          quality={state.quality}
          onQualityChange={editor.setQuality}
          hasClips={state.clips.length > 0}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <EditorApp />
    </LanguageProvider>
  );
}

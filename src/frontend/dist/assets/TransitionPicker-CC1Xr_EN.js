import { u as useLang, r as reactExports, T as TRANSITIONS, j as jsxRuntimeExports, R as React } from "./index-DSgA20LY.js";
const CATEGORIES = ["Basic", "Slide", "Zoom", "Motion", "FX"];
function TransitionPicker({
  transitions,
  selectedIndex,
  clipCount,
  onUpdate,
  onAdd
}) {
  const { t } = useLang();
  const [activeCategory, setActiveCategory] = reactExports.useState("Basic");
  const [previewType, setPreviewType] = reactExports.useState(null);
  const [insertIdx, setInsertIdx] = reactExports.useState(0);
  const filteredTransitions = TRANSITIONS.filter(
    (tr) => tr.category === activeCategory
  );
  const currentSettings = selectedIndex !== null && transitions[selectedIndex] ? transitions[selectedIndex] : { type: "fade", duration: 0.5, speed: 5, intensity: 50 };
  function applyTransition(type) {
    const s = { ...currentSettings, type };
    if (selectedIndex !== null) {
      onUpdate(selectedIndex, { type });
    } else {
      onAdd(insertIdx, s);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between", children: /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-xs font-semibold text-[#A2A8B6] uppercase tracking-wider", children: t("transitions") }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1 flex-wrap", children: CATEGORIES.map((cat) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => setActiveCategory(cat),
        className: `px-2.5 py-1 text-xs rounded-full transition-all ${activeCategory === cat ? "bg-violet-600 text-white" : "bg-[#0F1118] text-[#A2A8B6] hover:text-white border border-[#242834]"}`,
        children: cat
      },
      cat
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-1.5", children: filteredTransitions.map((tr) => {
      var _a;
      const isActive = selectedIndex !== null && ((_a = transitions[selectedIndex]) == null ? void 0 : _a.type) === tr.type;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onMouseEnter: () => setPreviewType(tr.type),
          onMouseLeave: () => setPreviewType(null),
          onClick: () => applyTransition(tr.type),
          className: `flex flex-col items-center gap-1 p-2 rounded-xl border text-xs transition-all ${isActive ? "border-violet-500 bg-violet-500/20 text-violet-300 shadow-[0_0_10px_rgba(139,92,246,0.3)]" : "border-[#242834] bg-[#0F1118] text-[#A2A8B6] hover:border-violet-500/50 hover:text-white hover:bg-white/5"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-lg leading-none", children: tr.icon }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate w-full text-center", children: tr.label })
          ]
        },
        tr.type
      );
    }) }),
    previewType && /* @__PURE__ */ jsxRuntimeExports.jsx(TransitionMiniPreview, { type: previewType }),
    (selectedIndex !== null || clipCount > 1) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 space-y-3 bg-[#0F1118] rounded-xl p-3 border border-[#242834]", children: [
      selectedIndex === null && clipCount > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "label",
          {
            htmlFor: "gap-select",
            className: "text-xs text-[#A2A8B6] mb-1 block",
            children: "Insert at gap"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "select",
          {
            id: "gap-select",
            value: insertIdx,
            onChange: (e) => setInsertIdx(+e.target.value),
            className: "w-full bg-[#151824] border border-[#242834] rounded-lg px-2 py-1.5 text-xs text-white",
            children: Array.from({ length: clipCount - 1 }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: gap indices are positional
              /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: i, children: [
                "Gap ",
                i + 1
              ] }, i)
            ))
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Slider,
        {
          label: t("duration"),
          min: 0.2,
          max: 3,
          step: 0.1,
          value: currentSettings.duration,
          onChange: (v) => selectedIndex !== null ? onUpdate(selectedIndex, { duration: v }) : null,
          display: (v) => `${v.toFixed(1)}s`
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Slider,
        {
          label: t("speed"),
          min: 1,
          max: 10,
          step: 0.5,
          value: currentSettings.speed,
          onChange: (v) => selectedIndex !== null ? onUpdate(selectedIndex, { speed: v }) : null,
          display: (v) => `${v.toFixed(1)}x`
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Slider,
        {
          label: t("intensity"),
          min: 0,
          max: 100,
          step: 1,
          value: currentSettings.intensity,
          onChange: (v) => selectedIndex !== null ? onUpdate(selectedIndex, { intensity: v }) : null,
          display: (v) => `${Math.round(v)}%`
        }
      )
    ] })
  ] });
}
function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  display
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between text-xs text-[#A2A8B6] mb-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-violet-400", children: display(value) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        type: "range",
        min,
        max,
        step,
        value,
        onChange: (e) => onChange(Number.parseFloat(e.target.value)),
        className: "w-full h-1.5 rounded-full accent-violet-500 cursor-pointer"
      }
    )
  ] });
}
function TransitionMiniPreview({ type }) {
  const [frame, setFrame] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setFrame((f) => (f + 1) % 60), 16);
    return () => clearInterval(id);
  }, []);
  const progress = frame % 60 / 60;
  const getStyle = () => {
    switch (type) {
      case "fade":
        return { opacity: progress };
      case "zoomIn":
        return {
          transform: `scale(${0.5 + progress * 0.5})`,
          opacity: progress
        };
      case "zoomOut":
        return {
          transform: `scale(${1.5 - progress * 0.5})`,
          opacity: progress
        };
      case "slideLeft":
        return {
          transform: `translateX(${(1 - progress) * 100}%)`,
          opacity: 1
        };
      case "slideRight":
        return {
          transform: `translateX(${-(1 - progress) * 100}%)`,
          opacity: 1
        };
      case "slideUp":
        return {
          transform: `translateY(${(1 - progress) * 100}%)`,
          opacity: 1
        };
      case "slideDown":
        return {
          transform: `translateY(${-(1 - progress) * 100}%)`,
          opacity: 1
        };
      case "blur":
        return { filter: `blur(${(1 - progress) * 8}px)`, opacity: progress };
      case "glitch":
        return {
          transform: `translateX(${Math.sin(progress * 20) * 4}px)`,
          filter: `hue-rotate(${progress * 360}deg)`
        };
      case "spin":
        return {
          transform: `rotate(${progress * 360}deg) scale(${0.5 + progress * 0.5})`,
          opacity: progress
        };
      case "pixelate":
        return {
          filter: `contrast(${1 + (1 - progress) * 2})`,
          opacity: progress
        };
      case "ripple":
        return {
          transform: `scale(${1 + Math.sin(progress * Math.PI) * 0.1})`,
          opacity: progress
        };
      case "wipe":
        return { clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)` };
      case "flip3d":
        return {
          transform: `perspective(200px) rotateY(${(1 - progress) * 90}deg)`
        };
      case "colorBurn":
        return {
          filter: `saturate(${2 - progress}) brightness(${0.5 + progress * 0.5})`,
          opacity: progress
        };
      case "doorway":
        return { transform: `scaleX(${progress})`, opacity: 1 };
      case "cinematic":
        return {
          opacity: progress,
          filter: `brightness(${0.3 + progress * 0.7}) contrast(1.2)`
        };
      case "crossDissolve":
        return { opacity: progress };
      case "filmBurn":
        return {
          filter: `sepia(${1 - progress}) brightness(${0.5 + progress * 0.8})`,
          opacity: progress
        };
      case "kaleidoscope":
        return {
          transform: `rotate(${progress * 45}deg) scale(${0.8 + progress * 0.2})`,
          filter: `hue-rotate(${progress * 180}deg)`
        };
      default:
        return { opacity: progress };
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative h-16 bg-[#0F1118] rounded-xl overflow-hidden border border-[#242834]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-violet-900 to-cyan-900 opacity-40" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "w-12 h-8 rounded bg-gradient-to-r from-violet-500 to-cyan-500",
        style: getStyle()
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-x-0 bottom-1 text-center text-xs text-[#A2A8B6]", children: "preview" })
  ] });
}
export {
  TransitionPicker as default
};

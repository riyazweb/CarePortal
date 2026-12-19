import { useEffect, useState } from "react";
import { MousePointer2, Play, Pause, ChevronLeft, ChevronRight, X } from "lucide-react";

const TOUR_STEPS = [
  {
    selector: '[data-tour="brand"]',
    subtitle: "CarePortal — Click here anytime to return Home.",
  },
  {
    selector: '[data-tour="auth-controls"]',
    subtitle: "Switch Light / Dark mode or Log in with JWT security.",
  },
  {
    selector: '[data-tour="nav-tabs"]',
    subtitle: "Jump between Patients, Doctors, Mappings & Triage.",
  },
  {
    selector: '[data-tour="ai-search"]',
    subtitle: "Ask any question here — Bytes ai searches your live database.",
  },
  {
    selector: '[data-tour="doctor-search"]',
    subtitle: "Filter 484+ doctors by name, hospital, or specialty.",
  },
  {
    selector: '[data-tour="stats-grid"]',
    subtitle: "Live clinic counts — click any card to open it.",
  },
  {
    selector: '[data-tour="triage-banner"]',
    subtitle: "Check symptoms & assign the right specialist in 1 click.",
  },
];

export default function ProductTour({ open, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [spotlight, setSpotlight] = useState(null);

  useEffect(() => {
    if (!open) {
      setStepIndex(0);
      setAutoPlay(true);
      setSpotlight(null);
      return;
    }

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const step = TOUR_STEPS[stepIndex];
    const target = document.querySelector(step.selector);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (target) {
      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "center",
      });

      const updateRect = () => {
        const rect = target.getBoundingClientRect();
        setSpotlight({
          top: rect.top - 6,
          left: rect.left - 6,
          width: rect.width + 12,
          height: rect.height + 12,
          pointerX: Math.min(window.innerWidth - 40, Math.max(24, rect.left + rect.width * 0.45)),
          pointerY: Math.min(window.innerHeight - 40, Math.max(24, rect.top + rect.height * 0.55)),
        });
      };

      updateRect();
      const settleTimer = setTimeout(updateRect, 350);
      window.addEventListener("scroll", updateRect, { passive: true });
      window.addEventListener("resize", updateRect);

      return () => {
        clearTimeout(settleTimer);
        window.removeEventListener("scroll", updateRect);
        window.removeEventListener("resize", updateRect);
      };
    } else {
      setSpotlight(null);
    }
  }, [open, stepIndex]);

  useEffect(() => {
    if (!open || !autoPlay) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= TOUR_STEPS.length - 1) {
          onClose();
          return 0;
        }
        return prev + 1;
      });
    }, 3400);
    return () => clearInterval(timer);
  }, [open, autoPlay, onClose]);

  if (!open) return null;

  const step = TOUR_STEPS[stepIndex];
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  return (
    <div className="no-print fixed inset-0 z-50 pointer-events-none">
      {/* Darkened Backdrop */}
      <div className="absolute inset-0 bg-[#0D1520]/45 pointer-events-auto" onClick={onClose} />

      {/* Animated Spotlight Ring on Active Element */}
      {spotlight && (
        <div
          style={{
            transform: `translate3d(${spotlight.left}px, ${spotlight.top}px, 0)`,
            width: `${spotlight.width}px`,
            height: `${spotlight.height}px`,
          }}
          className="fixed top-0 left-0 rounded-2xl border-2 border-[#4EA8C7] bg-white/5 shadow-[0_0_0_9999px_rgba(13,21,32,0.45)] transition-[transform,width,height] duration-500 ease-out pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Animated Auto-Mouse Pointer */}
      {spotlight && (
        <div
          style={{
            transform: `translate3d(${spotlight.pointerX}px, ${spotlight.pointerY}px, 0)`,
          }}
          className="fixed top-0 left-0 z-50 transition-transform duration-700 ease-out pointer-events-none"
          aria-hidden="true"
        >
          <div className="relative">
            <span className="absolute -inset-2.5 rounded-full bg-[#4EA8C7]/40 animate-ping" />
            <div className="w-9 h-9 rounded-full bg-[#2582A1] text-white shadow-xl flex items-center justify-center border-2 border-white">
              <MousePointer2 className="w-4 h-4" />
            </div>
          </div>
        </div>
      )}

      {/* Big Cinema-Style Subtitle + Minimal Controls */}
      <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-2xl pointer-events-auto space-y-3">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="CarePortal Quick Tour"
          className="rounded-3xl bg-[#0D1520]/95 text-white border border-[#243447] shadow-2xl px-6 py-5 text-center space-y-4"
        >
          <p className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
            {step.subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs font-semibold text-[#8CCCE0] tabular-nums">
              {stepIndex + 1} / {TOUR_STEPS.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1 text-xs font-semibold cursor-pointer"
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {autoPlay ? "Pause" : "Play"}
              </button>

              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => {
                  setAutoPlay(false);
                  setStepIndex((i) => Math.max(0, i - 1));
                }}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 px-3 py-1 text-xs font-semibold cursor-pointer"
                aria-label="Previous step"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  if (isLast) onClose();
                  else setStepIndex((i) => i + 1);
                }}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-full bg-[#2582A1] hover:bg-[#1D6A85] px-4 py-1 text-xs font-semibold cursor-pointer"
              >
                {isLast ? "Done" : "Next"}
                {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3.5 py-1 text-xs font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Skip
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

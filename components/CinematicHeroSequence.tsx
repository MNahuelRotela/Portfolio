"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import BrandMark from "./BrandMark";

const TOTAL_FRAMES = 121;
const PRELOAD_CONCURRENCY = 7;

type Language = "en" | "es";
type Theme = "light" | "dark";

type CinematicHeroSequenceProps = {
  language: Language;
  theme: Theme;
  onLanguageChange: (language: Language) => void;
  onThemeChange: (theme: Theme) => void;
};

const copy = {
  en: {
    loading: "Opening the work log",
    loadError: "The frame sequence could not be loaded.",
    introKicker: "01 · 07:14 · Context",
    introTitle: "I start by understanding what is actually happening.",
    introText: "People, rules, friction and the parts nobody wrote down yet.",
    secondKicker: "02 · 11:38 · Boundaries",
    secondTitle: "Then I draw the boundaries.",
    secondText: "Contracts, services and data shaped around the people who will depend on them.",
    thirdKicker: "03 · 18:42 · Operations",
    thirdTitle: "The hard part starts when the system goes live.",
    thirdText: "Frontend, backend, workers and integrations moving together under real pressure.",
    ctaKicker: "04 · 00:17 · Ownership",
    ctaTitle: "Code is one part. Judgement is the work.",
    ctaText: "Enter the decisions, systems and stories behind what I build.",
    scrollHint: "Advance through the work log",
    progress: "Work log",
    themeLabel: "Change color theme",
    capture: "Raw capture",
    status: "System active",
    signal: "Context → delivery",
  },
  es: {
    loading: "Abriendo la bitácora",
    loadError: "No se pudo cargar la secuencia de imágenes.",
    introKicker: "01 · 07:14 · Contexto",
    introTitle: "Empiezo por entender qué está pasando de verdad.",
    introText: "Personas, reglas, fricción y todo aquello que todavía nadie dejó por escrito.",
    secondKicker: "02 · 11:38 · Límites",
    secondTitle: "Después dibujo los límites.",
    secondText: "Contratos, servicios y datos pensados alrededor de quienes dependerán del sistema.",
    thirdKicker: "03 · 18:42 · Operación",
    thirdTitle: "Lo difícil empieza cuando el sistema vive.",
    thirdText: "Frontend, backend, workers e integraciones moviéndose juntos bajo presión real.",
    ctaKicker: "04 · 00:17 · Ownership",
    ctaTitle: "El código es una parte. El criterio es el trabajo.",
    ctaText: "Entra a las decisiones, sistemas e historias detrás de lo que construyo.",
    scrollHint: "Avanza por la bitácora de trabajo",
    progress: "Bitácora",
    themeLabel: "Cambiar tema de color",
    capture: "Captura cruda",
    status: "Sistema activo",
    signal: "Contexto → entrega",
  },
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function drawCoverImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  focusX = 0.5,
): void {
  const imageRatio = image.width / image.height;
  const canvasRatio = canvasWidth / canvasHeight;
  let drawWidth = canvasWidth;
  let drawHeight = canvasHeight;

  if (imageRatio > canvasRatio) {
    drawHeight = canvasHeight;
    drawWidth = drawHeight * imageRatio;
  } else {
    drawWidth = canvasWidth;
    drawHeight = drawWidth / imageRatio;
  }

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  context.drawImage(
    image,
    -(drawWidth - canvasWidth) * focusX,
    (canvasHeight - drawHeight) * 0.5,
    drawWidth,
    drawHeight,
  );
}

function frameCandidates(index: number): string[] {
  const number = String(index + 1).padStart(4, "0");
  const shortNumber = String(index + 1).padStart(3, "0");
  return [
    `/frames/hero/frame_${number}.jpg`,
    `/frames/hero/frame_${number}.webp`,
    `/ASSETS/FRAMES/ezgif-frame-${shortNumber}.jpg`,
  ];
}

async function loadFirstAvailable(candidates: string[]): Promise<HTMLImageElement> {
  for (const source of candidates) {
    try {
      return await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.decoding = "async";
        image.src = source;
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(source));
      });
    } catch {
      continue;
    }
  }
  throw new Error(`Unable to load ${candidates.join(", ")}`);
}

function findBestAvailableFrame(
  images: Array<HTMLImageElement | undefined>,
  targetIndex: number,
): HTMLImageElement | null {
  if (images[targetIndex]) {
    return images[targetIndex] ?? null;
  }

  for (let offset = 1; offset < images.length; offset += 1) {
    const previous = targetIndex - offset;
    const next = targetIndex + offset;
    if (previous >= 0 && images[previous]) {
      return images[previous] ?? null;
    }
    if (next < images.length && images[next]) {
      return images[next] ?? null;
    }
  }
  return null;
}

export default function CinematicHeroSequence({
  language,
  theme,
  onLanguageChange,
  onThemeChange,
}: CinematicHeroSequenceProps) {
  const t = copy[language];
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const imagesRef = useRef<Array<HTMLImageElement | undefined>>(Array(TOTAL_FRAMES));
  const animationRef = useRef<number | null>(null);
  const targetFrameRef = useRef(0);
  const displayFrameRef = useRef(0);
  const renderedFrameRef = useRef(-1);

  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [loadedFrames, setLoadedFrames] = useState(0);
  const [hasStartedScroll, setHasStartedScroll] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 135,
    damping: 30,
    mass: 0.28,
    restDelta: 0.0005,
  });

  const introOpacity = useTransform(smoothProgress, [0, 0.11, 0.2], [1, 1, 0]);
  const secondOpacity = useTransform(smoothProgress, [0.18, 0.26, 0.37, 0.45], [0, 1, 1, 0]);
  const thirdOpacity = useTransform(smoothProgress, [0.42, 0.5, 0.64, 0.72], [0, 1, 1, 0]);
  const finalOpacity = useTransform(smoothProgress, [0.69, 0.79, 1], [0, 1, 1]);
  const introY = useTransform(smoothProgress, [0, 0.2], [0, -32]);
  const secondY = useTransform(smoothProgress, [0.18, 0.45], [28, -24]);
  const thirdY = useTransform(smoothProgress, [0.42, 0.72], [28, -24]);
  const finalY = useTransform(smoothProgress, [0.69, 1], [34, 0]);
  const canvasScale = useTransform(smoothProgress, [0, 1], [1.015, 1.055]);
  const railScale = useTransform(smoothProgress, [0, 1], [0, 1]);
  const daylightOpacity = useTransform(smoothProgress, [0, 0.55, 1], [0.05, 0.16, 0.3]);
  const frameCounter = useTransform(smoothProgress, (latest) =>
    String(Math.round(latest * (TOTAL_FRAMES - 1)) + 1).padStart(4, "0"),
  );

  const animateFrame = useCallback(() => {
    if (animationRef.current !== null) {
      return;
    }

    const tick = () => {
      const context = contextRef.current;
      const canvas = canvasRef.current;
      const target = targetFrameRef.current;
      const current = displayFrameRef.current;
      const distance = target - current;
      const next = Math.abs(distance) < 0.06 ? target : current + distance * 0.24;
      displayFrameRef.current = next;

      const frameIndex = clamp(Math.round(next), 0, TOTAL_FRAMES - 1);
      const image = findBestAvailableFrame(imagesRef.current, frameIndex);
      if (context && canvas && image && frameIndex !== renderedFrameRef.current) {
        const isPortrait = canvas.clientWidth / canvas.clientHeight < 0.72;
        drawCoverImage(
          context,
          image,
          canvas.clientWidth,
          canvas.clientHeight,
          isPortrait ? 0.58 : 0.5,
        );
        renderedFrameRef.current = frameIndex;
      }

      if (Math.abs(target - next) > 0.06) {
        animationRef.current = window.requestAnimationFrame(tick);
      } else {
        animationRef.current = null;
      }
    };

    animationRef.current = window.requestAnimationFrame(tick);
  }, []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const viewport = canvas.parentElement;
    const width = Math.max(viewport?.clientWidth ?? window.innerWidth, 1);
    const height = Math.max(viewport?.clientHeight ?? window.innerHeight, 1);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    const context = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (!context) {
      return;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    contextRef.current = context;
    renderedFrameRef.current = -1;
    animateFrame();
  }, [animateFrame]);

  useEffect(() => {
    let cancelled = false;

    const preload = async () => {
      try {
        const firstFrame = await loadFirstAvailable(frameCandidates(0));
        if (cancelled) {
          return;
        }
        imagesRef.current[0] = firstFrame;
        setLoadedFrames(1);
        setIsLoaded(true);
        setHasError(false);

        const isMobile = window.matchMedia("(max-width: 640px)").matches;
        const frameStep = isMobile ? 2 : 1;
        const pendingFrames = Array.from(
          { length: TOTAL_FRAMES - 1 },
          (_, index) => index + 1,
        ).filter((index) => index % frameStep === 0 || index === TOTAL_FRAMES - 1);
        let cursor = 0;
        const worker = async () => {
          while (!cancelled) {
            const frameIndex = pendingFrames[cursor];
            cursor += 1;
            if (frameIndex === undefined) {
              return;
            }
            try {
              const frame = await loadFirstAvailable(frameCandidates(frameIndex));
              if (cancelled) {
                return;
              }
              imagesRef.current[frameIndex] = frame;
              const completed = imagesRef.current.filter(Boolean).length;
              if (completed % 8 === 0 || completed === TOTAL_FRAMES) {
                setLoadedFrames(completed);
              }
              if (Math.abs(targetFrameRef.current - frameIndex) < 3) {
                renderedFrameRef.current = -1;
                animateFrame();
              }
            } catch {
              continue;
            }
          }
        };

        const concurrency = isMobile ? 4 : PRELOAD_CONCURRENCY;
        await Promise.all(Array.from({ length: concurrency }, () => worker()));
      } catch {
        if (!cancelled) {
          setHasError(true);
        }
      }
    };

    preload();
    return () => {
      cancelled = true;
    };
  }, [animateFrame]);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [isLoaded, resizeCanvas]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    targetFrameRef.current = clamp(latest * (TOTAL_FRAMES - 1), 0, TOTAL_FRAMES - 1);
    animateFrame();
    if (latest > 0.006) {
      setHasStartedScroll(true);
    }
  });

  useEffect(() => {
    return () => {
      if (animationRef.current !== null) {
        window.cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const loadingPercent = Math.round((loadedFrames / TOTAL_FRAMES) * 100);

  return (
    <section
      ref={heroRef}
      className="cinematic-hero relative w-full"
      aria-label="Cinematic intro sequence"
    >
      <div className="hero-viewport sticky top-0 w-full overflow-hidden bg-[#050505]">
        <motion.canvas
          ref={canvasRef}
          style={{ scale: canvasScale }}
          className="absolute inset-0 h-full w-full will-change-transform"
          aria-hidden="true"
        />
        <a href="#work" className="absolute left-5 top-24 z-50 rounded-full border border-white/40 bg-black/80 px-5 py-3 text-sm text-white sm:left-8">
          {language === "es" ? "Ver proyectos" : "View projects"} ↗
        </a>

        {!isLoaded && !hasError && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-[#080907]">
            <div className="w-56">
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
                <span>{t.loading}</span>
                <span>{loadingPercent}%</span>
              </div>
              <div className="mt-4 h-px overflow-hidden bg-white/15">
                <motion.div
                  className="h-full origin-left bg-cyan-100/75"
                  animate={{ scaleX: Math.max(loadingPercent / 100, 0.04) }}
                />
              </div>
            </div>
          </div>
        )}

        {hasError && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-[#080907] px-6 text-center text-sm text-white/70">
            {t.loadError}
          </div>
        )}

        <motion.div
          style={{ opacity: daylightOpacity }}
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_70%_35%,rgba(0,0,0,0)_0%,rgba(0,0,0,0.08)_35%,rgba(0,0,0,0.76)_100%)]"
        />
        <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(90deg,rgba(0,0,0,0.62)_0%,rgba(0,0,0,0.08)_45%,rgba(0,0,0,0.22)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-t from-black/75 to-transparent" />
        <div className="film-grain pointer-events-none absolute inset-0 z-10" />
        <div className="hero-raster pointer-events-none absolute inset-0 z-10" />
        <div className="hero-frame-guides pointer-events-none absolute inset-4 z-20 sm:inset-7" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3 text-white/80">
            <span className="grid h-8 w-12 place-items-center text-white/90" aria-hidden="true">
              <BrandMark className="h-full w-full" />
            </span>
            <span className="hidden h-6 w-px bg-cyan-300/45 sm:block" aria-hidden="true" />
            <div className="hidden sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">Nahuel Rotela</p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-white/42">Systems · Product · Code</p>
            </div>
          </div>

          <div className="hero-control flex items-center gap-1 rounded-full p-1">
            {(["es", "en"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onLanguageChange(option)}
                className={`rounded-full px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] transition ${
                  language === option ? "bg-white text-black" : "text-white/60 hover:text-white"
                }`}
                aria-pressed={language === option}
              >
                {option}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-white/15" />
            <button
              type="button"
              onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
              className="grid h-7 w-7 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label={t.themeLabel}
            >
              {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
            </button>
          </div>
        </header>

        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="hero-copy pointer-events-none absolute bottom-[16%] left-5 z-20 max-w-xl sm:left-8 md:bottom-[18%] md:left-[7vw]"
        >
          <p className="hero-kicker">{t.introKicker}</p>
          <h2>{t.introTitle}</h2>
          <p>{t.introText}</p>
        </motion.div>

        <motion.div
          style={{ opacity: secondOpacity, y: secondY }}
          className="hero-copy hero-copy-side pointer-events-none absolute left-5 top-[22%] z-20 max-w-lg sm:left-8 md:left-[8vw]"
        >
          <p className="hero-kicker">{t.secondKicker}</p>
          <h2>{t.secondTitle}</h2>
          <p>{t.secondText}</p>
        </motion.div>

        <motion.div
          style={{ opacity: thirdOpacity, y: thirdY }}
          className="hero-copy hero-copy-side pointer-events-none absolute bottom-[17%] right-5 z-20 max-w-lg text-right sm:right-8 md:right-[7vw]"
        >
          <p className="hero-kicker">{t.thirdKicker}</p>
          <h2>{t.thirdTitle}</h2>
          <p className="ml-auto">{t.thirdText}</p>
        </motion.div>

        <motion.div
          style={{ opacity: finalOpacity, y: finalY }}
          className="hero-copy pointer-events-none absolute inset-x-5 bottom-[15%] z-20 mx-auto max-w-2xl text-center"
        >
          <p className="hero-kicker">{t.ctaKicker}</p>
          <h2>{t.ctaTitle}</h2>
          <p className="mx-auto">{t.ctaText}</p>
        </motion.div>

        <div className="hero-act-rail pointer-events-none absolute right-8 top-1/2 z-20 hidden -translate-y-1/2 lg:grid">
          {[
            ["01", "07:14", introOpacity],
            ["02", "11:38", secondOpacity],
            ["03", "18:42", thirdOpacity],
            ["04", "00:17", finalOpacity],
          ].map(([number, time, opacity]) => (
            <motion.div key={String(number)} style={{ opacity }} className="hero-act">
              <span>{String(number)}</span>
              <small>{String(time)}</small>
            </motion.div>
          ))}
        </div>

        {!hasStartedScroll && isLoaded && !hasError && (
          <div className="scroll-cue pointer-events-none absolute bottom-6 left-5 z-30 flex items-center gap-3 sm:left-8">
            <span className="scroll-cue-line" />
            <span>{t.scrollHint}</span>
          </div>
        )}

        <div className="hero-telemetry pointer-events-none absolute bottom-6 right-5 z-30 hidden sm:grid sm:right-8">
          <div className="hero-telemetry-head">
            <span className="live-dot" />
            <span>{t.status}</span>
          </div>
          <div className="hero-telemetry-grid">
            <span>{t.capture}</span>
            <strong><motion.span>{frameCounter}</motion.span> / 0121</strong>
            <span>{t.signal}</span>
            <strong>NR / TRACE</strong>
          </div>
          <div className="hero-telemetry-progress">
            <motion.span style={{ scaleX: railScale }} />
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-6 right-5 z-30 font-mono text-[7px] tracking-[0.15em] text-white/42 sm:hidden">
          FR <motion.span>{frameCounter}</motion.span>
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight } from 'lucide-react';
import {
  NARRATIVE_SCENES,
  TOTAL_FRAMES,
  getFrameSrc,
} from '../data/hardwareData';
import {
  frameSequenceCache,
  type FrameCacheProgress,
} from '../utils/frameLoader';

gsap.registerPlugin(ScrollTrigger);

export interface CinematicStageHandle {
  jumpToScene: (sceneIndex: number) => void;
}

interface CinematicScrollStageProps {
  onRegisterHandle: (handle: CinematicStageHandle) => void;
  onExploreEditions: () => void;
}

export const CinematicScrollStage: React.FC<CinematicScrollStageProps> = ({
  onRegisterHandle,
  onExploreEditions,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneOverlayRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const lastDrawnFrameRef = useRef<number>(0);
  const currentFrameRef = useRef<number>(1);
  const frameProxyRef = useRef<{ frame: number }>({ frame: 1 });

  const [cacheProgress, setCacheProgress] = useState<FrameCacheProgress>(() =>
    frameSequenceCache.getProgress()
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [reducedSceneIndex, setReducedSceneIndex] = useState<number>(0);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Draw a specific frame onto the high-DPI canvas preserving aspect ratio
  const drawFrameToCanvas = useCallback((frameNumber: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.fillStyle = '#070908';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const img = frameSequenceCache.getImage(frameNumber);
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = canvas.width / canvas.height;

    let drawW: number;
    let drawH: number;
    let offsetX: number;
    let offsetY: number;

    // Preserve aspect ratio and scale gracefully across desktop and mobile
    if (canvasAspect > imgAspect) {
      // Wide viewport: fit height cleanly with generous breathing room
      drawH = canvas.height;
      drawW = drawH * imgAspect;
      offsetX = (canvas.width - drawW) / 2;
      offsetY = 0;
    } else {
      // Tall / mobile viewport: fit width slightly oversized so phone stays prominent without clipping
      drawW = canvas.width * 1.18;
      drawH = drawW / imgAspect;
      offsetX = (canvas.width - drawW) / 2;
      offsetY = (canvas.height - drawH) * 0.44;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }, []);

  // Start preloading all 188 frames and subscribe to progress
  useEffect(() => {
    const unsubscribe = frameSequenceCache.subscribe((progress) => {
      setCacheProgress(progress);
      if (progress.priorityReady) {
        drawFrameToCanvas(currentFrameRef.current);
      }
    });

    frameSequenceCache.preloadAll();
    return unsubscribe;
  }, [drawFrameToCanvas]);

  // Handle canvas resize cleanly
  useEffect(() => {
    const onResize = () => {
      drawFrameToCanvas(currentFrameRef.current);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [drawFrameToCanvas]);

  // Precompute normalized timeline offsets based on weighted narrative importance
  const totalWeight = NARRATIVE_SCENES.reduce((acc, s) => acc + s.scrollWeight, 0);
  const sceneTimings = React.useMemo(() => {
    let cursor = 0;
    return NARRATIVE_SCENES.map((scene) => {
      const startRatio = cursor / totalWeight;
      cursor += scene.scrollWeight;
      const endRatio = cursor / totalWeight;
      return { scene, startRatio, endRatio };
    });
  }, [totalWeight]);

  // Jump helper exposed to header and bottom progress rail
  const jumpToScene = useCallback(
    (sceneIndex: number) => {
      const clamped = Math.max(0, Math.min(NARRATIVE_SCENES.length - 1, sceneIndex));
      if (reducedMotion) {
        setReducedSceneIndex(clamped);
        const target = Math.round(
          (NARRATIVE_SCENES[clamped].frameStart + NARRATIVE_SCENES[clamped].frameEnd) / 2
        );
        const frame = clamped === 0 ? 1 : clamped === 5 ? TOTAL_FRAMES : target;
        currentFrameRef.current = frame;
        drawFrameToCanvas(frame);
        containerRef.current?.scrollIntoView({ behavior: 'auto' });
        return;
      }

      const st = scrollTriggerRef.current;
      if (!st) {
        containerRef.current?.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const timing = sceneTimings[clamped];
      // Land near the focal middle of the target scene (or start for Scene 01, end for Scene 06)
      const ratio =
        clamped === 0
          ? 0.01
          : clamped === NARRATIVE_SCENES.length - 1
          ? 0.96
          : timing.startRatio + (timing.endRatio - timing.startRatio) * 0.48;

      const targetScroll = st.start + (st.end - st.start) * ratio;
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    },
    [reducedMotion, sceneTimings, drawFrameToCanvas]
  );

  useEffect(() => {
    onRegisterHandle({ jumpToScene });
  }, [onRegisterHandle, jumpToScene]);

  // Reduced-motion direct frame update
  useEffect(() => {
    if (!reducedMotion) return;
    const scene = NARRATIVE_SCENES[reducedSceneIndex];
    const targetFrame =
      reducedSceneIndex === 0
        ? 1
        : reducedSceneIndex === NARRATIVE_SCENES.length - 1
        ? TOTAL_FRAMES
        : Math.round((scene.frameStart + scene.frameEnd) / 2);
    currentFrameRef.current = targetFrame;
    drawFrameToCanvas(targetFrame);
  }, [reducedMotion, reducedSceneIndex, drawFrameToCanvas]);

  // Main GSAP + ScrollTrigger pinned timeline (zero React re-renders on scroll)
  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.isMobile);
          const scrollDistance = isMobile ? '+=340%' : '+=540%';

          // Initialize overlays: Scene 0 visible, Scenes 1..5 hidden
          sceneOverlayRefs.current.forEach((el, idx) => {
            if (!el) return;
            gsap.set(el, {
              autoAlpha: idx === 0 ? 1 : 0,
              y: idx === 0 ? 0 : 18,
            });
          });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: container,
              start: 'top top',
              end: scrollDistance,
              scrub: 0.55,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          scrollTriggerRef.current = tl.scrollTrigger ?? null;

          // Build weighted frame + typography timeline across all 6 scenes
          let cursor = 0;
          NARRATIVE_SCENES.forEach((scene, idx) => {
            const dur = scene.scrollWeight;
            const startFrame = idx === 0 ? 1 : NARRATIVE_SCENES[idx - 1].frameEnd;
            const endFrame = scene.frameEnd;

            // 1. Frame tween for this scene's weight
            tl.fromTo(
              frameProxyRef.current,
              { frame: startFrame },
              {
                frame: endFrame,
                duration: dur,
                ease: 'none',
                onUpdate: () => {
                  const rounded = Math.max(
                    1,
                    Math.min(TOTAL_FRAMES, Math.round(frameProxyRef.current.frame))
                  );
                  if (rounded !== lastDrawnFrameRef.current) {
                    lastDrawnFrameRef.current = rounded;
                    currentFrameRef.current = rounded;
                    drawFrameToCanvas(rounded);
                  }
                },
              },
              cursor
            );

            // 2. Synchronized scene typography fade in/out
            const el = sceneOverlayRefs.current[idx];
            if (el) {
              if (idx === 0) {
                // Fade out Scene 01 near the end of its segment
                tl.to(
                  el,
                  {
                    autoAlpha: 0,
                    y: -16,
                    duration: dur * 0.28,
                    ease: 'power2.in',
                  },
                  cursor + dur * 0.72
                );
              } else if (idx === NARRATIVE_SCENES.length - 1) {
                // Scene 06 fades in and remains visible at the end
                tl.to(
                  el,
                  {
                    autoAlpha: 1,
                    y: 0,
                    duration: dur * 0.35,
                    ease: 'power2.out',
                  },
                  cursor + dur * 0.1
                );
              } else {
                // Intermediate scenes fade in, hold prominently, and fade out
                tl.to(
                  el,
                  {
                    autoAlpha: 1,
                    y: 0,
                    duration: dur * 0.22,
                    ease: 'power2.out',
                  },
                  cursor + dur * 0.08
                );
                tl.to(
                  el,
                  {
                    autoAlpha: 0,
                    y: -14,
                    duration: dur * 0.2,
                    ease: 'power2.in',
                  },
                  cursor + dur * 0.8
                );
              }
            }

            cursor += dur;
          });
        }
      );
    }, container);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion, drawFrameToCanvas, sceneTimings]);

  const loadPercent = Math.round(
    ((cacheProgress.loaded + cacheProgress.failed) / cacheProgress.total) * 100
  );

  return (
    <section
      id="opening"
      ref={containerRef}
      aria-label="NEXUS ONE Interactive Hardware Film"
      className="relative h-screen w-full overflow-hidden bg-[#070908]"
    >
      {/* Pinned High-DPI Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full block"
      />

      {/* Immediate zero-latency fallback frame until canvas draws */}
      {!cacheProgress.priorityReady && (
        <img
          src={getFrameSrc(1)}
          alt="NEXUS ONE in deep graphite"
          className="absolute inset-0 h-full w-full object-contain pointer-events-none"
        />
      )}

      {/* Subtle directional scrims for text legibility across graphite, exploded silver internals, and white finishes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070908]/90 via-[#070908]/20 to-[#070908]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070908]/80 via-[#070908]/20 to-transparent md:w-3/5"
      />

      {/* Synchronized Scene Typography Layers */}
      <div className="relative z-10 mx-auto h-full max-w-6xl px-6 pt-24 pb-10 pointer-events-none">
        {NARRATIVE_SCENES.map((scene, idx) => {
          const isReducedActive = reducedMotion && idx === reducedSceneIndex;
          const alignmentClasses =
            scene.alignment === 'left'
              ? 'items-start justify-center md:justify-center'
              : 'items-start justify-end pb-6 md:pb-10';

          return (
            <div
              key={scene.id}
              ref={(el) => {
                sceneOverlayRefs.current[idx] = el;
              }}
              style={
                reducedMotion
                  ? {
                      opacity: isReducedActive ? 1 : 0,
                      visibility: isReducedActive ? 'visible' : 'hidden',
                    }
                  : undefined
              }
              className={`absolute inset-x-6 top-24 bottom-10 flex flex-col ${alignmentClasses}`}
            >
              <div className="max-w-lg pointer-events-auto">
                <p className="text-xs font-mono tracking-wider text-zinc-400">
                  {scene.index}. {scene.label}
                </p>

                {idx === 0 ? (
                  <h1
                    className="mt-3 font-display font-semibold tracking-tight text-[#F2F2EE] leading-[1.05]"
                    style={{
                      fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                      textWrap: 'balance',
                    }}
                  >
                    {scene.headline}
                  </h1>
                ) : (
                  <h2
                    className="mt-3 font-display font-semibold tracking-tight text-[#F2F2EE] leading-[1.08]"
                    style={{
                      fontSize: 'clamp(2rem, 4.2vw, 3.5rem)',
                      textWrap: 'balance',
                    }}
                  >
                    {scene.headline}
                  </h2>
                )}

                {scene.supporting && (
                  <p className="mt-4 max-w-md text-sm md:text-base leading-relaxed text-zinc-300">
                    {scene.supporting}
                  </p>
                )}

                {idx === 0 && (
                  <div className="mt-8 flex items-center gap-3 text-xs font-medium text-zinc-400">
                    <span>Scroll to disintegrate</span>
                    <ArrowDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  </div>
                )}

                {idx === NARRATIVE_SCENES.length - 1 && (
                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={onExploreEditions}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#070908] bg-[#F2F2EE] rounded-md hover:bg-zinc-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      <span>Explore Editions</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reduced-motion accessible step navigation (only rendered when prefers-reduced-motion is enabled) */}
      {reducedMotion && (
        <div className="absolute bottom-6 left-6 right-6 z-20 flex justify-center">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={reducedSceneIndex === 0}
              onClick={() => jumpToScene(reducedSceneIndex - 1)}
              className="px-3.5 py-2 text-xs font-medium text-[#F2F2EE] border border-white/15 rounded-md bg-[#070908]/85 disabled:opacity-40 hover:bg-white/10 transition-colors"
            >
              Previous Scene
            </button>
            <button
              type="button"
              disabled={reducedSceneIndex === NARRATIVE_SCENES.length - 1}
              onClick={() => jumpToScene(reducedSceneIndex + 1)}
              className="px-3.5 py-2 text-xs font-medium text-[#F2F2EE] border border-white/15 rounded-md bg-[#070908]/85 disabled:opacity-40 hover:bg-white/10 transition-colors"
            >
              Next Scene
            </button>
          </div>
        </div>
      )}

      {/* Initial Priority Asset Preload Curtain (clears automatically once keyframes decode) */}
      {!cacheProgress.priorityReady && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#070908] px-6"
        >
          <p className="font-display text-sm font-semibold tracking-[0.2em] text-[#F2F2EE]">
            NEXUS ONE
          </p>
          <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#F2F2EE] transition-all duration-150"
              style={{ width: `${Math.max(8, loadPercent)}%` }}
            />
          </div>
          <p className="mt-3 font-mono text-xs text-zinc-400 tabular-nums">
            Preparing sequence · {loadPercent}%
          </p>
        </div>
      )}
    </section>
  );
};

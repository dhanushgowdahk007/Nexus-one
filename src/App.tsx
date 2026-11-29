import { useRef, useCallback } from 'react';
import { Header } from './components/Header';
import {
  CinematicScrollStage,
  type CinematicStageHandle,
} from './components/CinematicScrollStage';
import { SpecificationsSection } from './components/SpecificationsSection';
import { ProductShowcase } from './components/ProductShowcase';

export function App() {
  const stageHandleRef = useRef<CinematicStageHandle | null>(null);

  const registerHandle = useCallback((handle: CinematicStageHandle) => {
    stageHandleRef.current = handle;
  }, []);

  const navigateToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const jumpToScene = useCallback((sceneIndex: number) => {
    stageHandleRef.current?.jumpToScene(sceneIndex);
  }, []);

  return (
    <div className="min-h-screen bg-[#070908] text-[#F2F2EE]">
      <Header
        onNavigateSection={navigateToSection}
        onJumpToScene={jumpToScene}
      />

      <main>
        <CinematicScrollStage
          onRegisterHandle={registerHandle}
          onExploreEditions={() => navigateToSection('showcase-editions')}
        />

        <SpecificationsSection
          onJumpToEngineering={() => jumpToScene(2)}
        />

        <ProductShowcase />
      </main>

      <footer className="border-t border-white/[0.08] bg-[#070908]">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-6 px-6 py-10 text-xs text-zinc-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold tracking-[0.14em] text-zinc-200">
              NEXUS ONE
            </span>
            <span aria-hidden="true">·</span>
            <span>Beyond the Surface</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => jumpToScene(0)}
              className="hover:text-zinc-200 transition-colors"
            >
              Introduction
            </button>
            <button
              type="button"
              onClick={() => jumpToScene(2)}
              className="hover:text-zinc-200 transition-colors"
            >
              Engineering
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('specifications')}
              className="hover:text-zinc-200 transition-colors"
            >
              Specifications
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('showcase-editions')}
              className="hover:text-zinc-200 transition-colors"
            >
              Editions
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

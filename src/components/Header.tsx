import React from 'react';

interface HeaderProps {
  onNavigateSection: (sectionId: string) => void;
  onJumpToScene: (sceneIndex: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNavigateSection,
  onJumpToScene,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] bg-[#070908]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#opening"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('opening');
          }}
          className="font-display text-base font-semibold tracking-[0.14em] text-[#F2F2EE] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm"
        >
          NEXUS ONE
        </a>

        {/* Zone 2: Restrained 4-link single-line product menu */}
        <nav
          aria-label="Product sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          <button
            type="button"
            onClick={() => onJumpToScene(0)}
            className="hover:text-[#F2F2EE] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm"
          >
            Introduction
          </button>
          <button
            type="button"
            onClick={() => onJumpToScene(2)}
            className="hover:text-[#F2F2EE] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm"
          >
            Engineering
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('specifications')}
            className="hover:text-[#F2F2EE] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm"
          >
            Specifications
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('showcase-editions')}
            className="hover:text-[#F2F2EE] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm"
          >
            Editions
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigateSection('showcase-editions')}
            className="px-4 py-2 text-xs font-medium tracking-wide text-[#070908] bg-[#F2F2EE] rounded-md hover:bg-zinc-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070908]"
          >
            Explore
          </button>
        </div>
      </div>
    </header>
  );
};

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  ARCHITECTURE_PILLARS,
  SPECIFICATION_PRINCIPLES,
  getFrameSrc,
} from '../data/hardwareData';

interface SpecificationsSectionProps {
  onJumpToEngineering: () => void;
}

export const SpecificationsSection: React.FC<SpecificationsSectionProps> = ({
  onJumpToEngineering,
}) => {
  return (
    <>
      {/* Editorial Architecture Section */}
      <section
        id="specifications"
        className="mx-auto max-w-6xl px-6 py-24 md:py-32 border-t border-white/[0.08]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-mono tracking-wider text-zinc-400">
              Engineering Philosophy
            </p>
            <h2
              className="mt-3 font-display text-3xl md:text-5xl font-semibold tracking-tight text-[#F2F2EE] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Technology as an expression of design.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm md:text-base leading-relaxed text-zinc-400">
              Nothing inside NEXUS ONE exists without structural intent. Every internal plane aligns with the outer silhouette so form and engineering reinforce one another.
            </p>
          </div>
        </div>

        {/* Asymmetric Bento Pillars */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
          {ARCHITECTURE_PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className={`flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-6 md:p-8 ${
                pillar.span === 'wide' ? 'md:col-span-2' : 'md:col-span-1'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-4 text-xs text-zinc-500">
                  <span className="font-mono tabular-nums">{pillar.index}.</span>
                  <span>{pillar.discipline}</span>
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-[#F2F2EE]">
                  {pillar.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-zinc-400 max-w-prose">
                  {pillar.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Visual Engineering Anchor + Design Overview Table */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#070908] overflow-hidden">
            <div className="relative flex-1 min-h-[260px] flex items-center justify-center p-4">
              <img
                src={getFrameSrc(66)}
                alt="NEXUS ONE exploded internal engineering layers"
                className="w-full h-full max-h-[320px] object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] px-6 py-4">
              <span className="text-xs text-zinc-400">
                Internal Assembly · Exploded Axis
              </span>
              <button
                type="button"
                onClick={onJumpToEngineering}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F2F2EE] hover:text-zinc-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm"
              >
                <span>Revisit Sequence</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-mono tracking-wider text-zinc-400">
              Design Overview
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F2F2EE]">
              Component Architecture
            </h3>

            <dl className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {SPECIFICATION_PRINCIPLES.map((item) => (
                <div
                  key={item.element}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 py-4"
                >
                  <dt className="sm:col-span-3 text-xs font-mono text-zinc-500">
                    {item.category}
                  </dt>
                  <dd className="sm:col-span-3 text-sm font-medium text-[#F2F2EE]">
                    {item.element}
                  </dd>
                  <dd className="sm:col-span-6 text-sm text-zinc-400">
                    {item.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
};

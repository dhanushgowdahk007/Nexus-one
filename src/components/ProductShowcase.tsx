import React, { useState } from 'react';
import { Check } from 'lucide-react';
import {
  FINISH_SHOWCASES,
  getFrameSrc,
  type FinishShowcase,
} from '../data/hardwareData';

export const ProductShowcase: React.FC = () => {
  const [selectedFinish, setSelectedFinish] = useState<FinishShowcase>(
    FINISH_SHOWCASES[1]
  );
  const [email, setEmail] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!valid) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setSubmittedEmail(trimmed);
  };

  return (
    <section
      id="showcase-editions"
      className="mx-auto max-w-6xl px-6 py-24 md:py-32 border-t border-white/[0.08]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        {/* Product Finish Frame Preview */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#070908] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
            <span className="font-display text-sm font-medium tracking-[0.1em] text-[#F2F2EE]">
              NEXUS ONE
            </span>
            <span className="text-xs font-mono text-zinc-400">
              {selectedFinish.name}
            </span>
          </div>

          <div className="relative flex-1 min-h-[320px] md:min-h-[420px] flex items-center justify-center p-6 bg-[#070908]">
            <img
              src={getFrameSrc(selectedFinish.frameNumber)}
              alt={`NEXUS ONE finished in ${selectedFinish.name}`}
              className="max-h-[400px] w-auto object-contain transition-opacity duration-200"
            />
          </div>

          <div className="px-6 py-4 border-t border-white/[0.06] text-xs text-zinc-400">
            {selectedFinish.caption}
          </div>
        </div>

        {/* Right Editorial Summary & Edition Selector */}
        <div className="lg:col-span-5 flex flex-col justify-between py-2">
          <div>
            <p className="text-xs font-mono tracking-wider text-zinc-400">
              Two Finishes
            </p>
            <h2
              className="mt-3 font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#F2F2EE] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Meet NEXUS ONE.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              A new perspective on what&apos;s possible. Select a surface finish to examine the assembled form in detail.
            </p>

            {/* Finish Switcher */}
            <fieldset className="mt-8">
              <legend className="text-xs font-medium text-zinc-400">
                Select Edition
              </legend>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {FINISH_SHOWCASES.map((finish) => {
                  const active = finish.id === selectedFinish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => setSelectedFinish(finish)}
                      className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                        active
                          ? 'border-white/40 bg-white/[0.08] text-[#F2F2EE]'
                          : 'border-white/[0.08] bg-[#0B0D0C] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-4 w-4 rounded-full border shrink-0 ${finish.swatchClass}`}
                      />
                      <span className="text-sm font-medium whitespace-nowrap">
                        {finish.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Minimal Launch Availability Form */}
          <div className="mt-10 border-t border-white/[0.08] pt-8">
            <p className="text-sm font-medium text-[#F2F2EE]">
              Stay informed on availability
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Receive technical disclosures and release announcements directly from NEXUS ONE.
            </p>

            {submittedEmail ? (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-lg border border-white/15 bg-white/[0.04] p-4"
              >
                <Check className="h-4 w-4 text-[#F2F2EE] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-zinc-300">
                  Confirmed for <span className="text-[#F2F2EE] font-medium">{submittedEmail}</span>{' '}
                  ({selectedFinish.name}).{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedEmail(null);
                      setEmail('');
                    }}
                    className="ml-1 underline underline-offset-4 text-zinc-400 hover:text-[#F2F2EE]"
                  >
                    Update
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="notify-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="notify-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="flex-1 min-w-0 rounded-md border border-white/[0.12] bg-[#0B0D0C] px-3.5 py-2.5 text-sm text-[#F2F2EE] placeholder:text-zinc-600 focus:border-white/40 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium text-[#070908] bg-[#F2F2EE] rounded-md hover:bg-zinc-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    Notify Me
                  </button>
                </div>
                {errorMessage && (
                  <p role="alert" className="mt-2 text-xs text-rose-400">
                    {errorMessage}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, ArrowRight, ScanLine, TrendingUp, Leaf } from "lucide-react";
import { useTranslation } from "react-i18next";
import heroLeaf from "../assets/hero-leaf.jpg";

function AnimatedStat({ value, suffix = "", label }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1200;
          const start = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.floor(eased * value));
            if (progress < 1) requestAnimationFrame(tick);
            else setDisplay(value);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={ref}>
      <span className="font-bold text-neutral-900 dark:text-white text-lg block md:inline">
        {display}
        {suffix}
      </span>{" "}
      <span className="text-neutral-500 dark:text-gray-400">{label}</span>
    </div>
  );
}

export function Hero({ onAnalyzeClick }) {
  const { t } = useTranslation();

  return (
    <section className="relative min-h-[85vh] lg:min-h-[92vh] flex items-center justify-center pt-16 pb-6 md:pt-20 md:pb-12 overflow-hidden transition-colors duration-500 bg-[#f1faf3] dark:bg-[#04110a]">

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-14px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }

        @keyframes scan-sweep {
          0%   { top: -8%; opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { top: 104%; opacity: 0; }
        }
        .animate-scan-sweep { animation: scan-sweep 3.4s ease-in-out infinite; }

        @keyframes chip-in {
          from { opacity: 0; transform: translateY(8px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-chip-in { animation: chip-in 0.6s cubic-bezier(0.16,1,0.3,1) both; }

        @media (prefers-reduced-motion: reduce) {
          .animate-float, .animate-scan-sweep, .animate-chip-in { animation: none !important; }
        }
      `}</style>

      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-400/10 via-transparent to-transparent dark:from-emerald-900/40 dark:via-transparent" />
        <div className="absolute top-[5%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[140px] bg-emerald-500/10 dark:bg-emerald-500/10" />
        <div className="absolute bottom-[5%] left-[-10%] w-[400px] h-[400px] rounded-full blur-[120px] bg-emerald-300/10 dark:bg-emerald-900/10" />
        <div className="absolute top-[35%] left-[45%] w-[280px] h-[280px] rounded-full blur-[120px] bg-lime-400/10 dark:bg-lime-500/10" />
        <Leaf
          className="absolute -bottom-10 right-[6%] w-72 h-72 text-emerald-900/[0.04] dark:text-emerald-300/[0.05] rotate-12"
          strokeWidth={0.6}
        />
      </div>

      {/* Main Grid Wrapper */}
      <div className="mx-auto grid max-w-7xl gap-8 lg:gap-12 px-6 md:px-10 items-center lg:grid-cols-12 relative z-10 w-full">

        {/* LEFT CONTENT */}
        <div className="lg:col-span-6 space-y-6 text-left rtl:text-right flex flex-col justify-center max-w-lg md:max-w-xl xl:max-w-2xl animate-fade-up">

          {/* Pill Badge */}
          <div className="self-start rtl:self-end inline-flex items-center gap-2 rounded-full border border-emerald-500/10 dark:border-emerald-500/25 bg-white/80 dark:bg-[#0b150f]/80 px-5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400/90 backdrop-blur transition-all shadow-sm">
            <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            {t('hero.badge')}
          </div>

          {/* Heading */}
          <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-[1.1] transition-colors">
            {t('hero.title_part1')}{" "}
            <br className="block md:hidden" />
            {t('hero.title_part2')}{" "}
            <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-lime-500 dark:from-emerald-400 dark:to-lime-300 font-extrabold">
              {t('hero.title_part3')}
            </span>
          </h1>

          {/* Description */}
          <p className="text-neutral-600 dark:text-gray-300 text-base md:text-lg leading-relaxed font-normal transition-colors">
            {t('hero.description')}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              onClick={onAnalyzeClick}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 px-7 py-3.5 text-sm font-semibold text-white dark:text-neutral-950 shadow-[0_4px_20px_rgba(52,211,153,0.25)] dark:shadow-[0_4px_20px_rgba(52,211,153,0.35)] transition-all transform hover:-translate-y-1 duration-200 cursor-pointer"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              <span className="relative">{t('hero.upload_btn')}</span>
              <ArrowRight className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180" />
            </button>

            <a
              href="#features"
              className="rounded-full border border-neutral-200 dark:border-emerald-500/20 bg-white dark:bg-[#0b150f]/60 hover:bg-neutral-50 dark:hover:bg-[#0e2216] px-7 py-3.5 text-sm font-semibold text-neutral-800 dark:text-white transition-all duration-200 backdrop-blur"
            >
              {t('hero.learn_more')}
            </a>
          </div>

          {/* Stats Row */}
          <div className="flex items-center gap-6 pt-5 border-t border-neutral-200 dark:border-emerald-500/10 max-w-md transition-colors">
            <AnimatedStat value={98} suffix="%" label={t('hero.accuracy')} />
            <div className="h-5 w-px bg-neutral-300 dark:bg-emerald-500/20" />
            <AnimatedStat value={20} suffix="+" label={t('hero.diseases')} />
            <div className="h-5 w-px bg-neutral-300 dark:bg-emerald-500/20" />
            <div>
              <span className="font-bold text-neutral-900 dark:text-white text-lg block md:inline">
                &lt;2s
              </span>{" "}
              <span className="text-neutral-500 dark:text-gray-400">{t('hero.response')}</span>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: IMAGE CARD */}
        <div className="lg:col-span-6 relative w-full flex justify-center lg:justify-end lg:-mt-16">

          <div className="relative w-full max-w-md lg:max-w-xl aspect-[5/4] rounded-[2.5rem] overflow-hidden border border-neutral-200 dark:border-emerald-500/15 shadow-[0_20px_60px_rgba(0,0,0,0.08)] dark:shadow-[0_0_60px_rgba(0,0,0,0.5)] group bg-white dark:bg-neutral-900 transition-all animate-float">
            <img
              src={heroLeaf}
              alt="Healthy green crop leaf"
              className="w-full h-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent shadow-[0_0_12px_2px_rgba(52,211,153,0.7)] animate-scan-sweep pointer-events-none" />

            {/* Bounding box badge */}
            <div className="absolute top-[22%] left-[18%] rtl:right-[18%] rtl:left-auto w-[38%] h-[30%] border-2 border-dashed border-lime-400/80 rounded-lg pointer-events-none">
              <span className="absolute -top-3 left-2 rtl:right-2 rtl:left-auto rounded-full bg-lime-500 text-emerald-950 text-[10px] font-bold px-2 py-0.5 shadow">
                {t('hero.early_blight')} · 92%
              </span>
            </div>

            {/* Floating Last Scan Badge */}
            <div className="absolute bottom-8 left-8 rtl:right-8 rtl:left-auto bg-white/90 dark:bg-[#0b150f]/80 backdrop-blur-md border border-neutral-200 dark:border-emerald-500/20 rounded-3xl px-6 py-4 shadow-xl z-20 transition-all">
              <div className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-gray-400 font-semibold mb-1">
                {t('hero.last_scan')}
              </div>
              <div className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                {t('hero.healthy')}
                <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                  • 99%
                </span>
              </div>
            </div>

            {/* Floating activity chip */}
            <div className="absolute top-6 right-6 rtl:left-6 rtl:right-auto flex items-center gap-1.5 bg-white/90 dark:bg-[#0b150f]/80 backdrop-blur-md border border-neutral-200 dark:border-emerald-500/20 rounded-full pl-2.5 pr-3.5 py-1.5 shadow-lg z-20 animate-chip-in">
              <ScanLine className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
                {t('hero.scans_today')}
              </span>
              <TrendingUp className="h-3 w-3 text-emerald-500" />
            </div>
          </div>

          <div className="absolute -inset-6 rounded-[3rem] bg-emerald-500/10 dark:bg-emerald-500/10 blur-3xl pointer-events-none z-0" />
        </div>

      </div>
    </section>
  );
}


export default Hero;
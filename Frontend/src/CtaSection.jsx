import React from "react";
import { ArrowRight, Leaf } from "lucide-react";
import { useTranslation } from "react-i18next";

export function CtaSection({ onAnalyzeClick }) {
  const { t } = useTranslation();

  return (
    <section className="relative py-20 md:py-28 bg-white dark:bg-[#050f0a] transition-colors duration-500">
      <div className="mx-auto max-w-5xl px-6 md:px-10">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-emerald-700 via-emerald-600 to-emerald-800 dark:from-emerald-800 dark:via-emerald-900 dark:to-[#04110a] px-8 py-16 md:px-16 md:py-20 text-center shadow-2xl shadow-emerald-900/20">

          <Leaf className="absolute -top-8 -left-8 w-40 h-40 text-white/5 rotate-12" strokeWidth={0.6} />
          <Leaf className="absolute -bottom-10 -right-6 w-56 h-56 text-white/5 -rotate-12" strokeWidth={0.6} />

          <div className="relative space-y-6 max-w-2xl mx-auto">
            <h2 className="font-serif text-3xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
              {t("cta_section.title", "Your next scan could save the season")}
            </h2>
            <p className="text-emerald-50/90 text-base md:text-lg leading-relaxed">
              {t("cta_section.subtitle", "Free for your first 20 scans. No credit card, no lab, no waiting on a callback.")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                onClick={onAnalyzeClick}
                className="group inline-flex items-center gap-2 rounded-full bg-white hover:bg-emerald-50 px-8 py-4 text-sm font-semibold text-emerald-700 shadow-lg transition-all transform hover:-translate-y-1 duration-200 cursor-pointer"
              >
                {t("cta_section.upload_btn", "Upload a leaf")}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <a
                href="#how-it-works"
                className="rounded-full border border-white/30 px-8 py-4 text-sm font-semibold text-white hover:bg-white/10 transition-all duration-200"
              >
                {t("cta_section.learn_btn", "See how it works")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CtaSection;
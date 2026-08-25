import React from "react";
import { useTranslation } from "react-i18next";

const partnerKeys = [
  "p1",
  "p2",
  "p3",
  "p4",
  "p5",
  "p6"
];

export function TrustBar() {
  const { t } = useTranslation();

  return (
    <section className="relative border-y border-neutral-200 dark:border-emerald-500/10 bg-white/60 dark:bg-[#04110a] py-8 transition-colors">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400 dark:text-gray-500 mb-6">
          {t("trust_bar.heading", "Trusted by growers and co-ops across three continents")}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {partnerKeys.map((key) => (
            <span
              key={key}
              className="text-sm md:text-base font-serif font-semibold text-neutral-400 dark:text-gray-600 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors duration-300 cursor-default"
            >
              {t(`trust_bar.partners.${key}`)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TrustBar;
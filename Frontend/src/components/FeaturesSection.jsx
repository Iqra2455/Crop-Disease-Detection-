import React from "react";
import { ScanLine, ShieldCheck, Clock, Smartphone, LineChart, Leaf } from "lucide-react";
import { useTranslation } from "react-i18next";

const featureItems = [
  { icon: ScanLine, key: "instant_scan" },
  { icon: ShieldCheck, key: "accuracy" },
  { icon: LineChart, key: "severity" },
  { icon: Clock, key: "treatment" },
  { icon: Smartphone, key: "offline" },
  { icon: Leaf, key: "all_crops" },
];

export function FeaturesSection() {
  const { t } = useTranslation();

  return (
    <section id="features" className="relative py-20 md:py-28 bg-[#f1faf3] dark:bg-[#04110a] transition-colors duration-500 overflow-hidden">
      <div className="absolute top-[10%] left-[-8%] w-[380px] h-[380px] rounded-full blur-[130px] bg-emerald-400/10 dark:bg-emerald-500/10 pointer-events-none" />

      <div className="rel`ative mx-auto max-w-7xl px-6 md:px-10">
        <div className="max-w-2xl mx-auto text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/10 dark:border-emerald-500/25 bg-white/80 dark:bg-[#0b150f]/80 px-4 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400/90 backdrop-blur shadow-sm">
            {t("features_section.badge", "Why growers switch")}
          </div>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight">
            {t("features_section.title", "Everything you need, nothing you don't")}
          </h2>
          <p className="text-neutral-600 dark:text-gray-300 text-base md:text-lg leading-relaxed">
            {t("features_section.subtitle", "One camera scan replaces a guessing game that used to take days and a trip to the extension office.")}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featureItems.map(({ icon: Icon, key }) => (
            <div
              key={key}
              className="group relative rounded-3xl border border-neutral-200 dark:border-emerald-500/15 bg-white/80 dark:bg-[#0b150f]/60 backdrop-blur-md p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-emerald-600/10 dark:bg-emerald-400/10 text-emerald-600 dark:text-emerald-400 mb-5 group-hover:bg-emerald-600 group-hover:text-white dark:group-hover:bg-emerald-400 dark:group-hover:text-neutral-950 transition-colors duration-300">
                <Icon className="w-5 h-5" strokeWidth={2} />
              </div>
              <h3 className="font-serif text-lg font-semibold text-neutral-900 dark:text-white mb-2">
                {t(`features_section.items.${key}.title`)}
              </h3>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                {t(`features_section.items.${key}.desc`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturesSection;
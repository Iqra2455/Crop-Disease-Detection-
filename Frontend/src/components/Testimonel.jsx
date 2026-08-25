import React from "react";
import { Quote } from "lucide-react";
import { useTranslation } from "react-i18next";

const testimonialKeys = [
  { key: "t1", color: "from-emerald-500 to-emerald-700" },
  { key: "t2", color: "from-lime-500 to-emerald-600" },
  { key: "t3", color: "from-emerald-600 to-teal-700" },
];

export function Testimonials() {
  const { t } = useTranslation();

  return (
    <section className="relative py-20 md:py-28 bg-[#f1faf3] dark:bg-[#04110a] transition-colors duration-500 overflow-hidden">
      <div className="absolute bottom-[-10%] right-[-5%] w-[420px] h-[420px] rounded-full blur-[140px] bg-lime-400/10 dark:bg-lime-500/10 pointer-events-none" />

      <div className="relative mx-auto max-w-6xl px-6 md:px-10">
        <div className="max-w-xl mx-auto text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {t("testimonials.title", "Farmers trust their eyes. Now their phones too.")}
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonialKeys.map(({ key, color }) => (
            <div
              key={key}
              className="relative flex flex-col rounded-3xl border border-neutral-200 dark:border-emerald-500/15 bg-white/80 dark:bg-[#0b150f]/60 backdrop-blur-md p-7 shadow-sm hover:shadow-xl transition-shadow duration-300"
            >
              <Quote className="w-7 h-7 text-emerald-500/30 dark:text-emerald-400/30 mb-4" strokeWidth={2.5} />
              <p className="text-sm leading-relaxed text-neutral-700 dark:text-gray-300 mb-6 flex-1">
                “{t(`testimonials.items.${key}.quote`)}”
              </p>
              <div className="flex items-center gap-3">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br ${color} text-white text-xs font-bold shrink-0`}>
                  {t(`testimonials.items.${key}.initials`)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {t(`testimonials.items.${key}.name`)}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-gray-500">
                    {t(`testimonials.items.${key}.role`)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
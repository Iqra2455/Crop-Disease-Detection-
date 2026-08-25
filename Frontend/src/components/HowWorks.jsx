import React from "react";
import { Camera, Cpu, ClipboardCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";

const stepsData = [
  {
    number: "01",
    icon: Camera,
    key: "step1",
  },
  {
    number: "02",
    icon: Cpu,
    key: "step2",
  },
  {
    number: "03",
    icon: ClipboardCheck,
    key: "step3",
  },
];

// Framer Motion Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.25, // Step 1, 2, 3 aik ke baad aik aayen ge
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export function HowWorks() {
  const { t } = useTranslation();

  return (
    <section id="how-it-works" className="relative py-20 md:py-28 bg-white dark:bg-[#050f0a] transition-colors duration-500 overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        
        {/* Header Section with Fade In */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-xl mx-auto text-center mb-16 space-y-4"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {t("how_it_works.title", "Three steps. Under two seconds.")}
          </h2>
          <p className="text-neutral-600 dark:text-gray-300 text-base md:text-lg leading-relaxed">
            {t("how_it_works.subtitle", "No account setup, no sample shipping, no waiting on a callback.")}
          </p>
        </motion.div>

        {/* Steps Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="relative grid gap-10 md:grid-cols-3"
        >
          {/* Animated Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-8 left-[16.5%] right-[16.5%] h-[2px] bg-gradient-to-r from-emerald-500/10 via-emerald-500/40 to-emerald-500/10 dark:via-emerald-400/30">
            <div className="w-full h-full bg-emerald-500/50 animate-pulse" />
          </div>

          {stepsData.map(({ number, icon: Icon, key }) => (
            <motion.div 
              key={number} 
              variants={cardVariants}
              whileHover={{ y: -6 }} // Hover uplift effect
              className="relative flex flex-col items-center text-center gap-4 group cursor-default"
            >
              {/* Animated Icon Box */}
              <div className="relative z-10 flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 dark:from-emerald-500 dark:to-emerald-700 text-white shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 group-hover:scale-110 transition-all duration-300">
                <Icon className="w-6 h-6 group-hover:rotate-6 transition-transform duration-300" strokeWidth={2} />
                
                {/* Step Badge */}
                <span className="absolute -top-2.5 -right-2.5 flex items-center justify-center w-7 h-7 rounded-full bg-lime-400 text-emerald-950 text-[11px] font-bold border-2 border-white dark:border-[#050f0a] shadow-sm">
                  {number}
                </span>
              </div>

              {/* Step Title */}
              <h3 className="font-serif text-xl font-semibold text-neutral-900 dark:text-white transition-colors duration-200">
                {t(`how_it_works.${key}_title`, key === "step1" ? "Snap a photo" : key === "step2" ? "AI analyzes it" : "Get your plan")}
              </h3>

              {/* Step Description */}
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400 max-w-xs transition-colors duration-200">
                {t(
                  `how_it_works.${key}_desc`, 
                  key === "step1" 
                    ? "Open the app in the field and photograph any leaf showing signs of stress."
                    : key === "step2"
                    ? "Our vision model cross-references the image against 50+ known disease patterns in real time."
                    : "Receive a severity score and a treatment timeline built for your crop's growth stage."
                )}
              </p>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}

export default HowWorks;
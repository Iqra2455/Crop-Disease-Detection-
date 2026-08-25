import React from 'react';
import { ArrowRight, Leaf, ShieldCheck, ScanLine, Activity, Database } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const CROPS_DATA = [
  {
    id: 'potato',
    nameKey: 'crops.potato',
    defaultName: 'Potato',
    code: 'SOL-TUB',
    icon: '🥔',
    coverImage: '/assets/crops/potato/cover.png',
    diseases: ['Early Blight', 'Late Blight', 'Healthy']
  },
  {
    id: 'tomato',
    nameKey: 'crops.tomato',
    defaultName: 'Tomato',
    code: 'SOL-LYC',
    icon: '🍅',
    coverImage: '/assets/crops/tomato/cover.png',
    diseases: ['Early Blight', 'Late Blight', 'Healthy']
  },
  {
    id: 'corn',
    nameKey: 'crops.corn',
    defaultName: 'Corn',
    code: 'ZEA-MAY',
    icon: '🌽',
    coverImage: '/assets/crops/corn/cover.png',
    diseases: ['Blight', 'Common Rust', 'Gray Leaf Spot', 'Healthy']
  },
  {
    id: 'cotton',
    nameKey: 'crops.cotton',
    defaultName: 'Cotton',
    code: 'GOS-HIR',
    icon: '🌿',
    coverImage: '/assets/crops/cotton/cover.png',
    diseases: ['Aphids', 'Army Worm', 'Bacterial Blight', 'Powdery Mildew', 'Target Spot', 'Healthy']
  },
  {
    id: 'wheat',
    nameKey: 'crops.wheat',
    defaultName: 'Wheat',
    code: 'TRI-AES',
    icon: '🌾',
    coverImage: '/assets/crops/wheat/crop.png',
    diseases: ['Black Rust', 'Brown Rust', 'Leaf Blight', 'Healthy']
  }
];

export function SupportedCrops({ onAnalyzeClick, targetRoute = '/upload', trainingSamplesLabel = '108k+' }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Real numbers derived from the crop data, not hardcoded
  const cropSpeciesCount = CROPS_DATA.length;
  const diseaseClassesCount = new Set(
    CROPS_DATA.flatMap((c) => c.diseases.filter((d) => d !== 'Healthy'))
  ).size;

  const handleImageError = (e) => {
    e.target.src = 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80';
  };

  const handleClick = (crop, e) => {
    if (e) e.stopPropagation();
    if (onAnalyzeClick) onAnalyzeClick(crop);
    if (targetRoute) navigate(targetRoute, { state: { selectedCrop: crop } });
  };

  const sliderItems = [...CROPS_DATA, ...CROPS_DATA];

  return (
    <section id = "supportedCrops" className="py-20 bg-emerald-50/40 dark:bg-[#050f0a] transition-colors duration-500 relative overflow-hidden">

      <style>{`
        @keyframes marqueeScroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes floatGlow {
          0%, 100% { transform: translateY(0px) scale(1); opacity: 0.25; }
          50% { transform: translateY(-10px) scale(1.08); opacity: 0.5; }
        }
        @keyframes scanSweep {
          0% { top: -20%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 105%; opacity: 0; }
        }
        @keyframes blinkDot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.25; }
        }
        .animate-marquee-smooth {
          display: flex;
          width: max-content;
          animation: marqueeScroll 42s linear infinite;
          will-change: transform;
        }
        .animate-marquee-smooth:hover {
          animation-play-state: paused;
        }
        .glow-effect {
          animation: floatGlow 7s ease-in-out infinite;
        }
        .scan-card:hover .scan-line {
          animation: scanSweep 1.6s ease-in-out infinite;
        }
        .scan-card:hover .scan-grid {
          opacity: 1;
        }
        .scan-card:hover .scan-corner {
          opacity: 1;
          transform: scale(1);
        }
        .live-dot {
          animation: blinkDot 1.8s ease-in-out infinite;
        }
      `}</style>

      {/* Ambient glows */}
      <div className="absolute top-10 left-1/4 w-72 h-72 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none glow-effect" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-teal-500/15 rounded-full blur-3xl pointer-events-none glow-effect" style={{ animationDelay: '3.2s' }} />

      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 mb-12 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono font-semibold tracking-widest uppercase border border-emerald-500/20 mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" />
          <span>{t('supported_crops.badge', 'AI Vision · Live Coverage')}</span>
        </div>

        <h2 className="text-3xl md:text-[2.75rem] font-black tracking-tight leading-tight">
          <span className="text-neutral-900 dark:text-white">{t('supported_crops.title_part1', 'Supported Crops & ')}</span>
          <span className="bg-gradient-to-r from-emerald-500 to-teal-300 dark:from-emerald-300 dark:to-teal-100 bg-clip-text text-transparent">
            {t('supported_crops.title_part2', 'Pathology Intelligence')}
          </span>
        </h2>

        <p className="text-neutral-600 dark:text-gray-400 text-sm md:text-base max-w-xl mx-auto mt-3">
          {t(
            'supported_crops.subtitle',
            'Continuous, sub-second AI detection across diverse agricultural leaf specimens — trained on hundreds of thousands of field-verified samples.'
          )}
        </p>

        {/* Live stats bar */}
        <div className="mt-8 flex flex-wrap justify-center gap-3 md:gap-4">
          {[
            { icon: Leaf, label: t('supported_crops.stat_species', 'Crop Species'), value: cropSpeciesCount },
            { icon: ShieldCheck, label: t('supported_crops.stat_classes', 'Disease Classes'), value: diseaseClassesCount },
            { icon: Database, label: t('supported_crops.stat_samples', 'Training Samples'), value: trainingSamplesLabel }
          ].map((stat, i) => (
            <div
              key={i}
              className="min-w-[150px] px-6 py-3 rounded-2xl bg-white/70 dark:bg-emerald-950/30 border border-neutral-200/70 dark:border-emerald-900/40 backdrop-blur-sm"
            >
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                <stat.icon className="w-3 h-3" />
                {stat.label}
              </div>
              <div className="mt-1 text-2xl font-black text-neutral-900 dark:text-white">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Marquee */}
      <div className="relative w-full overflow-hidden py-6">
        <div className="absolute top-0 left-0 bottom-0 w-20 md:w-40 bg-gradient-to-r from-emerald-50/95 dark:from-[#050f0a] via-emerald-50/50 dark:via-[#050f0a]/60 to-transparent z-20 pointer-events-none" />
        <div className="absolute top-0 right-0 bottom-0 w-20 md:w-40 bg-gradient-to-l from-emerald-50/95 dark:from-[#050f0a] via-emerald-50/50 dark:via-[#050f0a]/60 to-transparent z-20 pointer-events-none" />

        <div className="animate-marquee-smooth flex gap-6">
          {sliderItems.map((crop, index) => (
            <div
              key={`${crop.id}-${index}`}
              onClick={(e) => handleClick(crop, e)}
              className="scan-card w-[300px] md:w-[330px] shrink-0 group relative bg-white/90 dark:bg-[#0a1a12]/90 backdrop-blur-sm border border-neutral-200/80 dark:border-emerald-900/40 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-emerald-500/20 transition-all duration-500 ease-out cursor-pointer flex flex-col justify-between hover:-translate-y-2 hover:border-emerald-500/70"
            >
              {/* Console header strip */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-200/70 dark:border-emerald-900/40">
                <span className="font-mono text-[10px] tracking-widest text-emerald-600 dark:text-emerald-400/80 uppercase">
                  {crop.code}
                </span>
                <span className="flex items-center gap-1 font-mono text-[10px] tracking-widest text-neutral-400 dark:text-emerald-700 uppercase">
                  <Activity className="w-3 h-3" />
                  {t('supported_crops.node', `NODE-0${(index % CROPS_DATA.length) + 1}`)}
                </span>
              </div>

              <div>
                {/* Scanner viewport */}
                <div className="relative h-44 w-full overflow-hidden bg-emerald-950/20">
                  <img
                    src={crop.coverImage}
                    alt={crop.defaultName}
                    onError={handleImageError}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                  {/* Grid overlay, appears on hover */}
                  <div
                    className="scan-grid absolute inset-0 opacity-0 transition-opacity duration-500 pointer-events-none"
                    style={{
                      backgroundImage:
                        'linear-gradient(rgba(16,185,129,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.35) 1px, transparent 1px)',
                      backgroundSize: '18px 18px'
                    }}
                  />

                  {/* Sweeping scan line */}
                  <div className="scan-line absolute left-0 right-0 h-10 pointer-events-none opacity-0 bg-gradient-to-b from-transparent via-emerald-400/50 to-transparent" style={{ top: '-20%' }} />

                  {/* Viewfinder corner brackets */}
                  {[
                    'top-2 left-2 border-t-2 border-l-2 rounded-tl-md',
                    'top-2 right-2 border-t-2 border-r-2 rounded-tr-md',
                    'bottom-2 left-2 border-b-2 border-l-2 rounded-bl-md',
                    'bottom-2 right-2 border-b-2 border-r-2 rounded-br-md'
                  ].map((pos, i) => (
                    <span
                      key={i}
                      className={`scan-corner absolute w-4 h-4 border-emerald-400 opacity-0 scale-75 transition-all duration-500 pointer-events-none ${pos}`}
                    />
                  ))}

                  {/* Name + icon */}
                  <div className="absolute bottom-3 left-4 flex items-center gap-2">
                    <span className="text-2xl transform group-hover:scale-125 group-hover:rotate-6 transition-transform duration-300">{crop.icon}</span>
                    <h3 className="text-xl font-bold text-white tracking-wide">
                      {t(crop.nameKey, crop.defaultName)}
                    </h3>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm text-emerald-300 text-[10px] font-mono px-2 py-1 rounded-full border border-emerald-400/30">
                    <ScanLine className="w-3 h-3" />
                    <span className="group-hover:hidden">READY</span>
                    <span className="hidden group-hover:inline">SCANNING</span>
                  </div>
                </div>

                {/* Disease log */}
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-mono font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{t('supported_crops.diagnoses', 'Detection Log')}</span>
                    </div>
                    <span className="font-mono text-[10px] text-neutral-400 dark:text-emerald-700">
                      {String(crop.diseases.length).padStart(2, '0')} {t('supported_crops.classes', 'CLASSES')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 min-h-[92px] content-start">
                    {crop.diseases.slice(0, 5).map((disease, idx) => (
                      <span
                        key={idx}
                        title={disease}
                        className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-neutral-50 dark:bg-emerald-950/30 border border-neutral-200/70 dark:border-emerald-900/40 text-[11px] text-neutral-700 dark:text-emerald-200/80 font-medium truncate"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${disease === 'Healthy' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                        <span className="truncate">{disease}</span>
                      </span>
                    ))}
                    {crop.diseases.length > 5 && (
                      <span className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                        +{crop.diseases.length - 5} {t('supported_crops.more', 'more')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* CTA */}
              <div className="p-5 pt-0">
                <button
                  onClick={(e) => handleClick(crop, e)}
                  className="w-full group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 py-2.5 text-xs font-bold text-white dark:text-neutral-950 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <span className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                  <span className="relative">{t('hero.upload_btn', 'Analyze Leaf')}</span>
                  <ArrowRight className="h-3.5 w-3.5 relative transition-transform duration-300 group-hover/btn:translate-x-1.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SupportedCrops;
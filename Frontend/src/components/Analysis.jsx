import React from "react";

// Leaf SVG Icon
const LeafIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M20 4C20 4 8 10 8 22C8 28.627 13.373 34 20 34C26.627 34 32 28.627 32 22C32 10 20 4 20 4Z"
      fill="currentColor"
      opacity="0.9"
    />
    <path d="M20 34V14" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M20 20L13 14" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M20 25L27 19" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export default function CTASection() {
  return (
    /* 🌟 Added transition-colors and dark background matching your main App.js theme */
    <section className="px-6 py-20 bg-[#f4f8f2] dark:bg-[#08120c] transition-colors duration-500 relative z-10">
      
      {/* Main CTA Card with Dark/Light gradient variants */}
      <div className="max-w-3xl mx-auto relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a4a2e] to-[#265c3a] dark:from-[#0b2416] dark:to-[#123620] border border-transparent dark:border-emerald-900/40 px-10 py-16 text-center shadow-2xl shadow-green-900/25 dark:shadow-black/50 transition-all duration-500">

        {/* Decorative Leaf — Top Left */}
        <LeafIcon className="absolute -top-5 -left-5 w-20 h-20 text-[#7aefaa] dark:text-emerald-400 opacity-10 dark:opacity-[0.06] rotate-12" />

        {/* Decorative Leaf — Bottom Right */}
        <LeafIcon className="absolute -bottom-3 right-5 w-14 h-14 text-[#7aefaa] dark:text-emerald-400 opacity-10 dark:opacity-[0.06] rotate-[40deg]" />

        {/* Heading */}
        <h2 className="relative z-10 text-white dark:text-emerald-500 font-bold text-3xl md:text-4xl mb-4 leading-tight font-serif">
          Ready to protect your crops?
        </h2>

        {/* Subtitle */}
        <p className="relative z-10 text-white/65 dark:text-gray-300/70 text-base mb-10 max-w-md mx-auto leading-relaxed">
          Start your free analysis now — no sign-up required. Just upload
          and let AI do the work.
        </p>

        {/* CTA Button */}
        <button
          className="relative z-10 inline-flex items-center gap-3 bg-gradient-to-r from-[#3ecf72] to-[#2aab58] hover:from-[#52e07e] hover:to-[#33c465] text-white font-semibold text-base px-11 py-4 rounded-full shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:-translate-y-0.5 hover:scale-[1.02] transition-all duration-300 cursor-pointer"
        >
          <LeafIcon className="w-5 h-5 text-white" />
          Start Free Analysis
        </button>

      </div>
    </section>
  );
}
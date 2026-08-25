import React from "react";
import { Leaf } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();

  // Direct Smooth Scroll Handler
  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    
    if (element) {
      const yOffset = -80; // Navbar ki height ke liye offset
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const SupportedCrops = (e, sectionId) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);

    if(element){

      const yOffset = -80; // Navbar ki height ke liye offset
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  
  };

  return (
    <footer className="relative bg-[#04110a] text-gray-300 pt-12 pb-8 border-t border-emerald-900/20 transition-colors">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-3 mb-10">
          
          {/* Brand & Socials */}
          <div className="space-y-4 max-w-xs sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-sm">
                <Leaf className="w-4 h-4 text-white" strokeWidth={2} />
              </div>
              <span className="font-serif text-lg font-semibold text-white">LeafGuard AI</span>
            </div>
            <p className="text-xs leading-relaxed text-gray-400">
              {t("footer.description", "AI-powered crop disease detection, built for the field, not the lab.")}
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://github.com/Iqra2455"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-8 h-8 rounded-full border border-emerald-500/20 text-gray-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors"
              >
                <FaGithub className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com/in/qra-jamali-956458327"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-8 h-8 rounded-full border border-emerald-500/20 text-gray-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors"
              >
                <FaLinkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Product Navigation */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-500/80 mb-3">
              {t("footer.product.title", "Product")}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={(e) => scrollToSection(e, "how-it-works")}
                  className="text-gray-400 hover:text-emerald-400 transition-colors cursor-pointer bg-transparent border-none p-0 text-left"
                >
                  {t("footer.links.how_it_works", "How it works")}
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={(e) => SupportedCrops(e, "supportedCrops")}
                  className="text-gray-400 hover:text-emerald-400 transition-colors cursor-pointer bg-transparent border-none p-0 text-left"
                >
                  {t("footer.links.supported_crops", "Supported Crops")}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-500/80 mb-3">
              {t("footer.company.title", "Contact")}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="mailto:iqrajamali67@gmail.com"
                  className="text-gray-400 hover:text-emerald-400 transition-colors"
                >
                  {t("footer.links.contact", "Contact Support")}
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-emerald-500/10 text-[11px] text-gray-500">
          <span>© {new Date().getFullYear()} LeafGuard AI. All rights reserved.</span>
          <span className="text-emerald-500/70">Potato • Tomato • Cotton • Rice • Wheat</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
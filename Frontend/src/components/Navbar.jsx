import React, { useState, useEffect, useRef } from 'react';
import { Moon, Sun, User, ChevronDown, LayoutDashboard, LogOut, Globe } from "lucide-react";
import { useTranslation } from 'react-i18next';

export function Navbar({ setActiveTab = () => {}, setIsAuthenticated = () => {}, setAuthScreen = () => {} }) {
  const { t, i18n } = useTranslation();

  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });
  
  // Dropdown state
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDarkMode = () => {
    const root = window.document.documentElement;
    if (root.classList.contains('dark')) {
      root.classList.remove('dark');
      setIsDark(false);
    } else {
      root.classList.add('dark');
      setIsDark(true);
    }
  };

  // Language Switch Handler (Auto-RTL toggle)
  const handleLanguageChange = (lng) => {
    i18n.changeLanguage(lng);
    document.documentElement.dir = lng === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lng;
  };

  // Logout Handler
  const handleLogout = () => {
    setIsDropdownOpen(false);
    localStorage.removeItem('token'); 
    setIsAuthenticated(false); 
    setAuthScreen('login');    
  };

  const hasToken = !!localStorage.getItem('token');

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();

    if(setActiveTab){
      // Ensure the home tab is active before scrolling
      setActiveTab('home');
    }

    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        const yOffset = -80; // Adjust for navbar height
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 100);

  };

  const scrollToFeatureSection = (e, sectionId) => {
    e.preventDefault();

    if(setActiveTab){
      // Ensure the home tab is active before scrolling
      setActiveTab('home');
    }

    setTimeout(() => {
      const element = document.getElementById(sectionId);

      if(element){
        const yOffset = -80;
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 100);

  };

  return (
   <nav className="fixed top-0 left-0 w-full z-50 px-2 sm:px-6 py-3">
  {/* GLASS EFFECT CAPSULE */}
  <div className="max-w-5xl mx-auto flex items-center justify-between bg-white/10 dark:bg-emerald-950/5 backdrop-blur-md px-3 sm:px-6 py-2 rounded-full border border-emerald-500/10 dark:border-emerald-400/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.02)] dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.2)] transition-all duration-300">
    
    {/* Left: Logo */}
    <button 
      onClick={() => setActiveTab('home')} 
      className="flex items-center gap-1.5 sm:gap-2 cursor-pointer bg-transparent border-none outline-none shrink-0"
    >
      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm text-white text-xs sm:text-sm">
        🍃
      </div>
      <span className="text-neutral-900 dark:text-white font-bold text-sm sm:text-lg tracking-tight whitespace-nowrap">
        LeafGuard <span className="text-emerald-500 dark:text-emerald-400">AI</span>
      </span>
    </button>

    {/* Center: Links (Desktop Only) */}
    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-600 dark:text-gray-300">
      <button onClick={() => setActiveTab('analyze')} className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors cursor-pointer">
        {t('detect', 'Detect')}
      </button>
      <button onClick={(e) => scrollToFeatureSection(e, 'features')} className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors cursor-pointer">
        {t('features', 'Features')}
      </button>
      <button onClick={(e) => scrollToSection(e, 'how-it-works')} className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors cursor-pointer">
        {t('how_it_works_nav', 'How it works')}
      </button>
    </div>

    {/* Right: Actions */}
    <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
      
      {/* Toggle Dark Mode */}
      <button 
        onClick={toggleDarkMode}
        className="p-1.5 sm:p-2 text-neutral-600 dark:text-gray-400 hover:text-emerald-500 dark:hover:text-emerald-400 rounded-full hover:bg-neutral-500/5 dark:hover:bg-emerald-500/10 transition-all duration-200 cursor-pointer"
      >
        {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Conditional Dropdown or Login Actions */}
      {hasToken ? (
        /* PROFILE DROPDOWN CONTAINER */
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-1 sm:gap-1.5 bg-emerald-500/10 dark:bg-emerald-400/10 hover:bg-emerald-500/20 dark:hover:bg-emerald-400/20 border border-emerald-500/20 dark:border-emerald-400/25 rounded-full px-2.5 sm:px-4 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-all cursor-pointer"
          >
            <User className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>{t('account', 'Account')}</span>
            <ChevronDown className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* DROPDOWN MENU PANEL */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-3 w-52 bg-white dark:bg-[#0c130f] border border-neutral-200/70 dark:border-emerald-950/80 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              
              {/* Dashboard Link */}
              <button
                onClick={() => {
                  setActiveTab('history_dashboard');
                  setIsDropdownOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-neutral-700 dark:text-gray-300 hover:bg-neutral-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4 text-emerald-500" />
                <span>{t('my_dashboard', 'My Dashboard')}</span>
              </button>

              {/* Separator */}
              <div className="border-t border-neutral-100 dark:border-emerald-950/60 my-1"></div>

              {/* MULTI-LANGUAGE SECTION */}
              <div className="px-4 py-2">
                <div className="flex items-center gap-2 mb-1.5 text-[10px] font-bold tracking-wider text-neutral-400 dark:text-emerald-500/70 uppercase">
                  <Globe className="w-3 h-3" />
                  <span>{t('language', 'Language')}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-1 bg-neutral-100 dark:bg-emerald-950/40 p-1 rounded-xl">
                  <button
                    onClick={() => handleLanguageChange('en')}
                    className={`py-1 text-[11px] font-semibold rounded-lg transition-all cursor-pointer ${
                      i18n.language === 'en'
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-emerald-500'
                    }`}
                  >
                    English
                  </button>

                  <button
                    onClick={() => handleLanguageChange('ur')}
                    className={`py-1 text-[11px] font-semibold rounded-lg transition-all cursor-pointer ${
                      i18n.language === 'ur'
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-emerald-500'
                    }`}
                  >
                    اردو
                  </button>
                </div>
              </div>

              {/* Separator */}
              <div className="border-t border-neutral-100 dark:border-emerald-950/60 my-1"></div>

              {/* Logout Trigger */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-950/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('logout', 'Logout Account')}</span>
              </button>

            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => {
              setIsAuthenticated(false);
              setAuthScreen('login');
            }}
            className="text-neutral-700 dark:text-gray-300 hover:text-emerald-500 dark:hover:text-emerald-400 text-[11px] sm:text-xs font-semibold px-2 sm:px-3 py-1.5 transition-colors cursor-pointer"
          >
            {t('login', 'Login')}
          </button>
          
          <button
            onClick={() => {
              setIsAuthenticated(false);
              setAuthScreen('register');
            }}
            className="rounded-full bg-emerald-500 hover:bg-emerald-400 dark:bg-emerald-400 dark:hover:bg-emerald-300 px-3 sm:px-5 py-1.5 text-[11px] sm:text-xs font-semibold text-white dark:text-neutral-950 shadow-sm transition-all transform hover:-translate-y-0.5 duration-200 cursor-pointer whitespace-nowrap"
          >
            {t('register', 'Register')}
          </button>
        </div>
      )}
    </div>

  </div>
</nav>
  );
}

export default Navbar;
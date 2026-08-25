import React, { useState } from 'react';
import { Navbar } from './components/Navbar'; // 🌟 Named export hai toh curly braces check karlein
import { Hero } from './components/HeroSection'; 
import FeaturesSection from './components/FeaturesSection'; 
import HowWorks from './components/HowWorks';               
import Footer from './components/Footer';                  
import Login from './components/Login';                     
import Register from './components/Register';               
import Uploadsection from './components/Uploadsection';     
import MetricBadge from './components/MetricBadge';
import TrustBar from './components/TrustBar';
import Testimonials from './components/Testimonel';
import CtaSection from './CtaSection';
import UserDashboard from './components/UserDashboard';
import HeroSection from './components/HeroSection';
import Crops from './components/crops';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' ya 'analyze'
  const [authScreen, setAuthScreen] = useState('login'); // 'login' ya 'register'

  // Jab user register kar le, toh use login par bhej do
  const handleRegisterSuccess = () => {
    setAuthScreen('login');
  };

  // Jab user login ho jaye, toh use dashboard par le jao
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setActiveTab('dashboard'); 
   
  };

  // 🔐 CASE 1: AGAR USER LOGGED IN NAHI HAI (Sirf Login/Register Screen):
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-4">
        {authScreen === 'login' ? (
          <div className="w-full animate-fade-in-premium">
            {/* Login Component */}
            <Login onLoginSuccess={handleLoginSuccess} setAuthScreen={setAuthScreen} />
          </div>
        ) : (
          <div className="w-full animate-fade-in-premium">
            {/* Register Component */}
            <Register onRegisterSuccess={handleRegisterSuccess} setAuthScreen={setAuthScreen} />
          </div>
        )}
      </div>
    );
  }

  // 🏡 CASE 2: AGAR USER LOGGED IN HAI (Your Beautiful Dashboard):
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-neutral-50 antialiased overflow-x-hidden transition-colors duration-300">
      
      {/* 🌟 FIXED: Passed 'setAuthScreen' prop here to fix Error 1 */}
      {activeTab !== "analyze" && (
  <Navbar
    setActiveTab={setActiveTab}
    setIsAuthenticated={setIsAuthenticated}
    setAuthScreen={setAuthScreen}
  />
)}

      <main className="relative w-full">
        
        {/* VIEW 1: LANDING DASHBOARD */}
        
        {(activeTab === 'dashboard' || activeTab === 'home') && (
    <div className="animate-fade-in-premium">
      {/* Aapka main banner section */}
      <Hero onAnalyzeClick={() => setActiveTab('analyze')} />
      
      {/* Baaki saare components jo pehle gayab ho jate constructive flow me render honge */}
      <TrustBar />
      <FeaturesSection />
      <Crops />
      <HowWorks />
      <Testimonials />
      <CtaSection onAnalyzeClick={() => setActiveTab('analyze')} />
      <MetricBadge />
      <Footer setActiveTab={setActiveTab} />
    </div>
  )}

        {/* VIEW 2: IMAGE UPLOAD SECTION */}
      {activeTab === 'analyze' &&  (


   <Uploadsection onGoHome={() => setActiveTab('dashboard')} />
  
)}

         {activeTab === 'history_dashboard' && <UserDashboard />}
        

      </main>
    </div>
  );
}

export default App;
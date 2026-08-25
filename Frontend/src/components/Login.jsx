import React, { useState } from "react";
import { LogIn, Mail, Lock, Loader2, Leaf } from "lucide-react";
import { useTranslation } from "react-i18next";
import './Register.css';

// 🚀 FIXED: Added props matching your App.jsx integration
export default function Login({ onLoginSuccess, setAuthScreen }) {
  const { t } = useTranslation();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    
    // FastAPI OAuth2 requires URLSearchParams format
    const formData = new URLSearchParams();
    formData.append("username", emailOrUsername);
    formData.append("password", password);

    try {
      const response = await fetch("http://127.0.0.1:8000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        throw new Error(t("auth.login.errors.invalidCredentials"));
      }

      const data = await response.json();
      
      // Save real credentials to localStorage
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("username", data.username);
      localStorage.setItem("user_id", data.user_id);

      // 🚀 SUCCESSFUL ROUTING: Changes parent state in App.jsx to unlock workspace
      if (onLoginSuccess) {
        onLoginSuccess();
      }

    } catch (error) {
      console.error("Login Error:", error);
      setErrorMsg(error.message || t("auth.login.errors.connectionFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="agri-page">
      <div className="agri-bg" aria-hidden="true">
        <div className="agri-blob agri-blob--1" />
        <div className="agri-blob agri-blob--2" />
        <div className="agri-blob agri-blob--3" />
        <div className="agri-blob agri-blob--4" />
        <div className="agri-blob agri-blob--5" />
        <div className="agri-noise" />
      </div>

      <div className="agri-card">
        
        {/* Branding Logomark */}
        <div className="text-center space-y-2">
          <div className="agri-badge">
            <Leaf className="w-6 h-6" />
          </div>
          <h2 className="agri-heading">
            {t("auth.login.title")}
          </h2>
          <p className="agri-subheading">
            {t("auth.login.subtitle")}
          </p>
        </div>

        {/* Error Alert Block */}
        {errorMsg && (
          <div className="agri-message is-error">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></span>
            {errorMsg}
          </div>
        )}

        {/* Login Credentials Form */}
        <form onSubmit={handleLoginSubmit} className="agri-form" noValidate>
          <div className="field">
            <div className="field-shell">
              <Mail size={18} className="field-icon" aria-hidden="true" />
              <input
                id="login-username"
                type="text"
                required
                disabled={isLoading}
                placeholder=" "
                className="field-input"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
              />
              <label htmlFor="login-username" className="field-label">{t("auth.login.usernameOrEmail")}</label>
            </div>
          </div>

          <div className="field">
            <div className="field-shell">
              <Lock size={18} className="field-icon" aria-hidden="true" />
              <input
                id="login-password"
                type="password"
                required
                disabled={isLoading}
                placeholder=" "
                className="field-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <label htmlFor="login-password" className="field-label">{t("auth.login.password")}</label>
            </div>
            <a href="#forgot" className="login-forgot">{t("auth.login.forgot")}</a>
          </div>

          {/* Action Trigger Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="agri-submit"
          >
            <span className={`agri-submit-inner ${isLoading ? 'is-loading' : ''}`}>
            {isLoading ? (
              <>
                <Loader2 size={18} className="agri-spinner" aria-hidden="true" />
                {t("auth.login.authenticating")}
              </>
            ) : (
              <>
                <LogIn size={18} aria-hidden="true" /> {t("auth.login.submit")}
              </>
            )}
            </span>
          </button>
        </form>

        {/* Footer Navigation Link */}
        <div className="agri-login-link">
          <p>
            {t("auth.login.noAccount")}{" "}
            <button 
              type="button"
              onClick={() => setAuthScreen('register')} 
              className="auth-link"
            >
              {t("auth.login.createAccount")}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
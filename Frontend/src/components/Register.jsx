import React, { useState, useMemo, useId } from 'react';
import { User, Mail, Lock, Eye, EyeOff, Loader2, Sprout, CheckCircle2, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './Register.css';

/**
 * Password strength is a pure UI affordance — it never blocks
 * submission and never changes what gets sent to the API.
 */
function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;

  const labels = ['weak', 'fair', 'good', 'strong'];
  const clamped = Math.min(score, 4);
  return { score: clamped, label: clamped ? labels[clamped - 1] : '' };
}

function FloatingField({ id, label, icon: Icon, type = 'text', value, onChange, autoComplete, endAdornment }) {
  return (
    <div className="field">
      <div className="field-shell">
        <Icon size={18} className="field-icon" aria-hidden="true" />
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          placeholder=" "
          className="field-input"
          autoComplete={autoComplete}
          onChange={onChange}
          required
        />
        <label htmlFor={id} className="field-label">{label}</label>
        {endAdornment}
      </div>
    </div>
  );
}

export default function Register({ onRegisterSuccess, setAuthScreen }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('idle'); // idle | success | error
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const strength = useMemo(() => getPasswordStrength(formData.password), [formData.password]);
  const messageId = useId();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMsg('');
    setMsgType('idle');
    try {
      const res = await fetch('http://127.0.0.1:8000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        setMsgType('success');
        setMsg(t('auth.register.messages.success'));
        setTimeout(() => setAuthScreen('login'), 2000);
      } else {
        setMsgType('error');
        setMsg(data.detail || t('auth.register.messages.registrationFailed'));
      }
    } catch (err) {
      setMsgType('error');
      setMsg(t('auth.register.messages.serverError'));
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
        <div className="agri-badge" aria-hidden="true">
          <Sprout size={24} strokeWidth={2} />
          <span className="agri-badge-scan" />
        </div>

        <h1 className="agri-heading">{t('auth.register.title')}</h1>
        <p className="agri-subheading">
          {t('auth.register.subtitle')}
        </p>

        <form onSubmit={handleSubmit} className="agri-form" noValidate>
          <FloatingField
            id="username"
            label={t('auth.register.username')}
            icon={User}
            value={formData.username}
            autoComplete="username"
            onChange={e => setFormData({ ...formData, username: e.target.value })}
          />

          <FloatingField
            id="email"
            label={t('auth.register.email')}
            icon={Mail}
            type="email"
            value={formData.email}
            autoComplete="email"
            onChange={e => setFormData({ ...formData, email: e.target.value })}
          />

          <div>
            <FloatingField
              id="password"
              label={t('auth.register.password')}
              icon={Lock}
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              autoComplete="new-password"
              onChange={e => setFormData({ ...formData, password: e.target.value })}
              endAdornment={
                <button
                  type="button"
                  className="eye-toggle"
                  onClick={() => setShowPassword(s => !s)}
                  aria-label={showPassword ? t('auth.register.hidePassword') : t('auth.register.showPassword')}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              }
            />

            {formData.password && (
              <div className="strength" role="status" aria-live="polite">
                <div className="strength-track">
                  {[0, 1, 2, 3].map(i => (
                    <span
                      key={i}
                      className={`strength-seg ${i < strength.score ? `is-filled level-${strength.score}` : ''}`}
                    />
                  ))}
                </div>
                <span className={`strength-label level-${strength.score}`}>{strength.label && t(`auth.register.strength.${strength.label}`)}</span>
              </div>
            )}
          </div>

          <button type="submit" className="agri-submit" disabled={isLoading}>
            <span className={`agri-submit-inner ${isLoading ? 'is-loading' : ''}`}>
              {isLoading ? (
                <>
                  <Loader2 size={18} className="agri-spinner" aria-hidden="true" />
                  {t('auth.register.creatingAccount')}
                </>
              ) : (
                t('auth.register.createAccount')
              )}
            </span>
          </button>
        </form>

        {msg && (
          <p
            id={messageId}
            role="status"
            className={`agri-message ${msgType === 'success' ? 'is-success' : ''} ${msgType === 'error' ? 'is-error' : ''}`}
          >
            {msgType === 'success' && <CheckCircle2 size={16} aria-hidden="true" />}
            {msgType === 'error' && <AlertCircle size={16} aria-hidden="true" />}
            {msg}
          </p>
        )}

        <button type="button" onClick={() => setAuthScreen('login')} className="agri-login-link">
          {t('auth.register.alreadyAccount')} <span>{t('auth.register.login')}</span>
        </button>
      </div>
    </div>
  );
}
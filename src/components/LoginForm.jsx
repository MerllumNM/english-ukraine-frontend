import React, { useState } from 'react';

function EyeIcon({ open }) {
  return open ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

const errorStyle = {
  color: '#d93025',
  fontSize: '0.85rem',
  marginTop: '4px',
  display: 'block',
};

export default function LoginForm({ t, onSubmit, onSwitch, isSubmitting }) {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = (formData.get('email') || '').trim();
    const password = formData.get('password') || '';
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Заповніть це поле.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Введіть коректну електронну адресу.';
    }

    if (!password) {
      newErrors.password = 'Заповніть це поле.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit(e);
  };

  return (
    <form className="auth-form" onSubmit={handleFormSubmit} noValidate>
      <label>
        {t.authEmail}
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          style={{ borderColor: errors.email ? '#d93025' : undefined }}
          onInput={() => errors.email && setErrors((prev) => ({ ...prev, email: '' }))}
        />
        {errors.email && <span style={errorStyle}>{errors.email}</span>}
      </label>
      <label>
        {t.authPassword}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            style={{
              width: '100%',
              paddingRight: '42px',
              borderColor: errors.password ? '#d93025' : undefined,
            }}
            onInput={() => errors.password && setErrors((prev) => ({ ...prev, password: '' }))}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Сховати пароль' : 'Показати пароль'}
            style={{
              position: 'absolute',
              right: '10px',
              background: 'none',
              border: 'none',
              padding: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: 'inherit',
              opacity: 0.7,
            }}
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>
        {errors.password && <span style={errorStyle}>{errors.password}</span>}
      </label>
      <button className="auth-submit" type="submit" disabled={isSubmitting}>{t.authLogin}</button>
      <button className="auth-switch" type="button" onClick={onSwitch}>{t.authNoAccount}</button>
    </form>
  );
}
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

const eyeBtnStyle = {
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
};

const errorStyle = {
  color: '#d93025',
  fontSize: '0.85rem',
  marginTop: '4px',
  display: 'block',
};

export default function RegisterForm({ t, onSubmit, onSwitch, isSubmitting }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = (formData.get('name') || '').trim();
    const email = (formData.get('email') || '').trim();
    const password = formData.get('password') || '';
    const confirmPassword = formData.get('confirmPassword') || '';
    const newErrors = {};

    if (!name) {
      newErrors.name = 'Заповніть це поле.';
    }

    if (!email) {
      newErrors.email = 'Заповніть це поле.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Введіть коректну електронну адресу.';
    }

    if (!password) {
      newErrors.password = 'Заповніть це поле.';
    } else if (password.length < 8) {
      newErrors.password = 'Мінімальна довжина — 8 символів.';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Заповніть це поле.';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Паролі не співпадають.';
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
        {t.authName}
        <input
          name="name"
          type="text"
          autoComplete="name"
          maxLength={80}
          style={{ borderColor: errors.name ? '#d93025' : undefined }}
          onInput={() => clearError('name')}
        />
        {errors.name && <span style={errorStyle}>{errors.name}</span>}
      </label>
      <label>
        {t.authEmail}
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          style={{ borderColor: errors.email ? '#d93025' : undefined }}
          onInput={() => clearError('email')}
        />
        {errors.email && <span style={errorStyle}>{errors.email}</span>}
      </label>
      <fieldset className="account-role-options">
        <legend>{t.accountType}</legend>
        <label>
          <input type="radio" name="role" value="student" defaultChecked />
          <span>
            <strong>{t.studentRole}</strong>
            <small>{t.studentRoleDescription}</small>
          </span>
        </label>
        <label>
          <input type="radio" name="role" value="teacher" />
          <span>
            <strong>{t.teacherRole}</strong>
            <small>{t.teacherRoleDescription}</small>
          </span>
        </label>
      </fieldset>
      <label>
        {t.authPassword}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            style={{
              width: '100%',
              paddingRight: '42px',
              borderColor: errors.password ? '#d93025' : undefined,
            }}
            onInput={() => {
              clearError('password');
              clearError('confirmPassword');
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Сховати пароль' : 'Показати пароль'}
            style={eyeBtnStyle}
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>
        {errors.password && <span style={errorStyle}>{errors.password}</span>}
        <span className="auth-hint">{t.authPasswordHint}</span>
      </label>
      <label>
        {t.authConfirmPassword}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            name="confirmPassword"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            style={{
              width: '100%',
              paddingRight: '42px',
              borderColor: errors.confirmPassword ? '#d93025' : undefined,
            }}
            onInput={() => clearError('confirmPassword')}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={showConfirm ? 'Сховати пароль' : 'Показати пароль'}
            style={eyeBtnStyle}
          >
            <EyeIcon open={showConfirm} />
          </button>
        </div>
        {errors.confirmPassword && <span style={errorStyle}>{errors.confirmPassword}</span>}
      </label>
      <button className="auth-submit" type="submit" disabled={isSubmitting}>{t.authRegister}</button>
      <button className="auth-switch" type="button" onClick={onSwitch}>{t.authHaveAccount}</button>
    </form>
  );
}
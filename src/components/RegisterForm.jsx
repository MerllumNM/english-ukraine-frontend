import React, { useState } from 'react';

function handleInvalid(e) {
  const input = e.target;
  if (input.validity.valueMissing) {
    input.setCustomValidity('Заповніть це поле.');
  } else if (input.validity.typeMismatch && input.type === 'email') {
    input.setCustomValidity('Введіть коректну електронну адресу (наприклад, name@gmail.com).');
  } else if (input.validity.tooShort) {
    input.setCustomValidity(`Мінімальна довжина — ${input.minLength} символів.`);
  } else {
    input.setCustomValidity('');
  }
}

function handleInput(e) {
  e.target.setCustomValidity('');
}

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

export default function RegisterForm({ t, onSubmit, onSwitch, isSubmitting }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [mismatchError, setMismatchError] = useState('');

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    if (password !== confirmPassword) {
      setMismatchError('Паролі не співпадають.');
      return;
    }

    setMismatchError('');
    onSubmit(e);
  };

  return (
    <form className="auth-form" onSubmit={handleFormSubmit}>
      <label>
        {t.authName}
        <input
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={80}
          onInvalid={handleInvalid}
          onInput={handleInput}
        />
      </label>
      <label>
        {t.authEmail}
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          onInvalid={handleInvalid}
          onInput={handleInput}
        />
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
            minLength={8}
            required
            style={{ width: '100%', paddingRight: '42px' }}
            onInvalid={handleInvalid}
            onInput={(e) => {
              handleInput(e);
              if (mismatchError) setMismatchError('');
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
        <span className="auth-hint">{t.authPasswordHint}</span>
      </label>
      <label>
        {t.authConfirmPassword}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            name="confirmPassword"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            minLength={8}
            required
            style={{
              width: '100%',
              paddingRight: '42px',
              borderColor: mismatchError ? '#d93025' : undefined,
            }}
            onInvalid={handleInvalid}
            onInput={(e) => {
              handleInput(e);
              if (mismatchError) setMismatchError('');
            }}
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
        {mismatchError && (
          <span style={{ color: '#d93025', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>
            {mismatchError}
          </span>
        )}
      </label>
      <button className="auth-submit" type="submit" disabled={isSubmitting}>{t.authRegister}</button>
      <button className="auth-switch" type="button" onClick={onSwitch}>{t.authHaveAccount}</button>
    </form>
  );
}
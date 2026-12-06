import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CircleAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Logo from '../components/Logo';
import '../styles/account.css';

function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p id={`${id}-error`} className="field__error" role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordInput({ showLabel, ...props }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="field__control">
      <input {...props} type={shown ? 'text' : 'password'} className="input" />
      <button
        type="button"
        className="icon-btn field__toggle"
        aria-pressed={shown}
        aria-label={showLabel}
        onClick={() => setShown(s => !s)}
      >
        {shown ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
      </button>
    </div>
  );
}

export default function Signup() {
  const { signup } = useAuth();
  const { t, tr } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors(er => ({ ...er, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = t('nameRequired');
    if (!form.email.trim()) e.email = t('emailRequired');
    if (form.password.length < 6) e.password = t('passwordTooShort');
    if (form.password !== form.confirm) e.confirm = t('passwordMismatch');
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const result = await signup(form.name.trim(), form.email.trim(), form.password);
    if (result.error === 'emailExists') {
      setErrors({ email: t('emailExistsError') });
    } else {
      navigate('/');
    }
  };

  // ties an input to its error message when there is one
  const errorProps = (field, id) => (errors[field]
    ? { 'aria-invalid': true, 'aria-describedby': `${id}-error` }
    : {});

  return (
    <div className="container auth">
      <div className="auth__card diecut">
        <div className="auth__head">
          <Logo size={72} />
          <h1>{t('signUp')}</h1>
        </div>

        <form onSubmit={handleSubmit} className="auth__form">
          <Field id="signup-name" label={t('fullNameLabel')} error={errors.name}>
            <input
              id="signup-name" name="name" autoComplete="name" className="input"
              value={form.name} onChange={set('name')} placeholder={t('namePlaceholder')}
              {...errorProps('name', 'signup-name')}
            />
          </Field>
          <Field id="signup-email" label={t('emailLabel')} error={errors.email}>
            <input
              id="signup-email" name="email" type="email" autoComplete="email" dir="ltr" className="input"
              value={form.email} onChange={set('email')} placeholder={t('emailPlaceholder')}
              {...errorProps('email', 'signup-email')}
            />
          </Field>
          <Field id="signup-password" label={t('passwordLabel')} error={errors.password}>
            <PasswordInput
              id="signup-password" name="password" autoComplete="new-password"
              value={form.password} onChange={set('password')}
              showLabel={tr('إظهار كلمة المرور', 'Show password', 'הצגת הסיסמה')}
              {...errorProps('password', 'signup-password')}
            />
          </Field>
          <Field id="signup-confirm" label={t('confirmPasswordLabel')} error={errors.confirm}>
            <PasswordInput
              id="signup-confirm" name="confirm" autoComplete="new-password"
              value={form.confirm} onChange={set('confirm')}
              showLabel={tr('إظهار تأكيد كلمة المرور', 'Show password confirmation', 'הצגת אימות הסיסמה')}
              {...errorProps('confirm', 'signup-confirm')}
            />
          </Field>
          <button type="submit" className="btn btn--primary btn--block">
            {t('signupBtn')}
          </button>
        </form>

        <p className="auth__switch">
          {t('hasAccount')}{' '}
          <Link to="/login" className="textlink">{t('signIn')}</Link>
        </p>
      </div>
    </div>
  );
}

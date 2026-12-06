import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, CircleAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Logo from '../components/Logo';
import '../styles/account.css';

export default function Login() {
  const { login } = useAuth();
  const { t, tr } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.error) {
      setError(t('invalidCredentialsError'));
    } else {
      navigate(from, { replace: true });
    }
  };

  const describedBy = error ? 'login-error' : undefined;

  return (
    <div className="container auth">
      <div className="auth__card diecut">
        <div className="auth__head">
          <Logo size={72} />
          <h1>{t('signIn')}</h1>
        </div>

        {error && (
          <p id="login-error" className="auth__alert" role="alert">
            <CircleAlert size={18} aria-hidden="true" />
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="auth__form">
          <div className="field">
            <label htmlFor="login-email">{t('emailLabel')}</label>
            <input
              id="login-email" name="email" type="email" autoComplete="email" dir="ltr"
              className="input" value={form.email} required
              aria-invalid={error ? true : undefined} aria-describedby={describedBy}
              onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setError(''); }}
              placeholder={t('emailPlaceholder')}
            />
          </div>
          <div className="field">
            <label htmlFor="login-password">{t('passwordLabel')}</label>
            <div className="field__control">
              <input
                id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                className="input" value={form.password} required
                aria-invalid={error ? true : undefined} aria-describedby={describedBy}
                onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setError(''); }}
              />
              <button
                type="button"
                className="icon-btn field__toggle"
                aria-pressed={showPassword}
                aria-label={tr('إظهار كلمة المرور', 'Show password', 'הצגת הסיסמה')}
                onClick={() => setShowPassword(s => !s)}
              >
                {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn--primary btn--block">
            {t('loginBtn')}
          </button>
        </form>

        <p className="auth__switch">
          {t('noAccount')}{' '}
          <Link to="/signup" className="textlink">{t('signUp')}</Link>
        </p>
      </div>
    </div>
  );
}

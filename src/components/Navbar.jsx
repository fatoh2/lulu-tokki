import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Search, Menu, X, Sun, Moon, Globe, LogOut, Banknote, Truck, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Logo from './Logo';
import SearchBox from './SearchBox';
import { setCartDrawer } from './uiStore';

const LANGS = [
  { code: 'ar', label: 'العربية' },
  { code: 'he', label: 'עברית' },
  { code: 'en', label: 'English' },
];

// the bar retracts on the way down and returns on the way up
function useRetract(locked) {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const down = y > last.current;
      if (Math.abs(y - last.current) > 6) {
        setHidden(down && y > 240);
        last.current = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return hidden && !locked;
}

export default function Navbar() {
  const { totalItems } = useCart();
  const { t, tr, lang, setLang } = useLanguage();
  const { user, logout } = useAuth();
  const { dark, toggle: toggleDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);
  const hidden = useRetract(menuOpen || searchOpen || langOpen);

  // a new page closes the sheet and the mobile search
  const [prevPath, setPrevPath] = useState(location.pathname);
  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    if (!langOpen) return;
    const onDoc = e => { if (!langRef.current?.contains(e.target)) setLangOpen(false); };
    const onKey = e => { if (e.key === 'Escape') setLangOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [langOpen]);

  const firstName = user?.name?.split(' ')[0] || '';
  const signOut = () => { logout(); navigate('/'); };
  const themeLabel = dark ? tr('الوضع الفاتح', 'Light mode', 'מצב בהיר') : tr('الوضع الداكن', 'Dark mode', 'מצב כהה');
  const cartLabel = `${t('cartTitle')}: ${totalItems}`;

  return (
    <>
      <a className="skip" href="#main">{tr('انتقل إلى المحتوى', 'Skip to content', 'דילוג לתוכן')}</a>
      <div className="site-banner">
        <div className="container">
          <span><Banknote size={16} aria-hidden="true" />{t('feat4Desc')}</span>
          <span className="banner__extra"><Truck size={16} aria-hidden="true" />{tr('توصيل لباب البيت', 'Delivered to your door', 'משלוח עד הבית')}</span>
        </div>
      </div>

      <header className={`site-nav${hidden ? ' is-hidden' : ''}`}>
        <div className="container site-nav__bar">
          <Link to="/" className="wordmark">
            <Logo size={64} />
            <span>Lulu Tokki</span>
          </Link>

          <nav className="site-nav__links" aria-label={tr('الرئيسية', 'Main', 'ראשי')}>
            <NavLink to="/" end>{t('footerHome')}</NavLink>
            <NavLink to="/store">{t('navStore')}</NavLink>
          </nav>

          <div className="site-nav__search"><SearchBox /></div>

          <div className="site-nav__tools">
            <div className="site-nav__desktop">
              <button type="button" className="icon-btn" onClick={toggleDark} aria-label={themeLabel}>
                {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
              </button>
              <div className="menu" ref={langRef}>
                <button
                  type="button"
                  className="site-nav__account"
                  aria-haspopup="true"
                  aria-expanded={langOpen}
                  onClick={() => setLangOpen(o => !o)}
                >
                  <Globe size={20} aria-hidden="true" />
                  <span className="visually-hidden">{tr('اللغة', 'Language', 'שפה')}: </span>
                  {LANGS.find(l => l.code === lang)?.label}
                </button>
                {langOpen && (
                  <ul className="menu__list" role="menu">
                    {LANGS.map(l => (
                      <li key={l.code} role="none">
                        <button
                          type="button"
                          role="menuitemradio"
                          aria-checked={lang === l.code}
                          lang={l.code}
                          onClick={() => { setLang(l.code); setLangOpen(false); }}
                        >
                          {l.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <Link to="/account?tab=wishlist" className="icon-btn" aria-label={t('wishlistTab')}>
                <Heart size={20} aria-hidden="true" />
              </Link>
              {user ? (
                <>
                  <Link to="/account" className="site-nav__account">
                    <span className="avatar" aria-hidden="true">{firstName.charAt(0).toUpperCase()}</span>
                    {firstName}
                  </Link>
                  <button type="button" className="icon-btn" onClick={signOut} aria-label={t('signOut')}>
                    <LogOut size={20} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="site-nav__account">{t('signIn')}</Link>
                  <Link to="/signup" className="btn btn--ink btn--sm">{t('signUp')}</Link>
                </>
              )}
            </div>

            <div className="site-nav__searchtoggle">
              <button
                type="button"
                className="icon-btn"
                aria-expanded={searchOpen}
                aria-label={tr('بحث', 'Search', 'חיפוש')}
                onClick={() => { setSearchOpen(o => !o); setMenuOpen(false); }}
              >
                <Search size={22} aria-hidden="true" />
              </button>
            </div>

            <button type="button" className="icon-btn" onClick={() => setCartDrawer(true)} aria-label={cartLabel}>
              <ShoppingBag size={22} aria-hidden="true" />
              {totalItems > 0 && <span className="count" aria-hidden="true">{totalItems > 99 ? '99+' : totalItems}</span>}
            </button>

            <div className="site-nav__mobile">
              <button
                type="button"
                className="icon-btn"
                aria-expanded={menuOpen}
                aria-controls="nav-sheet"
                aria-label={tr('القائمة', 'Menu', 'תפריט')}
                onClick={() => { setMenuOpen(o => !o); setSearchOpen(false); }}
              >
                {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {searchOpen && (
          <div className="container site-nav__searchrow">
            <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        )}

        {menuOpen && (
          <div className="sheet" id="nav-sheet">
            <div className="container">
              <nav aria-label={tr('القائمة', 'Menu', 'תפריט')}>
                <NavLink to="/" end>{t('footerHome')}</NavLink>
                <NavLink to="/store">{t('navStore')}</NavLink>
                <Link to="/account?tab=wishlist"><Heart size={20} aria-hidden="true" />{t('wishlistTab')}</Link>
                {user ? (
                  <>
                    <NavLink to="/account"><User size={20} aria-hidden="true" />{user.name}</NavLink>
                    <button type="button" className="sheet__btn" onClick={signOut}><LogOut size={20} aria-hidden="true" />{t('signOut')}</button>
                  </>
                ) : (
                  <>
                    <NavLink to="/login">{t('signIn')}</NavLink>
                    <NavLink to="/signup">{t('signUp')}</NavLink>
                  </>
                )}
              </nav>
              <div className="sheet__row">
                <button type="button" className="chip" onClick={toggleDark}>
                  {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}{themeLabel}
                </button>
                {LANGS.map(l => (
                  <button key={l.code} type="button" className="chip" lang={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

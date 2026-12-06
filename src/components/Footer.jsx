import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Settings } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function Footer() {
  const { t, tr } = useLanguage();
  const { user } = useAuth();

  const links = [
    { label: t('footerHome'), to: '/' },
    { label: t('footerStore'), to: '/store' },
    { label: t('footerCart'), to: '/cart' },
  ];

  const legalLinks = [
    { label: tr('سياسة الخصوصية', 'Privacy Policy', 'מדיניות פרטיות'), to: '/privacy' },
    { label: tr('سياسة الإرجاع', 'Return Policy', 'מדיניות החזרות'), to: '/returns' },
    { label: tr('إمكانية الوصول', 'Accessibility', 'נגישות'), to: '/accessibility' },
  ];

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-brand__sign">
              <Logo size={56} />
              <div>
                <strong>{t('storeName')}</strong>
                <span>{tr('باقة الغربية', 'Baqa al-Gharbiyye', 'באקה אל-ע׳רביה')}</span>
              </div>
            </div>
            <p className="footer-brand__line">{t('footerTagline')}</p>
          </div>

          <div className="footer-cols">
            <div>
              <h2>{t('footerLinksTitle')}</h2>
              <ul>{links.map(l => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
            </div>
            <div>
              <h2>{tr('قانوني', 'Legal', 'משפטי')}</h2>
              <ul>{legalLinks.map(l => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
            </div>
            <div>
              <h2>{t('footerContactTitle')}</h2>
              <ul>
                <li><Mail size={16} aria-hidden="true" /><a href={`mailto:${t('footerEmail')}`}>{t('footerEmail')}</a></li>
                <li><Phone size={16} aria-hidden="true" /><a href={`tel:${t('footerPhone')}`} dir="ltr">{t('footerPhone')}</a></li>
                <li><MapPin size={16} aria-hidden="true" />{t('footerAddress')}</li>
                <li><Clock size={16} aria-hidden="true" />{t('footerHours')}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-small">
          <p>{t('storeName')} © {new Date().getFullYear()}, {t('footerRights')}</p>
          <p>{tr('جميع الأسعار تشمل ضريبة القيمة المضافة', 'All prices include VAT', 'כל המחירים כוללים מע״מ')}</p>
          <Link to="/accessibility">{tr('إعلان إمكانية الوصول', 'Accessibility Statement', 'הצהרת נגישות')}</Link>
          {user?.isAdmin && (
            <Link to="/admin" aria-label={t('navAdmin')}><Settings size={16} aria-hidden="true" /></Link>
          )}
        </div>
      </div>
    </footer>
  );
}

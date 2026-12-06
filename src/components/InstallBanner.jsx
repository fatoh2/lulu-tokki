import { useEffect, useState } from 'react';
import { Share, SquarePlus, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/install.css';

const DISMISS_KEY = 'lulu-tokki-install-dismissed-at';
const DISMISS_FOR_MS = 7 * 24 * 60 * 60 * 1000;
let pendingInstallPrompt = null;
const installPromptSubscribers = new Set();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingInstallPrompt = event;
    installPromptSubscribers.forEach(subscriber => subscriber(event));
  });
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isMobileDevice() {
  return window.matchMedia('(max-width: 768px)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function isIosDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export default function InstallBanner() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [showManualHelp, setShowManualHelp] = useState(isIosDevice);
  const { tr } = useLanguage();

  useEffect(() => {
    if (!isMobileDevice() || isStandalone()) return undefined;

    let dismissedAt = 0;
    try { dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0); } catch { /* Storage may be unavailable. */ }
    if (Date.now() - dismissedAt < DISMISS_FOR_MS) return undefined;

    const showNativePrompt = event => {
      setInstallPrompt(event);
      setVisible(true);
    };
    installPromptSubscribers.add(showNativePrompt);
    if (pendingInstallPrompt) showNativePrompt(pendingInstallPrompt);

    const showTimer = isIosDevice()
      ? window.setTimeout(() => setVisible(true), 1200)
      : null;
    const installed = () => {
      setVisible(false);
      setInstallPrompt(null);
      pendingInstallPrompt = null;
    };

    window.addEventListener('appinstalled', installed);

    return () => {
      if (showTimer) window.clearTimeout(showTimer);
      installPromptSubscribers.delete(showNativePrompt);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowManualHelp(true);
      return;
    }

    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
      setInstallPrompt(null);
      pendingInstallPrompt = null;
    }
  };

  const handleDismiss = () => {
    setVisible(false);
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* Storage may be unavailable. */ }
  };

  if (!visible) return null;

  return (
    <aside
      className="diecut install pwa-install-banner"
      role="dialog"
      aria-modal="false"
      aria-label={tr('تثبيت تطبيق Lulu Tokki', 'Install Lulu Tokki', 'התקנת Lulu Tokki')}
    >
      <div className="install__head">
        <img className="install__icon" src="/icon-192-v3.png" alt="" width="56" height="56" />
        <p className="install__text">
          {tr(
            'ثبّت Lulu Tokki على هاتفك لوصول أسرع من الشاشة الرئيسية.',
            'Install Lulu Tokki for faster access from your home screen.',
            'התקינו את Lulu Tokki לגישה מהירה ונוחה ממסך הבית.'
          )}
        </p>
        <button
          type="button"
          className="icon-btn install__close"
          onClick={handleDismiss}
          aria-label={tr('إغلاق', 'Close', 'סגירה')}
        ><X size={20} aria-hidden="true" /></button>
      </div>

      {showManualHelp && !installPrompt ? (
        <div className="install__help">
          {isIosDevice()
            ? (
              <div dir="ltr" lang="en">
                <p className="install__help-title">Install on iPhone using Safari:</p>
                <ol>
                  <li>Tap the <strong>Share</strong> button <Share size={16} aria-hidden="true" /> at the bottom of Safari.</li>
                  <li>Scroll down and tap <strong>Add to Home Screen</strong> <SquarePlus size={16} aria-hidden="true" />.</li>
                  <li>Tap <strong>Add</strong> in the top-right corner.</li>
                </ol>
              </div>
            )
            : tr('افتح قائمة المتصفح ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'Open the browser menu, then choose “Install app” or “Add to Home screen.”', 'פתחו את תפריט הדפדפן ובחרו ״התקנת אפליקציה״ או ״הוספה למסך הבית״.')}
        </div>
      ) : null}

      <button type="button" className="btn btn--primary btn--block" onClick={handleInstall}>
        {installPrompt ? tr('تثبيت الآن', 'Install now', 'התקנה עכשיו') : tr('طريقة التثبيت', 'How to install', 'איך מתקינים')}
      </button>
    </aside>
  );
}

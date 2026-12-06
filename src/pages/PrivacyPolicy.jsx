import { Link } from 'react-router-dom';
import { ChevronRight, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/legal.css';

const EMAIL = 'noorabutamam304@gmail.com';
const PHONE = '+972-54-763-9465';
const PHONE_TEL = '+972547639465';

const mail = <a className="textlink" href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a>;

// The policy text exists in Arabic and English; Hebrew readers get the English text.
const AR = [
  {
    id: 'collect',
    title: '1. المعلومات التي نجمعها',
    body: (
      <>
        <p>عند إتمام طلبك، نقوم بجمع المعلومات التالية:</p>
        <ul>
          <li>الاسم الكامل</li>
          <li>رقم الهاتف</li>
          <li>عنوان التوصيل (مدينة، حي، شارع، رقم مبنى)</li>
          <li>عنوان البريد الإلكتروني (في حال إنشاء حساب)</li>
          <li>تفاصيل الطلبات (المنتجات، الكميات، الأسعار)</li>
        </ul>
      </>
    ),
  },
  {
    id: 'use',
    title: '2. كيف نستخدم معلوماتك',
    body: (
      <>
        <p>نستخدم المعلومات المجمعة فقط للأغراض التالية:</p>
        <ul>
          <li>معالجة طلبك وتنسيق التوصيل</li>
          <li>التواصل معك عبر واتساب لتأكيد الطلب</li>
          <li>تحسين خدماتنا وتجربة التسوق</li>
          <li>الرد على استفساراتك وطلباتك</li>
        </ul>
      </>
    ),
  },
  {
    id: 'storage',
    title: '3. تخزين البيانات',
    body: (
      <p>
        يتم تخزين بياناتك بأمان على خوادم Google Firebase (Firestore) المشفرة. لا نحتفظ ببيانات بطاقات ائتمانية.
        يتم الدفع نقداً عند الاستلام فقط.
      </p>
    ),
  },
  {
    id: 'sharing',
    title: '4. مشاركة البيانات مع أطراف ثالثة',
    body: (
      <p>
        <strong>لا نقوم ببيع أو تأجير أو مشاركة بياناتك الشخصية مع أي طرف ثالث</strong> لأغراض تسويقية.
        البيانات مستخدمة حصراً لمعالجة طلباتك.
      </p>
    ),
  },
  {
    id: 'rights',
    title: '5. حقوقك',
    body: (
      <>
        <p>{'وفقاً لقانون حماية الخصوصية الإسرائيلي (תשמ"א-1981)، يحق لك:'}</p>
        <ul>
          <li>الاطلاع على البيانات المحفوظة عنك</li>
          <li>طلب تصحيح أي بيانات غير دقيقة</li>
          <li>طلب حذف بياناتك</li>
        </ul>
        <p>لممارسة هذه الحقوق، تواصل معنا عبر البريد الإلكتروني: {mail}</p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: '6. ملفات تعريف الارتباط (Cookies)',
    body: (
      <p>
        يستخدم الموقع ملفات تعريف ارتباط محلية فقط لحفظ تفضيلاتك (اللغة، الوضع الليلي، سلة التسوق).
        لا نستخدم ملفات تعريف ارتباط للتتبع أو الإعلانات.
      </p>
    ),
  },
  {
    id: 'contact',
    title: '7. التواصل معنا',
    body: (
      <>
        <p>لأي استفسارات متعلقة بالخصوصية:</p>
        <ul className="legal__contact">
          <li><Mail size={18} aria-hidden="true" /><span>البريد الإلكتروني: {mail}</span></li>
          <li><Phone size={18} aria-hidden="true" /><span>الهاتف: <a className="textlink" href={`tel:${PHONE_TEL}`} dir="ltr">{PHONE}</a></span></li>
          <li><MapPin size={18} aria-hidden="true" /><span>العنوان: باقة الغربية</span></li>
        </ul>
      </>
    ),
  },
];

const EN = [
  {
    id: 'collect',
    title: '1. Information We Collect',
    body: (
      <>
        <p>When you place an order, we collect:</p>
        <ul>
          <li>Full name</li>
          <li>Phone number</li>
          <li>Delivery address (city, district, street, building)</li>
          <li>Email address (if you create an account)</li>
          <li>Order details (products, quantities, prices)</li>
        </ul>
      </>
    ),
  },
  {
    id: 'use',
    title: '2. How We Use Your Information',
    body: (
      <ul>
        <li>Processing your order and coordinating delivery</li>
        <li>Contacting you via WhatsApp to confirm the order</li>
        <li>Improving our services and shopping experience</li>
      </ul>
    ),
  },
  {
    id: 'storage',
    title: '3. Data Storage',
    body: <p>Your data is securely stored on encrypted Google Firebase (Firestore) servers. We do not store credit card information. Payment is cash on delivery only.</p>,
  },
  {
    id: 'sharing',
    title: '4. Third-Party Sharing',
    body: <p><strong>We do not sell, rent, or share your personal data with any third party</strong> for marketing purposes. Data is used solely to process your orders.</p>,
  },
  {
    id: 'rights',
    title: '5. Your Rights',
    body: <p>Under Israeli Privacy Protection Law (1981), you have the right to access, correct, or delete your data. Contact us at {mail}.</p>,
  },
  {
    id: 'cookies',
    title: '6. Cookies',
    body: <p>We use local cookies only to save your preferences (language, dark mode, cart). We do not use tracking or advertising cookies.</p>,
  },
];

export default function PrivacyPolicy() {
  const { lang, t, tr } = useLanguage();
  const sections = lang === 'ar' ? AR : EN;
  const textLang = lang === 'ar' ? 'ar' : 'en';
  const textDir = lang === 'he' ? 'ltr' : undefined;
  const title = tr('سياسة الخصوصية', 'Privacy Policy', 'מדיניות פרטיות');

  return (
    <article className="legal container" aria-labelledby="legal-title">
      <nav className="legal__crumbs" aria-label={tr('مسار التنقل', 'Breadcrumb', 'פירורי לחם')}>
        <ol>
          <li><Link to="/">{t('footerHome')}</Link><ChevronRight size={16} aria-hidden="true" /></li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>

      <header className="legal__head">
        <h1 id="legal-title">{title}</h1>
        <p className="lead">
          {tr(
            'ما نجمعه عند طلبك، وكيف نستخدمه ونحفظه، وحقوقك فيه.',
            'What we collect when you order, how we use and store it, and your rights.',
            'מה אנחנו אוספים כשאתם מזמינים, איך אנחנו משתמשים בזה ושומרים את זה, ומה הזכויות שלכם.'
          )}
        </p>
        <p className="legal__updated">{tr('آخر تحديث: يناير 2025', 'Last updated: January 2025', 'עדכון אחרון: ינואר 2025')}</p>
      </header>

      <div className="legal__layout">
        <nav className="legal__toc" aria-labelledby="legal-toc-title">
          <p className="legal__toc-title" id="legal-toc-title">{tr('في هذه الصفحة', 'On this page', 'בעמוד הזה')}</p>
          <ul lang={textLang} dir={textDir}>
            {sections.map(s => <li key={s.id}><a href={`#policy-${s.id}`}>{s.title}</a></li>)}
          </ul>
        </nav>

        <div className="legal__body" lang={textLang} dir={textDir}>
          {sections.map(s => (
            <section key={s.id} className="legal__section" aria-labelledby={`policy-${s.id}`}>
              <h2 id={`policy-${s.id}`}>{s.title}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}

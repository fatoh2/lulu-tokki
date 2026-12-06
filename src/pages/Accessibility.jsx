import { Link } from 'react-router-dom';
import { ChevronRight, Mail, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/legal.css';

const EMAIL = 'noorabutamam304@gmail.com';

const mail = <a className="textlink" href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a>;
const whatsapp = (
  <a className="textlink" href="https://wa.me/972547639465" target="_blank" rel="noopener noreferrer" dir="ltr">
    +972-54-763-9465
  </a>
);

// The statement exists in Arabic and English; Hebrew readers get the English text.
const AR = {
  lead: (
    <>
      تلتزم Lulu Tokki بجعل موقعها الإلكتروني متاحاً لجميع المستخدمين، بما فيهم ذوو الإعاقات، وفقاً
      {' '}<strong>للمعيار الإسرائيلي SI 5568</strong> ومتطلبات{' '}
      <strong>WCAG 2.1 المستوى AA</strong>.
    </>
  ),
  sections: [
    {
      id: 'level',
      title: '1. مستوى إمكانية الوصول',
      body: (
        <p>
          نسعى إلى تحقيق المستوى <strong>AA</strong> وفق معايير WCAG 2.1 (إرشادات إمكانية الوصول لمحتوى الويب)،
          {' وهو المستوى المطلوب بموجب التشريع الإسرائيلي (תקנות שוויון זכויות לאנשים עם מוגבלות, תשע"ג-2013).'}
        </p>
      ),
    },
    {
      id: 'done',
      title: '2. ما تم تطبيقه',
      body: (
        <ul>
          <li>دعم القراءة من اليمين إلى اليسار (RTL) للغة العربية</li>
          <li>ألوان بتباين كافٍ بين النص والخلفية</li>
          <li>أحجام خطوط واضحة وقابلة للتوسيع</li>
          <li>وصف نصي بديل (alt text) للصور الجوهرية</li>
          <li>تسميات واضحة لجميع حقول النماذج</li>
          <li>دعم التنقل بلوحة المفاتيح للعناصر التفاعلية الرئيسية</li>
          <li>وضع ليلي (داكن) لتقليل إجهاد العين</li>
          <li>بنية صفحة منطقية بعناوين هرمية (H1، H2، H3)</li>
        </ul>
      ),
    },
    {
      id: 'limits',
      title: '3. القيود المعروفة',
      body: (
        <>
          <p>نعمل على تحسين الموقع باستمرار. القيود الحالية التي نعلم بها:</p>
          <ul>
            <li>بعض صور المنتجات لا تحتوي على وصف نصي بديل كامل، قيد جارٍ معالجته</li>
            <li>التنقل الكامل بلوحة المفاتيح لبعض المكونات التفاعلية قيد التطوير</li>
          </ul>
        </>
      ),
    },
    {
      id: 'assistive',
      title: '4. التقنيات المساعدة',
      body: (
        <>
          <p>الموقع متوافق مع:</p>
          <ul>
            <li>قارئات الشاشة: NVDA، VoiceOver (Mac/iOS)، TalkBack (Android)</li>
            <li>التكبير في المتصفح حتى 200% دون فقدان المحتوى</li>
            <li>أوضاع التباين العالي في نظام التشغيل</li>
          </ul>
        </>
      ),
    },
    {
      id: 'report',
      title: '5. الإبلاغ عن مشكلة',
      body: (
        <>
          <p>إذا واجهت أي عائق في الوصول إلى المحتوى أو الخدمات، يرجى التواصل معنا:</p>
          <ul className="legal__contact">
            <li><Mail size={18} aria-hidden="true" /><span>البريد الإلكتروني: {mail}</span></li>
            <li><MessageCircle size={18} aria-hidden="true" /><span>واتساب: {whatsapp}</span></li>
          </ul>
          <p>نلتزم بالرد خلال <strong>5 أيام عمل</strong>.</p>
        </>
      ),
    },
    {
      id: 'law',
      title: '6. الإطار القانوني',
      body: (
        <p>
          يتوافق هذا الإعلان مع متطلبات{' '}
          <strong>{'قانون المساواة في الحقوق لذوي الإعاقات الإسرائيلي (תשנ"ח-1998)'}</strong>
          {' '}ولوائحه التنفيذية الخاصة بالمواقع الإلكترونية.
        </p>
      ),
    },
  ],
};

const EN = {
  lead: (
    <>
      Lulu Tokki is committed to making its website accessible to all users, including people with disabilities, in accordance with{' '}
      <strong>Israeli Standard SI 5568</strong> and <strong>WCAG 2.1 Level AA</strong>.
    </>
  ),
  sections: [
    {
      id: 'level',
      title: '1. Accessibility Level',
      body: (
        <p>
          We aim to conform to <strong>WCAG 2.1 Level AA</strong>, as required by Israeli law
          (Equal Rights for People with Disabilities Regulations, 2013).
        </p>
      ),
    },
    {
      id: 'done',
      title: "2. What We've Implemented",
      body: (
        <ul>
          <li>Right-to-left (RTL) support for Arabic</li>
          <li>Sufficient color contrast between text and backgrounds</li>
          <li>Clear font sizes that can be scaled</li>
          <li>Alternative text for meaningful images</li>
          <li>Clear labels for all form fields</li>
          <li>Keyboard navigation support for main interactive elements</li>
          <li>Dark mode to reduce eye strain</li>
          <li>Logical page structure with heading hierarchy (H1, H2, H3)</li>
        </ul>
      ),
    },
    {
      id: 'limits',
      title: '3. Known Limitations',
      body: (
        <>
          <p>We are continually improving. Currently known limitations:</p>
          <ul>
            <li>Some product images lack complete alt text descriptions, being addressed</li>
            <li>Full keyboard navigation for some interactive components is in development</li>
          </ul>
        </>
      ),
    },
    {
      id: 'assistive',
      title: '4. Assistive Technologies',
      body: (
        <>
          <p>The website is compatible with:</p>
          <ul>
            <li>Screen readers: NVDA, VoiceOver (Mac/iOS), TalkBack (Android)</li>
            <li>Browser zoom up to 200% without content loss</li>
            <li>High-contrast OS modes</li>
          </ul>
        </>
      ),
    },
    {
      id: 'report',
      title: '5. Report an Issue',
      body: (
        <>
          <p>If you encounter any accessibility barrier, please contact us:</p>
          <ul className="legal__contact">
            <li><Mail size={18} aria-hidden="true" /><span>Email: {mail}</span></li>
            <li><MessageCircle size={18} aria-hidden="true" /><span>WhatsApp: {whatsapp}</span></li>
          </ul>
          <p>We commit to responding within <strong>5 business days</strong>.</p>
        </>
      ),
    },
    {
      id: 'law',
      title: '6. Legal Framework',
      body: (
        <p>
          This statement complies with the{' '}
          <strong>Israeli Equal Rights for People with Disabilities Law (1998)</strong>{' '}
          and its implementing regulations regarding websites.
        </p>
      ),
    },
  ],
};

export default function Accessibility() {
  const { lang, tr } = useLanguage();
  const doc = lang === 'ar' ? AR : EN;
  const textLang = lang === 'ar' ? 'ar' : 'en';
  const textDir = lang === 'he' ? 'ltr' : undefined;

  return (
    <article className="legal container" aria-labelledby="legal-title">
      <nav className="legal__crumbs" aria-label={tr('مسار التنقل', 'Breadcrumb', 'פירורי לחם')}>
        <ol>
          <li><Link to="/">{tr('الرئيسية', 'Home', 'בית')}</Link><ChevronRight size={16} aria-hidden="true" /></li>
          <li aria-current="page">{tr('إمكانية الوصول', 'Accessibility Statement', 'הצהרת נגישות')}</li>
        </ol>
      </nav>

      <header className="legal__head">
        <h1 id="legal-title">{tr('إعلان إمكانية الوصول', 'Accessibility Statement', 'הצהרת נגישות')}</h1>
        <p className="lead" lang={textLang} dir={textDir}>{doc.lead}</p>
        <p className="legal__updated">{tr('آخر تحديث: يناير 2025', 'Last updated: January 2025', 'עדכון אחרון: ינואר 2025')}</p>
      </header>

      <div className="legal__layout">
        <nav className="legal__toc" aria-labelledby="legal-toc-title">
          <p className="legal__toc-title" id="legal-toc-title">{tr('في هذه الصفحة', 'On this page', 'בעמוד הזה')}</p>
          <ul lang={textLang} dir={textDir}>
            {doc.sections.map(s => <li key={s.id}><a href={`#policy-${s.id}`}>{s.title}</a></li>)}
          </ul>
        </nav>

        <div className="legal__body" lang={textLang} dir={textDir}>
          {doc.sections.map(s => (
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

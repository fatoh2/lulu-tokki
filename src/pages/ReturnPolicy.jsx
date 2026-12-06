import { Link } from 'react-router-dom';
import { ChevronRight, Mail, MessageCircle, TriangleAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/legal.css';

const EMAIL = 'noorabutamam304@gmail.com';

const mail = <a className="textlink" href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a>;
const whatsapp = (
  <a className="textlink" href="https://wa.me/972547639465" target="_blank" rel="noopener noreferrer" dir="ltr">
    +972-54-763-9465
  </a>
);

// The policy text exists in Arabic and English; Hebrew readers get the English text.
const AR = {
  lead: (
    <>
      {'وفقاً لقانون حماية الكارتيانيت الإسرائيلي (חוק הגנת הצרכן, תשמ"א-1981) يحق لك إلغاء طلبك خلال '}
      <strong>14 يوماً</strong> من تاريخ الاستلام.
    </>
  ),
  sections: [
    {
      id: 'cancel',
      title: '1. حق الإلغاء',
      body: (
        <>
          <p>يحق لك إلغاء الطلب في الحالات التالية:</p>
          <ul>
            <li><strong>قبل الشحن:</strong> إلغاء كامل بدون أي رسوم. تواصل معنا فور إرسال الطلب.</li>
            <li><strong>بعد الاستلام:</strong> إلغاء خلال 14 يوماً من تاريخ الاستلام وفق القانون الإسرائيلي.</li>
            <li><strong>منتج معيب أو خاطئ:</strong> استرجاع كامل بدون قيود زمنية.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'conditions',
      title: '2. شروط الاسترجاع',
      body: (
        <>
          <p>لقبول طلب الاسترجاع يجب أن:</p>
          <ul>
            <li>يكون المنتج في حالته الأصلية وغير مفتوح (للمنتجات الغذائية)</li>
            <li>يكون التواصل معنا خلال 14 يوماً من تاريخ الاستلام</li>
            <li>يتضمن الطلب رقم الطلب الأصلي</li>
          </ul>
          <p className="legal__note">
            <TriangleAlert size={18} aria-hidden="true" />
            <span><strong>استثناء:</strong> المنتجات الغذائية المفتوحة لا يمكن استرجاعها لأسباب صحية وسلامة الغذاء، إلا في حالة وجود عيب في المنتج.</span>
          </p>
        </>
      ),
    },
    {
      id: 'fees',
      title: '3. رسوم الإلغاء',
      body: (
        <ul>
          <li><strong>إلغاء قبل الشحن:</strong> مجاني تماماً</li>
          <li><strong>إلغاء بعد الاستلام (خلال 14 يوم):</strong> قد تُطبَّق رسوم إدارية لا تتجاوز 5% من قيمة الطلب وفق القانون</li>
          <li><strong>منتج معيب أو خاطئ:</strong> استرداد كامل بدون أي رسوم</li>
        </ul>
      ),
    },
    {
      id: 'refund',
      title: '4. آلية الاسترداد',
      body: (
        <p>
          بما أن الدفع يتم نقداً عند الاستلام، سيتم رد المبلغ نقداً عند استلام المنتج المُعاد.
          في حالة عدم إمكانية الاسترداد المباشر، يتم التنسيق عبر واتساب لاختيار طريقة مناسبة.
        </p>
      ),
    },
    {
      id: 'how',
      title: '5. طريقة تقديم طلب الإلغاء',
      body: (
        <>
          <p>لتقديم طلب إلغاء أو استرجاع، تواصل معنا بإحدى الطرق التالية:</p>
          <ul className="legal__contact">
            <li><MessageCircle size={18} aria-hidden="true" /><span><strong>واتساب:</strong> {whatsapp}، الأسرع</span></li>
            <li><Mail size={18} aria-hidden="true" /><span><strong>البريد الإلكتروني:</strong> {mail}</span></li>
          </ul>
          <p>يرجى ذكر <strong>رقم الطلب</strong> وسبب الإلغاء في رسالتك.</p>
        </>
      ),
    },
    {
      id: 'legal',
      title: '6. الإطار القانوني',
      body: (
        <p>
          تعمل هذه السياسة وفق أحكام <strong>{'قانون حماية الكارتيانيت الإسرائيلي (חוק הגנת הצרכן, תשמ"א-1981)'}</strong>
          {' '}و<strong>{'لوائح التجارة الإلكترونية الإسرائيلية (תקנות הגנת הצרכן (ביטול עסקה), תשע"א-2010)'}</strong>.
          في حال وجود أي نزاع، يحق لك التوجه إلى محكمة الصلح الإسرائيلية.
        </p>
      ),
    },
  ],
};

const EN = {
  lead: (
    <>
      Under Israeli Consumer Protection Law (1981), you have the right to cancel your order within <strong>14 days</strong> of receipt.
    </>
  ),
  sections: [
    {
      id: 'cancel',
      title: '1. Right to Cancel',
      body: (
        <ul>
          <li><strong>Before shipment:</strong> Full cancellation, no charges. Contact us immediately.</li>
          <li><strong>After receipt:</strong> Cancel within 14 days of delivery per Israeli law.</li>
          <li><strong>Defective or wrong item:</strong> Full refund with no time restrictions.</li>
        </ul>
      ),
    },
    {
      id: 'conditions',
      title: '2. Return Conditions',
      body: (
        <>
          <ul>
            <li>Product must be in original, unopened condition (food items)</li>
            <li>Contact must be made within 14 days of receipt</li>
            <li>Original order reference must be included</li>
          </ul>
          <p className="legal__note">
            <TriangleAlert size={18} aria-hidden="true" />
            <span><strong>Exception:</strong> Opened food products cannot be returned for health and food safety reasons, unless the product is defective.</span>
          </p>
        </>
      ),
    },
    {
      id: 'fees',
      title: '3. Cancellation Fees',
      body: (
        <ul>
          <li><strong>Before shipment:</strong> Completely free</li>
          <li><strong>After receipt (within 14 days):</strong> An administrative fee of up to 5% of the order value may apply per Israeli law</li>
          <li><strong>Defective or wrong item:</strong> Full refund, no fees</li>
        </ul>
      ),
    },
    {
      id: 'refund',
      title: '4. Refund Process',
      body: <p>Since payment is cash on delivery, refunds are issued in cash upon receiving the returned item. If direct refund isn&apos;t possible, we&apos;ll coordinate via WhatsApp to find a suitable method.</p>,
    },
    {
      id: 'how',
      title: '5. How to Cancel',
      body: (
        <>
          <p>To request a cancellation or return, contact us via:</p>
          <ul className="legal__contact">
            <li><MessageCircle size={18} aria-hidden="true" /><span><strong>WhatsApp:</strong> {whatsapp}, fastest</span></li>
            <li><Mail size={18} aria-hidden="true" /><span><strong>Email:</strong> {mail}</span></li>
          </ul>
          <p>Please include your <strong>order reference</strong> and reason for cancellation.</p>
        </>
      ),
    },
    {
      id: 'legal',
      title: '6. Legal Framework',
      body: (
        <p>
          This policy operates under the <strong>Israeli Consumer Protection Law (1981)</strong> and the <strong>Israeli Consumer Protection Regulations (Transaction Cancellation) 2010</strong>.
          In the event of a dispute, you may contact the Israeli Small Claims Court.
        </p>
      ),
    },
  ],
};

export default function ReturnPolicy() {
  const { lang, t, tr } = useLanguage();
  const doc = lang === 'ar' ? AR : EN;
  const textLang = lang === 'ar' ? 'ar' : 'en';
  const textDir = lang === 'he' ? 'ltr' : undefined;
  const title = tr('سياسة الإلغاء والاسترجاع', 'Return & Cancellation Policy', 'מדיניות ביטולים והחזרות');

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

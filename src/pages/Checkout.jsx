import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, doc, getDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { Banknote, CircleAlert, CircleCheck, LoaderCircle, Lock, MapPin, TicketPercent, X } from 'lucide-react';
import { calculateOrderTotals, isValidPhone } from '../utils/order';
import { productName } from '../utils/productName';
import { formatPrice } from '../utils/categories';
import '../styles/cart.css';

const NOTIFY_ORDER_URL = import.meta.env.VITE_NOTIFY_ORDER_URL;

function Field({ id, label, required, error, full, children }) {
  return (
    <div className={full ? 'field field--full' : 'field'}>
      <label htmlFor={id}>
        {label}
        {required && <span className="field__req" aria-hidden="true">*</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="field__error">
          <CircleAlert size={16} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function Money({ value, currency }) {
  return <span className="price">{formatPrice(value)}<small>{currency}</small></span>;
}

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const { t, tr, isRTL, lang } = useLanguage();
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null); // snapshot before cart is cleared
  const [form, setForm] = useState({ name: '', phone: '', city: '', district: '', street: '', building: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null); // { code, pct }
  const [promoError, setPromoError] = useState('');
  const [promoChecking, setPromoChecking] = useState(false);

  const { shipping, discount: discountAmt, total } = calculateOrderTotals(totalPrice, appliedPromo?.pct);

  const applyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoChecking(true);
    try {
      const snap = await getDoc(doc(db, 'promoCodes', code));
      if (snap.exists() && snap.data().active) {
        setAppliedPromo({ code, pct: snap.data().pct });
        setPromoError('');
        setPromoInput('');
      } else {
        setPromoError(t('promoInvalid'));
      }
    } catch {
      setPromoError(t('promoInvalid'));
    } finally {
      setPromoChecking(false);
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoError('');
    setPromoInput('');
  };

  const update = (field, val) => {
    setForm(f => ({ ...f, [field]: val }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = t('nameRequired');
    if (!form.phone.trim()) e.phone = t('phoneRequired');
    else if (!isValidPhone(form.phone)) e.phone = t('phoneInvalid');
    if (!form.city.trim()) e.city = t('cityRequired');
    if (!form.street.trim()) e.street = t('streetRequired');
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      toast.error(t('formError'), { style: { fontFamily: 'Cairo, sans-serif', direction: isRTL ? 'rtl' : 'ltr' } });
      return;
    }

    const sep = '━━━━━━━━━━━━━━━';
    const itemLines = items.map(item => [
      `• ${item.name} × ${item.quantity} — ₪${(item.price * item.quantity).toFixed(2)}`,
      item.imageUrl ? `  🖼️ ${item.imageUrl}` : '',
    ].filter(Boolean).join('\n')).join('\n');
    const shippingText = `₪${shipping.toFixed(2)}`;
    const addressParts = [form.city, form.district, form.street, form.building].filter(Boolean).join(', ');

    const msg = tr(
      [
        '🛒 طلب جديد - Lulu Tokki',
        sep,
        `👤 الاسم: ${form.name}`,
        `📱 التلفون: ${form.phone}`,
        `📍 العنوان: ${addressParts}`,
        form.notes.trim() ? `📝 ملاحظات: ${form.notes}` : '',
        sep,
        '🛍️ المنتجات:',
        itemLines,
        sep,
        `💰 المجموع الفرعي: ₪${totalPrice.toFixed(2)}`,
        appliedPromo ? `🎟️ كود الخصم (${appliedPromo.code} — ${appliedPromo.pct}%): -₪${discountAmt.toFixed(2)}` : '',
        `🚚 الشحن: ${shippingText}`,
        `✅ الإجمالي: ₪${total.toFixed(2)}`,
      ].filter(line => line !== '').join('\n'),
      [
        '🛒 New Order - Lulu Tokki',
        sep,
        `👤 Name: ${form.name}`,
        `📱 Phone: ${form.phone}`,
        `📍 Address: ${addressParts}`,
        form.notes.trim() ? `📝 Notes: ${form.notes}` : '',
        sep,
        '🛍️ Items:',
        itemLines,
        sep,
        `💰 Subtotal: ₪${totalPrice.toFixed(2)}`,
        appliedPromo ? `🎟️ Promo (${appliedPromo.code} — ${appliedPromo.pct}%): -₪${discountAmt.toFixed(2)}` : '',
        `🚚 Shipping: ${shippingText}`,
        `✅ Total: ₪${total.toFixed(2)}`,
      ].filter(line => line !== '').join('\n'),
      [
        '🛒 הזמנה חדשה - Lulu Tokki',
        sep,
        `👤 שם: ${form.name}`,
        `📱 טלפון: ${form.phone}`,
        `📍 כתובת: ${addressParts}`,
        form.notes.trim() ? `📝 הערות: ${form.notes}` : '',
        sep,
        '🛍️ מוצרים:',
        itemLines,
        sep,
        `💰 סכום ביניים: ₪${totalPrice.toFixed(2)}`,
        appliedPromo ? `🎟️ קוד הנחה (${appliedPromo.code} — ${appliedPromo.pct}%): -₪${discountAmt.toFixed(2)}` : '',
        `🚚 משלוח: ${shippingText}`,
        `✅ סה״כ: ₪${total.toFixed(2)}`,
      ].filter(line => line !== '').join('\n'),
    );

    // Reserve the tab while the submit event still has a user gesture.
    // Opening it after the Firestore await is commonly blocked as a popup.
    const whatsappWindow = window.open('', '_blank');
    if (whatsappWindow) whatsappWindow.opener = null;

    try {
      await addDoc(collection(db, 'orders'), {
        userId: user?.id || null,
        customerName: form.name,
        phone: form.phone,
        address: { city: form.city, district: form.district, street: form.street, building: form.building },
        notes: form.notes || '',
        items: items.map(({ id, name, emoji, imageUrl, price, quantity, variant }) => ({ id, name, emoji, imageUrl: imageUrl || null, price, quantity, variant: variant?.label || null })),
        subtotal: totalPrice,
        discount: discountAmt,
        promoCode: appliedPromo?.code || null,
        shipping,
        total,
        status: 'pending',
        date: new Date().toISOString(),
      });
    } catch (e) {
      whatsappWindow?.close();
      console.error('Failed to save order', e);
      toast.error(tr(
        'تعذر حفظ الطلب. لم يتم إرسال الطلب؛ يرجى المحاولة مرة أخرى.',
        'The order could not be saved. Nothing was submitted; please try again.',
        'לא ניתן היה לשמור את ההזמנה. ההזמנה לא נשלחה; נסו שוב.',
      ), { style: { fontFamily: 'Cairo, sans-serif', direction: isRTL ? 'rtl' : 'ltr' } });
      return;
    }

    let autoNotified = false;
    if (NOTIFY_ORDER_URL) {
      try {
        const notifyRes = await fetch(NOTIFY_ORDER_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: msg }),
        });
        autoNotified = notifyRes.ok;
      } catch {
        autoNotified = false;
      }
    }

    if (autoNotified) {
      // Order already delivered to the business WhatsApp automatically — no need
      // to send the customer's own WhatsApp anywhere.
      whatsappWindow?.close();
    } else {
      const whatsappUrl = `https://wa.me/972547639465?text=${encodeURIComponent(msg)}`;
      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        // Same-tab navigation is not subject to popup blocking.
        window.location.assign(whatsappUrl);
      }
    }
    setSubmittedOrder({
      items: [...items],
      subtotal: totalPrice,
      discountAmt,
      appliedPromo,
      shipping,
      total,
      form: { ...form },
      autoNotified,
    });
    setSubmitted(true);
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (items.length === 0 && !submitted) {
    return (
      <section className="section">
        <div className="container cart-empty">
          <h1>{t('emptyCartTitle')}</h1>
          <p>{t('emptyCartMsg')}</p>
          <Link to="/store" className="btn btn--primary">{t('backToStoreBtn')}</Link>
        </div>
      </section>
    );
  }

  const currency = t('currency');
  const vatNote = tr('السعر يشمل ضريبة القيمة المضافة', 'Price includes VAT', 'המחיר כולל מע״מ');
  const qtyLabel = tr('الكمية', 'Qty', 'כמות');

  const renderItems = (list) => (
    <ul className="co-items">
      {list.map(item => (
        <li key={item.id} className="co-item">
          <span className="co-item__thumb">
            {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span aria-hidden="true">{item.emoji}</span>}
          </span>
          <span className="co-item__text">
            <span className="co-item__name">{productName(item, lang)}</span>
            <span className="co-item__meta">
              {item.variant?.label && <span>{item.variant.label}</span>}
              <span>{qtyLabel}: {item.quantity}</span>
            </span>
          </span>
          <span className="co-item__sum">{formatPrice(item.price * item.quantity)} {currency}</span>
        </li>
      ))}
    </ul>
  );

  if (submitted && submittedOrder) {
    const o = submittedOrder;
    const addressParts = [o.form.city, o.form.district, o.form.street, o.form.building].filter(Boolean).join(', ');
    return (
      <section className="section section--tight" aria-labelledby="done-title">
        <div className="container co-done">
          <div className="co-done__head">
            <span className="co-done__mark"><CircleCheck size={36} aria-hidden="true" /></span>
            <h1 id="done-title">{t('orderSuccessTitle')}</h1>
            <p className="lead">
              {tr(
                <>شكراً لك يا <strong>{o.form.name}</strong>!</>,
                <>Thank you, <strong>{o.form.name}</strong>!</>,
                <>תודה רבה, <strong>{o.form.name}</strong>!</>,
              )}
            </p>
            <p className="co-done__status">
              {o.autoNotified
                ? tr(
                    'تم إرسال طلبك تلقائياً إلينا عبر واتساب. سنتواصل معك قريباً لتأكيد التفاصيل.',
                    "Your order was sent to us on WhatsApp automatically. We'll reach out shortly to confirm.",
                    'ההזמנה שלך נשלחה אלינו אוטומטית בוואטסאפ. ניצור איתך קשר בקרוב לאישור הפרטים.',
                  )
                : tr(
                    'تم فتح واتساب لإرسال طلبك. سنتواصل معك قريباً لتأكيد التفاصيل.',
                    "WhatsApp opened to send your order. We'll reach out shortly to confirm.",
                    'וואטסאפ נפתח לשליחת ההזמנה. ניצור איתך קשר בקרוב לאישור הפרטים.',
                  )}
            </p>
          </div>

          <div className="diecut co-receipt">
            <h2>{tr('ملخص طلبك', 'Your order summary', 'סיכום ההזמנה')}</h2>
            {renderItems(o.items)}
            <dl className="totals">
              <div className="totals__row">
                <dt>{t('subtotal')}</dt>
                <dd>{formatPrice(o.subtotal)} {currency}</dd>
              </div>
              {o.discountAmt > 0 && (
                <div className="totals__row totals__row--discount">
                  <dt>{t('discountLabel')} ({o.appliedPromo?.pct}%)</dt>
                  <dd>-{formatPrice(o.discountAmt)} {currency}</dd>
                </div>
              )}
              <div className="totals__row">
                <dt>{t('shippingLabel')}</dt>
                <dd>{formatPrice(o.shipping)} {currency}</dd>
              </div>
              <div className="totals__row totals__row--total">
                <dt>{t('totalLabel')}</dt>
                <dd><Money value={o.total} currency={currency} /></dd>
              </div>
            </dl>
            <p className="co-note">{vatNote}</p>
            <p className="co-receipt__address">
              <MapPin size={18} aria-hidden="true" />
              <span><strong>{tr('عنوان التوصيل:', 'Delivery to:', 'כתובת למשלוח:')}</strong> {addressParts}</span>
            </p>
          </div>

          <Link to="/store" className="btn btn--primary">{t('shopAgainBtn')}</Link>
        </div>
      </section>
    );
  }

  const a11y = (field) => ({
    id: `co-${field}`,
    name: field,
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `co-${field}-error` : undefined,
  });

  return (
    <section className="section section--tight" aria-labelledby="checkout-title">
      <div className="container">
        <header className="co-head">
          <Link to="/cart" className="textlink">{t('backToCartLink')}</Link>
          <h1 id="checkout-title">{t('checkoutTitle')}</h1>
        </header>

        <form className="co-layout" onSubmit={handleSubmit}>
          <div className="co-form">
            <p className="co-required">
              {tr('الحقول المعلّمة بـ * مطلوبة', 'Fields marked * are required', 'שדות המסומנים ב־* הם חובה')}
            </p>

            <fieldset className="co-section">
              <legend><h2 className="co-section__title">{t('personalInfoTitle')}</h2></legend>
              <div className="co-grid">
                <Field id="co-name" label={t('fullNameLabel')} required error={errors.name} full>
                  <input
                    className="co-input"
                    {...a11y('name')}
                    aria-required="true"
                    autoComplete="name"
                    value={form.name}
                    onChange={e => update('name', e.target.value)}
                    placeholder={t('namePlaceholder')}
                  />
                </Field>
                <Field id="co-phone" label={t('phoneLabel')} required error={errors.phone} full>
                  <input
                    className="co-input"
                    {...a11y('phone')}
                    aria-required="true"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={e => update('phone', e.target.value)}
                    placeholder={t('phonePlaceholder')}
                  />
                </Field>
              </div>
            </fieldset>

            <fieldset className="co-section">
              <legend><h2 className="co-section__title">{t('addressTitle')}</h2></legend>
              <div className="co-grid">
                <Field id="co-city" label={t('cityLabel')} required error={errors.city}>
                  <input
                    className="co-input"
                    {...a11y('city')}
                    aria-required="true"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={e => update('city', e.target.value)}
                    placeholder={t('cityPlaceholder')}
                  />
                </Field>
                <Field id="co-district" label={t('districtLabel')}>
                  <input
                    className="co-input"
                    {...a11y('district')}
                    value={form.district}
                    onChange={e => update('district', e.target.value)}
                    placeholder={t('districtPlaceholder')}
                  />
                </Field>
                <Field id="co-street" label={t('streetLabel')} required error={errors.street}>
                  <input
                    className="co-input"
                    {...a11y('street')}
                    aria-required="true"
                    autoComplete="address-line1"
                    value={form.street}
                    onChange={e => update('street', e.target.value)}
                    placeholder={t('streetPlaceholder')}
                  />
                </Field>
                <Field id="co-building" label={t('buildingLabel')}>
                  <input
                    className="co-input"
                    {...a11y('building')}
                    autoComplete="address-line2"
                    value={form.building}
                    onChange={e => update('building', e.target.value)}
                    placeholder={t('buildingPlaceholder')}
                  />
                </Field>
                <Field id="co-notes" label={t('notesLabel')} full>
                  <textarea
                    className="co-input co-input--area"
                    {...a11y('notes')}
                    rows={3}
                    value={form.notes}
                    onChange={e => update('notes', e.target.value)}
                    placeholder={t('notesPlaceholder')}
                  />
                </Field>
              </div>
            </fieldset>

            <section className="co-section" aria-labelledby="co-pay-title">
              <h2 id="co-pay-title" className="co-section__title">{t('paymentTitle')}</h2>
              <div className="co-pay">
                <Banknote size={24} aria-hidden="true" />
                <div>
                  <strong>{t('pmCod')}</strong>
                  <p>{t('pmCodDesc')}</p>
                </div>
              </div>
            </section>

            <fieldset className="co-section">
              <legend><h2 className="co-section__title">{t('discountLabel')}</h2></legend>
              {appliedPromo ? (
                <div className="co-promo-applied">
                  <TicketPercent size={20} aria-hidden="true" />
                  <span className="co-promo-applied__text">
                    <strong>{appliedPromo.code}</strong> {appliedPromo.pct}% {tr('خصم', 'off', 'הנחה')}
                  </span>
                  <button type="button" className="btn btn--sm" onClick={removePromo}>
                    <X size={16} aria-hidden="true" />
                    {t('removePromoBtn')}
                  </button>
                </div>
              ) : (
                <div className="field">
                  <label htmlFor="co-promo">{t('promoCodeLabel')}</label>
                  <div className="co-promo">
                    <input
                      id="co-promo"
                      name="promo"
                      className="co-input"
                      autoComplete="off"
                      value={promoInput}
                      onChange={e => { setPromoInput(e.target.value); setPromoError(''); }}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), applyPromo())}
                      placeholder={t('promoPlaceholder')}
                      aria-invalid={promoError ? true : undefined}
                      aria-describedby={promoError ? 'co-promo-error' : undefined}
                    />
                    <button type="button" className="btn btn--ink" onClick={applyPromo} disabled={promoChecking} aria-busy={promoChecking || undefined}>
                      {promoChecking && <LoaderCircle className="co-spin" size={18} aria-hidden="true" />}
                      {t('applyPromoBtn')}
                    </button>
                  </div>
                </div>
              )}
              {promoError && (
                <p id="co-promo-error" className="field__error" role="alert">
                  <CircleAlert size={16} aria-hidden="true" />
                  <span>{promoError}</span>
                </p>
              )}
            </fieldset>
          </div>

          <aside className="diecut co-summary" aria-labelledby="co-summary-title">
            <h2 id="co-summary-title">{t('orderSummaryTitle')}</h2>
            {renderItems(items)}
            <dl className="totals">
              <div className="totals__row">
                <dt>{t('subtotal')}</dt>
                <dd>{formatPrice(totalPrice)} {currency}</dd>
              </div>
              {discountAmt > 0 && (
                <div className="totals__row totals__row--discount">
                  <dt>{t('discountLabel')} ({appliedPromo.pct}%)</dt>
                  <dd>-{formatPrice(discountAmt)} {currency}</dd>
                </div>
              )}
              <div className="totals__row">
                <dt>{t('shippingLabel')}</dt>
                <dd>{formatPrice(shipping)} {currency}</dd>
              </div>
              <div className="totals__row totals__row--total">
                <dt>{t('totalLabel')}</dt>
                <dd><Money value={total} currency={currency} /></dd>
              </div>
            </dl>
            <p className="co-note">{vatNote}</p>
            <button type="submit" className="btn btn--primary btn--block">{t('confirmOrderBtn')}</button>
            <p className="co-secure">
              <Lock size={16} aria-hidden="true" />
              <span>{t('secureInfo')}</span>
            </p>
          </aside>
        </form>
      </div>
    </section>
  );
}

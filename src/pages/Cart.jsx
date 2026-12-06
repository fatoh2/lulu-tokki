import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { productName } from '../utils/productName';
import { calculateOrderTotals } from '../utils/order';
import { formatPrice } from '../utils/categories';
import '../styles/cart.css';

export default function Cart() {
  const { items, removeItem, updateQty, totalPrice, clearCart } = useCart();
  const { t, tr, lang } = useLanguage();

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="container cart-empty">
          <h1>{t('emptyCartTitle')}</h1>
          <p>{t('emptyCartMsg')}</p>
          <Link to="/store" className="btn btn--primary">{t('browseStore')}</Link>
        </div>
      </section>
    );
  }

  const { shipping, total } = calculateOrderTotals(totalPrice, 0);
  const itemsText = tr(
    `${items.length} ${items.length === 1 ? 'منتج' : 'منتجات'} في سلتك`,
    `${items.length} ${items.length === 1 ? 'item' : 'items'} in your cart`,
    `${items.length} ${items.length === 1 ? 'מוצר' : 'מוצרים'} בעגלה שלך`,
  );

  return (
    <section className="section section--tight" aria-labelledby="cart-title">
      <div className="container">
        <header className="cart-head">
          <div>
            <h1 id="cart-title">{t('cartTitle')}</h1>
            <p className="cart-head__count">{itemsText}</p>
          </div>
          <button type="button" className="btn btn--sm" onClick={clearCart}>
            <Trash2 size={18} aria-hidden="true" />
            {t('clearCart')}
          </button>
        </header>

        <div className="cart-layout">
          <ul className="cart-lines">
            {items.map(item => {
              const name = productName(item, lang);
              return (
                <li key={item.id} className="line">
                  <div className="line__thumb">
                    {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span aria-hidden="true">{item.emoji}</span>}
                  </div>
                  <div className="cart-line__body">
                    <Link to={`/product/${item.id}`} className="line__name">{name}</Link>
                    <div className="line__meta">
                      {item.variant?.label && <span>{item.variant.label}</span>}
                      <span>{formatPrice(item.price)} {t('currency')} {tr('للقطعة', 'each', 'ליחידה')}</span>
                    </div>
                    <div className="line__row">
                      <div className="stepper">
                        <button type="button" onClick={() => updateQty(item.id, item.quantity - 1)} aria-label={`${tr('إنقاص الكمية', 'Decrease quantity', 'הפחתת כמות')}: ${name}`}>
                          <Minus size={18} aria-hidden="true" />
                        </button>
                        <output aria-live="polite">{item.quantity}</output>
                        <button type="button" onClick={() => updateQty(item.id, item.quantity + 1)} aria-label={`${tr('زيادة الكمية', 'Increase quantity', 'הגדלת כמות')}: ${name}`}>
                          <Plus size={18} aria-hidden="true" />
                        </button>
                      </div>
                      <span className="price">{formatPrice(item.price * item.quantity)}<small>{t('currency')}</small></span>
                      <button type="button" className="icon-btn" onClick={() => removeItem(item.id)} aria-label={`${tr('إزالة', 'Remove', 'הסרה')}: ${name}`}>
                        <Trash2 size={20} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="diecut cart-summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">{t('orderSummaryTitle')}</h2>
            <dl className="totals">
              <div className="totals__row">
                <dt>{t('subtotal')}</dt>
                <dd>{formatPrice(totalPrice)} {t('currency')}</dd>
              </div>
              <div className="totals__row">
                <dt>{t('shippingFee')}</dt>
                <dd>{formatPrice(shipping)} {t('currency')}</dd>
              </div>
              <div className="totals__row totals__row--total">
                <dt>{t('totalLabel')}</dt>
                <dd><span className="price">{formatPrice(total)}<small>{t('currency')}</small></span></dd>
              </div>
            </dl>
            <p className="cart-summary__note">{t('feat4Desc')}</p>
            <Link to="/checkout" className="btn btn--primary btn--block">{t('checkoutBtn')}</Link>
            <Link to="/store" className="btn btn--block">{t('continueShoppingBtn')}</Link>
          </aside>
        </div>
      </div>
    </section>
  );
}

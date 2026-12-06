import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { productName } from '../utils/productName';
import { calculateOrderTotals } from '../utils/order';
import { formatPrice } from '../utils/categories';
import { setCartDrawer, useCartDrawerOpen } from './uiStore';

export default function CartDrawer() {
  const open = useCartDrawerOpen();
  const ref = useRef(null);
  const { items, updateQty, removeItem, totalItems, totalPrice } = useCart();
  const { t, tr, lang } = useLanguage();
  const { pathname } = useLocation();
  const { shipping, total } = calculateOrderTotals(totalPrice, 0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // leaving the page closes the drawer
  useEffect(() => { setCartDrawer(false); }, [pathname]);

  const close = () => setCartDrawer(false);

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-labelledby="drawer-title"
      onClose={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }}
    >
      <div className="drawer__head">
        <h2 id="drawer-title">{t('cartTitle')} <span className="visually-hidden">({totalItems})</span></h2>
        <button type="button" className="icon-btn" onClick={close} aria-label={tr('إغلاق', 'Close', 'סגירה')}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="drawer__empty">
          <h3>{t('emptyCartTitle')}</h3>
          <p>{t('emptyCartMsg')}</p>
          <Link to="/store" className="btn btn--primary" onClick={close}>{t('heroBrowse')}</Link>
        </div>
      ) : (
        <>
          <ul className="drawer__items">
            {items.map(item => {
              const name = productName(item, lang);
              return (
                <li key={item.id} className="line">
                  <div className="line__thumb">
                    {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span aria-hidden="true">{item.emoji}</span>}
                  </div>
                  <div>
                    <Link to={`/product/${item.id}`} className="line__name" onClick={close}>{name}</Link>
                    <div className="line__meta">
                      {item.variant?.label ? `${item.variant.label}, ` : ''}{formatPrice(item.price)} {t('currency')}
                    </div>
                    <div className="line__row">
                      <div className="stepper stepper--sm">
                        <button type="button" onClick={() => updateQty(item.id, item.quantity - 1)} aria-label={`${tr('إنقاص الكمية', 'Decrease quantity', 'הפחתת כמות')}: ${name}`}>
                          <Minus size={16} aria-hidden="true" />
                        </button>
                        <output aria-live="polite">{item.quantity}</output>
                        <button type="button" onClick={() => updateQty(item.id, item.quantity + 1)} aria-label={`${tr('زيادة الكمية', 'Increase quantity', 'הגדלת כמות')}: ${name}`}>
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                      <span className="price">{formatPrice(item.price * item.quantity)}<small>{t('currency')}</small></span>
                      <button type="button" className="icon-btn" onClick={() => removeItem(item.id)} aria-label={`${tr('إزالة', 'Remove', 'הסרה')}: ${name}`}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="drawer__foot">
            <div className="drawer__sum"><span>{t('subtotal')}</span><span>{formatPrice(totalPrice)} {t('currency')}</span></div>
            <div className="drawer__sum"><span>{t('shippingFee')}</span><span>{formatPrice(shipping)} {t('currency')}</span></div>
            <div className="drawer__sum"><strong>{t('totalLabel')}</strong><span className="price">{formatPrice(total)}<small>{t('currency')}</small></span></div>
            <p className="drawer__note">{t('feat4Desc')}</p>
            <Link to="/checkout" className="btn btn--primary btn--block" onClick={close}>{t('checkoutBtn')}</Link>
            <Link to="/cart" className="btn btn--block" onClick={close}>{t('viewCartBtn')}</Link>
          </div>
        </>
      )}
    </dialog>
  );
}

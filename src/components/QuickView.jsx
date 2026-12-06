import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Heart, Flame, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useWishlist } from '../context/WishlistContext';
import { productName } from '../utils/productName';
import { categoryLabel, formatPrice } from '../utils/categories';
import { useQuickView, closeQuickView, setCartDrawer } from './uiStore';

function variantPrice(product, v) {
  return v ? +(product.price * v.multiplier * (1 - (v.discountPct ?? 0) / 100)).toFixed(2) : product.price;
}

function QuickViewBody({ product }) {
  const { addItem } = useCart();
  const { t, tr, lang } = useLanguage();
  const { toggleWishlist, inWishlist } = useWishlist();
  const variants = product.variants ?? [];
  const [vi, setVi] = useState(0);
  const active = variants.length ? variants[vi] : null;
  const name = productName(product, lang);
  const outOfStock = !product.inStock || product.stock === 0;
  const wishlisted = inWishlist(product.id);
  const desc = product.description;

  const add = () => {
    addItem(product, active);
    closeQuickView();
    setCartDrawer(true);
  };

  return (
    <div className="qv__grid">
      <div className="diecut diecut--photo">
        <figure className={`photo${product.imageUrl ? '' : ' photo--emoji'}`}>
          {product.imageUrl ? <img src={product.imageUrl} alt={name} /> : <span aria-hidden="true">{product.emoji}</span>}
        </figure>
      </div>
      <div className="qv__info">
        <div className="pcard__meta">
          <span>{categoryLabel(product.category, t)}</span>
          {product.brand && <span>{product.brand}</span>}
          {product.heat > 0 && <span className="heat"><Flame size={14} aria-hidden="true" />{t('heatLabels')[product.heat]}</span>}
        </div>
        <h2 id="qv-title">{name}</h2>
        <span className="price">{formatPrice(variantPrice(product, active))}<small>{t('currency')}</small></span>
        {desc && <p className="qv__desc line-clamp-3">{desc}</p>}
        {variants.length > 0 && (
          <div className="chips" role="radiogroup" aria-label={tr('الحجم', 'Size', 'גודל')}>
            {variants.map((v, i) => (
              <button key={v.label} type="button" role="radio" aria-checked={i === vi} className="chip" onClick={() => setVi(i)}>
                {v.label}{v.discountPct ? ` (-${v.discountPct}%)` : ''}
              </button>
            ))}
          </div>
        )}
        <div className="qv__buy">
          <button type="button" className="btn btn--primary" onClick={add} disabled={outOfStock}>
            <ShoppingBag size={18} aria-hidden="true" />{outOfStock ? t('outOfStock') : t('addToCart')}
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--raised"
            aria-pressed={wishlisted}
            aria-label={wishlisted ? t('removeFromWishlist') : t('addToWishlist')}
            onClick={() => { if (toggleWishlist(product.id) === false) toast(t('loginToWishlistMsg')); }}
          >
            <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>
        <div className="qv__links">
          <Link to={`/product/${product.id}`} className="textlink" onClick={closeQuickView}>
            {tr('كل التفاصيل', 'Full details', 'כל הפרטים')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function QuickView() {
  const product = useQuickView();
  const ref = useRef(null);
  const { tr } = useLanguage();
  const { pathname } = useLocation();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (product && !d.open) d.showModal();
    if (!product && d.open) d.close();
  }, [product]);

  useEffect(() => { closeQuickView(); }, [pathname]);

  return (
    <dialog
      ref={ref}
      className="qv"
      aria-labelledby="qv-title"
      onClose={closeQuickView}
      onClick={e => { if (e.target === e.currentTarget) closeQuickView(); }}
    >
      <button type="button" className="icon-btn icon-btn--raised qv__close" onClick={closeQuickView} aria-label={tr('إغلاق', 'Close', 'סגירה')}>
        <X size={22} aria-hidden="true" />
      </button>
      {product && <QuickViewBody key={product.id} product={product} />}
    </dialog>
  );
}

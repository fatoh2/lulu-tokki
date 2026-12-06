import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Flame, Star, ShoppingBag, Heart, Share2, Minus, Plus, Check, Package, SearchX } from 'lucide-react';
import toast from 'react-hot-toast';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import { setCartDrawer } from '../components/uiStore';
import { productName } from '../utils/productName';
import { categoryLabel, formatPrice } from '../utils/categories';
import '../styles/product.css';

const RECENT_KEY = 'hanook-recently-viewed';

// the variant price formula: base price times the size multiplier, less the variant's discount
function variantPrice(product, v) {
  return v ? +(product.price * v.multiplier * (1 - (v.discountPct ?? 0) / 100)).toFixed(2) : product.price;
}

function ProductSpecs({ title, rows }) {
  return (
    <section className="pd__specs" aria-labelledby="pd-specs-title">
      <h2 id="pd-specs-title">{title}</h2>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label} className="pd__spec">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ProductView({ id }) {
  const navigate = useNavigate();
  const { products, loading } = useProducts();
  const { addItem, items, updateQty } = useCart();
  const { t, tr, isRTL, lang } = useLanguage();
  const { toggleWishlist, inWishlist } = useWishlist();
  const [qty, setQty] = useState(1);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const product = products.find(p => p.id === Number(id));

  const recentlyViewed = useMemo(() => {
    if (!product) return [];
    try {
      const ids = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
      return ids.filter(rid => rid !== product.id).slice(0, 6).map(rid => products.find(p => p.id === rid)).filter(Boolean);
    } catch { return []; }
  }, [product, products]);

  useEffect(() => {
    if (!product) return;
    try {
      const existing = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
      localStorage.setItem(RECENT_KEY, JSON.stringify([product.id, ...existing.filter(rid => rid !== product.id)].slice(0, 8)));
    } catch { /* localStorage unavailable */ }
  }, [product]);

  if (!product) {
    if (loading) {
      return (
        <div className="page-loader" role="status">
          <div className="spinner" aria-hidden="true" />
          <span className="visually-hidden">{tr('جارٍ التحميل', 'Loading', 'טוען')}</span>
        </div>
      );
    }
    return (
      <section className="section">
        <div className="container pd-missing">
          <SearchX size={48} aria-hidden="true" />
          <h1>{t('productNotFound')}</h1>
          <Link to="/store" className="btn btn--primary">{t('backToStoreBtn')}</Link>
        </div>
      </section>
    );
  }

  const name = productName(product, lang);
  const heatLabels = t('heatLabels');
  const inCart = items.find(i => i.id === product.id);
  const wishlisted = inWishlist(product.id);
  const outOfStock = !product.inStock || product.stock === 0;
  const lowStock = product.inStock && product.stock != null && product.stock > 0 && product.stock <= 5;
  const variants = product.variants ?? [];
  const activeVariant = variants.length > 0 ? variants[selectedVariantIdx] : null;
  const displayPrice = variantPrice(product, activeVariant);
  const description = product.longDescription || product.description;
  const tags = product.tags ?? [];

  // one tag on the photograph at most, the most useful one
  let photoTag = null;
  if (outOfStock) photoTag = { text: t('outOfStockBadge'), cls: 'tag--ink' };
  else if (product.isNew) photoTag = { text: t('badgeNew'), cls: '' };
  else if (product.isFeatured) photoTag = { text: t('badgeFeatured'), cls: 'tag--rose' };

  const handleAddToCart = () => {
    if (inCart) {
      updateQty(product.id, inCart.quantity + qty);
    } else {
      for (let i = 0; i < qty; i++) addItem(product, activeVariant);
    }
    setCartDrawer(true);
  };

  const handleWishlist = () => {
    if (toggleWishlist(product.id) === false) {
      toast(t('loginToWishlistMsg'), { icon: <Heart size={18} aria-hidden="true" /> });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
        // sharing refused for another reason: fall back to copying the link
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(tr('تم نسخ الرابط', 'Link copied', 'הקישור הועתק'));
    } catch { /* clipboard unavailable */ }
  };

  // radio group keys: arrows move the choice, mirrored in RTL
  const handleVariantKey = e => {
    const steps = { ArrowDown: 1, ArrowUp: -1, ArrowRight: isRTL ? -1 : 1, ArrowLeft: isRTL ? 1 : -1 };
    const step = steps[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (selectedVariantIdx + step + variants.length) % variants.length;
    setSelectedVariantIdx(next);
    e.currentTarget.querySelectorAll('[role="radio"]')[next]?.focus();
  };

  const addToCartLabel = tr(
    qty > 1 ? `أضف ${qty} قطع للسلة` : 'أضف للسلة',
    qty > 1 ? `Add ${qty} to cart` : 'Add to cart',
    qty > 1 ? `הוספת ${qty} לעגלה` : 'הוספה לעגלה',
  );

  const inCartText = tr(
    `${inCart?.quantity} في السلة`,
    `${inCart?.quantity} in cart`,
    `${inCart?.quantity} בעגלה`,
  );

  const heatLevelText = tr(
    `مستوى ${product.heat}/5`,
    `Level ${product.heat}/5`,
    `רמה ${product.heat}/5`,
  );

  const catName = categoryLabel(product.category, t);

  const relatedTitle = tr(
    `منتجات مشابهة في فئة ${catName}`,
    `Similar products in ${catName}`,
    `מוצרים דומים בקטגוריה ${catName}`,
  );

  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const specRows = [
    [t('specWeight'), product.weight],
    [t('specServings'), product.servings],
    [t('specOrigin'), product.origin],
    [t('specBrand'), product.brand],
    [t('specCategory'), catName],
    ...(product.heat > 0 ? [[t('specHeat'), `${heatLabels[product.heat]} (${product.heat}/5)`]] : []),
    [t('specAvailability'), product.inStock ? t('specAvailable') : t('specOutOfStock')],
  ].filter(([, value]) => value !== undefined && value !== null && value !== '');

  return (
    <>
      <div className="container pd-page">
        <nav className="crumbs" aria-label={tr('مسار التصفح', 'Breadcrumb', 'מיקום בחנות')}>
          <ol>
            <li><Link to="/store">{t('storeLink')}</Link></li>
            <li>
              <button type="button" onClick={() => navigate('/store', { state: { category: product.category } })}>
                {catName}
              </button>
            </li>
            <li><span className="crumbs__here" aria-current="page">{name}</span></li>
          </ol>
        </nav>

        <div className={`pd${outOfStock ? ' is-out' : ''}`}>
          <div className="pd__media">
            {photoTag && <span className={`tag ${photoTag.cls}`}>{photoTag.text}</span>}
            <div className="diecut diecut--photo">
              <figure className={`photo${product.imageUrl ? '' : ' photo--emoji'}`}>
                {product.imageUrl
                  ? <img src={product.imageUrl} alt={name} fetchPriority="high" />
                  : <span aria-hidden="true">{product.emoji}</span>}
              </figure>
            </div>
          </div>

          <div className="pd__buy">
            <div className="pd__head">
              <h1 className="pd__name">{name}</h1>
              {product.nameKo && <p className="pd__ko" lang="ko">{product.nameKo}</p>}
              <div className="pcard__meta">
                <span>{catName}</span>
                {product.heat > 0 && (
                  <span className="heat"><Flame size={16} aria-hidden="true" />{heatLabels[product.heat]}</span>
                )}
                {product.heat > 0 && <span>{heatLevelText}</span>}
                {product.reviews > 0 && (
                  <span className="rating">
                    <Star size={16} aria-hidden="true" />{product.rating} ({product.reviews} {t('reviewsLabel')})
                  </span>
                )}
              </div>
            </div>

            <div className="pd__pricing">
              <p className="price pd__price">{formatPrice(displayPrice)}<small>{t('currency')}</small></p>
              {activeVariant && activeVariant.discountPct > 0 && (
                <s className="pd__was">
                  <span className="visually-hidden">{tr('السعر قبل الخصم', 'Price before discount', 'מחיר לפני הנחה')} </span>
                  {formatPrice(product.price * activeVariant.multiplier)} {t('currency')}
                </s>
              )}
            </div>

            {variants.length > 0 && (
              <div className="pd__group">
                <span className="pd__label" id="pd-size-label">{tr('اختر الحجم', 'Choose size', 'בחרו גודל')}</span>
                <div className="chips" role="radiogroup" aria-labelledby="pd-size-label" onKeyDown={handleVariantKey}>
                  {variants.map((v, i) => {
                    const isActive = selectedVariantIdx === i;
                    return (
                      <button
                        key={v.label}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        tabIndex={isActive ? 0 : -1}
                        className="chip"
                        onClick={() => setSelectedVariantIdx(i)}
                      >
                        {v.label}
                        <span className="pd__chip-sub">{formatPrice(variantPrice(product, v))} {t('currency')}</span>
                        {v.discountPct > 0 && <span className="pd__chip-sub">-{v.discountPct}%</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {lowStock && (
              <p className="pd__note">
                <Package size={18} aria-hidden="true" />
                {tr(`بقي ${product.stock} قطعة فقط في المخزن`, `Only ${product.stock} left in stock`, `נותרו ${product.stock} פריטים בלבד במלאי`)}
              </p>
            )}

            {!outOfStock && (
              <div className="pd__qty">
                <span className="pd__label" id="pd-qty-label">{t('quantityLabel')}</span>
                <div className="stepper" role="group" aria-labelledby="pd-qty-label">
                  <button
                    type="button"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label={tr('إنقاص الكمية', 'Decrease quantity', 'הפחתת כמות')}
                  >
                    <Minus size={18} aria-hidden="true" />
                  </button>
                  <output aria-live="polite">{qty}</output>
                  <button
                    type="button"
                    onClick={() => setQty(q => q + 1)}
                    aria-label={tr('زيادة الكمية', 'Increase quantity', 'הגדלת כמות')}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>
                <span className="pd__total">
                  {tr('المجموع', 'Total', 'סה״כ')}
                  <span className="price">{formatPrice(displayPrice * qty)}<small>{t('currency')}</small></span>
                </span>
              </div>
            )}

            <div className="pd__actions">
              <button type="button" className="btn btn--primary" onClick={handleAddToCart} disabled={outOfStock}>
                <ShoppingBag size={20} aria-hidden="true" />
                {outOfStock ? t('unavailableBtn') : addToCartLabel}
              </button>
              <button
                type="button"
                className="icon-btn icon-btn--raised"
                aria-pressed={wishlisted}
                aria-label={wishlisted ? t('removeFromWishlist') : t('addToWishlist')}
                onClick={handleWishlist}
              >
                <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-btn icon-btn--raised"
                aria-label={tr('مشاركة', 'Share', 'שיתוף')}
                onClick={handleShare}
              >
                <Share2 size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="pd__cart">
              {inCart && (
                <span className="pd__incart"><Check size={18} aria-hidden="true" />{inCartText}</span>
              )}
              <Link to="/cart" className="textlink">{t('viewCartBtn')}</Link>
            </div>

            {description && <p className="pd__desc">{description}</p>}

            {tags.length > 0 && (
              <ul className="pd__tags" aria-label={tr('وسوم', 'Tags', 'תגיות')}>
                {tags.map(tag => <li key={tag}>{tag}</li>)}
              </ul>
            )}
          </div>

          <ProductSpecs title={t('specsTitle')} rows={specRows} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="section pd-related" aria-labelledby="pd-related-title">
          <div className="container">
            <div className="section-head">
              <h2 id="pd-related-title">{relatedTitle}</h2>
              <Link to="/store" className="textlink">{t('viewAllLink')}</Link>
            </div>
            <div className="grid-products">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {recentlyViewed.length > 0 && (
        <section className="section section--tight" aria-labelledby="pd-recent-title">
          <div className="container section-head">
            <h2 id="pd-recent-title">{tr('شاهدتها مؤخراً', 'Recently viewed', 'נצפו לאחרונה')}</h2>
          </div>
          <div className="rail-wrap container">
            <ul className="rail" tabIndex={0} aria-labelledby="pd-recent-title">
              {recentlyViewed.map((p, i) => <li key={p.id}><ProductCard product={p} index={i} /></li>)}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  // keyed by id so quantity and size reset when moving between products
  return <ProductView key={id} id={id} />;
}

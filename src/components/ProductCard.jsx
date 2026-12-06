import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, Flame, Star, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useWishlist } from '../context/WishlistContext';
import { productName } from '../utils/productName';
import { categoryLabel, formatPrice } from '../utils/categories';
import { useReveal } from '../hooks/useReveal';
import { openQuickView } from './uiStore';

export default function ProductCard({ product, index = 0 }) {
  const { addItem, items, updateQty } = useCart();
  const { t, tr, lang } = useLanguage();
  const { toggleWishlist, inWishlist } = useWishlist();
  const ref = useRef(null);
  useReveal(ref);

  const name = productName(product, lang);
  const qty = items.find(i => i.id === product.id)?.quantity ?? 0;
  const wishlisted = inWishlist(product.id);
  const outOfStock = !product.inStock || product.stock === 0;
  const lowStock = product.inStock && product.stock != null && product.stock > 0 && product.stock <= 5;
  const heatLabels = t('heatLabels');
  const raw = (product.description || '').trim();
  const desc = raw.length > 80 ? `${raw.slice(0, 78).trimEnd()}…` : raw;

  // one tag at most, the most useful one
  let tag = null;
  if (outOfStock) tag = { text: t('badgeOutOfStock'), cls: 'tag--ink' };
  else if (lowStock) tag = { text: tr(`بقي ${product.stock} فقط`, `Only ${product.stock} left`, `נשארו ${product.stock} בלבד`), cls: 'tag--rose' };
  else if (product.isNew) tag = { text: t('badgeNew'), cls: '' };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    if (added === false) toast(t('loginToWishlistMsg'), { icon: <Heart size={18} aria-hidden="true" /> });
  };

  // the card adds in place; the stepper takes over once the snack is in the cart
  const atMax = product.stock != null && product.stock > 0 && qty >= product.stock;

  return (
    <article ref={ref} className={`pcard${outOfStock ? ' is-out' : ''}`} data-reveal style={{ '--i': index % 4 }}>
      <div className="pcard__frame">
        {tag && <span className={`tag pcard__tag ${tag.cls}`}>{tag.text}</span>}
        <div className="diecut diecut--photo">
          <figure className={`photo${product.imageUrl ? '' : ' photo--emoji'}`}>
            {product.imageUrl
              ? <img src={product.imageUrl} alt="" loading="lazy" decoding="async" />
              : <span aria-hidden="true">{product.emoji}</span>}
          </figure>
        </div>
        <div className="pcard__actions">
          <button
            type="button"
            className="icon-btn icon-btn--raised"
            aria-pressed={wishlisted}
            aria-label={`${wishlisted ? t('removeFromWishlist') : t('addToWishlist')}: ${name}`}
            onClick={handleWishlist}
          >
            <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--raised"
            aria-label={`${tr('نظرة سريعة', 'Quick view', 'הצצה מהירה')}: ${name}`}
            onClick={() => openQuickView(product)}
          >
            <Eye size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="pcard__body">
        <h3 className="pcard__title line-clamp-2">
          <Link to={`/product/${product.id}`}>{name}</Link>
        </h3>
        <div className="pcard__meta">
          <span>{categoryLabel(product.category, t)}</span>
          {product.brand && <span>{product.brand}</span>}
          {product.heat > 0 && (
            <span className="heat"><Flame size={14} aria-hidden="true" />{heatLabels[product.heat]}</span>
          )}
          {product.reviews > 0 && (
            <span className="rating"><Star size={14} aria-hidden="true" />{product.rating} ({product.reviews})</span>
          )}
        </div>
        {desc && <p className="pcard__desc">{desc}</p>}
        <div className="pcard__foot">
          <span className="price">{formatPrice(product.price)}<small>{t('currency')}</small></span>
          {qty > 0 ? (
            <div className="stepper pcard__stepper" role="group" aria-label={`${t('inCart')}: ${name}`}>
              <button
                type="button"
                onClick={() => updateQty(product.id, qty - 1)}
                aria-label={`${qty === 1 ? tr('إزالة من السلة', 'Remove from cart', 'הסרה מהסל') : tr('إنقاص الكمية', 'Decrease quantity', 'הפחתת כמות')}: ${name}`}
              >
                {qty === 1 ? <Trash2 size={18} aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}
              </button>
              <output aria-live="polite">{qty}</output>
              <button
                type="button"
                onClick={() => updateQty(product.id, qty + 1)}
                disabled={atMax}
                aria-label={`${tr('زيادة الكمية', 'Increase quantity', 'הגדלת כמות')}: ${name}`}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => addItem(product)}
              disabled={outOfStock}
              aria-label={`${outOfStock ? t('outOfStock') : t('addToCart')}: ${name}`}
            >
              {outOfStock ? t('outOfStock') : <><ShoppingBag size={16} aria-hidden="true" />{t('addToCart')}</>}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

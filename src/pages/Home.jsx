import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Flame, ShoppingBag, Eye, ChevronLeft, ChevronRight, BadgeCheck, Truck, Banknote, RotateCcw, Receipt } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import CategoryIcon from '../components/CategoryIcon';
import Logo from '../components/Logo';
import { setCartDrawer, openQuickView } from '../components/uiStore';
import { productName } from '../utils/productName';
import { CATEGORIES, categoryLabel, formatPrice } from '../utils/categories';

const FILLS = ['fill--rose', '', 'fill--gold', 'fill--ink', '', 'fill--gold', 'fill--rose'];

function Thumb({ p, className }) {
  return (
    <span className={className}>
      {p.imageUrl ? <img src={p.imageUrl} alt="" loading="lazy" /> : <span aria-hidden="true">{p.emoji}</span>}
    </span>
  );
}

/* ── The Counter: the featured snack's buy box is the hero's picture ── */
function Hero({ picks, loading, heroRef }) {
  const { t, tr, lang } = useLanguage();
  const { addItem } = useCart();
  const [sel, setSel] = useState(0);
  const p = picks[sel] || picks[0];
  const outOfStock = p && (!p.inStock || p.stock === 0);

  return (
    <section className="hero is-entering" ref={heroRef} aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="hero__mark" style={{ '--i': 0 }} aria-hidden="true"><Logo size={176} /></span>
          <h1 id="hero-title" style={{ '--i': 0 }}>{t('heroTitle')}</h1>
          <p className="lead" style={{ '--i': 1 }}>{t('heroSubtitle')}</p>
          <div className="buybox__row" style={{ '--i': 2 }}>
            <Link to="/store" className="btn btn--primary">{t('heroShopNow')}</Link>
            <a href="#categories" className="textlink">{t('categoriesTitle')}</a>
          </div>
          {picks.length > 1 && (
            <div className="hero__picks" style={{ '--i': 3 }}>
              <span id="picks-label">{tr('اختياراتنا', 'Our picks', 'הבחירות שלנו')}</span>
              <div className="chips" role="group" aria-labelledby="picks-label">
                {picks.map((x, i) => (
                  <button key={x.id} type="button" className="pick" aria-pressed={i === sel} onClick={() => setSel(i)}>
                    {x.imageUrl ? <img src={x.imageUrl} alt="" /> : <span className="pick__emoji" aria-hidden="true">{x.emoji}</span>}
                    <span className="pick__text"><span className="pick__name">{productName(x, lang)}</span><span className="pick__meta">{x.heat > 0 ? t('heatLabels')[x.heat] : (x.brand || categoryLabel(x.category, t))}</span></span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {loading || !p ? (
          <div className="diecut buybox buybox__skeleton" aria-hidden="true" />
        ) : (
          <div className="diecut buybox" style={{ '--i': 2 }} aria-live="polite">
            <div className="buybox__photo">
              {p.isFeatured && <span className="tag">{t('badgeFeatured')}</span>}
              <div className="diecut diecut--photo">
                <figure className={`photo${p.imageUrl ? '' : ' photo--emoji'}`}>
                  {p.imageUrl ? <img src={p.imageUrl} alt={productName(p, lang)} fetchPriority="high" /> : <span aria-hidden="true">{p.emoji}</span>}
                </figure>
              </div>
            </div>
            <div className="buybox__info">
              <div className="pcard__meta">
                <span>{categoryLabel(p.category, t)}</span>
                {p.brand && <span>{p.brand}</span>}
                {p.heat > 0 && <span className="heat"><Flame size={14} aria-hidden="true" />{t('heatLabels')[p.heat]}</span>}
              </div>
              <h2 className="buybox__name"><Link to={`/product/${p.id}`}>{productName(p, lang)}</Link></h2>
              <span className="price buybox__price">{formatPrice(p.price)}<small>{t('currency')}</small></span>
              <div className="buybox__row">
                <button type="button" className="btn btn--primary" disabled={outOfStock} onClick={() => { addItem(p); setCartDrawer(true); }}>
                  <ShoppingBag size={18} aria-hidden="true" />{outOfStock ? t('outOfStock') : t('addToCart')}
                </button>
                <button type="button" className="icon-btn icon-btn--raised" onClick={() => openQuickView(p)} aria-label={tr('نظرة سريعة', 'Quick view', 'הצצה מהירה')}>
                  <Eye size={20} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ── The heat ladder: one pinned chapter, the meter follows the rung in view ── */
function HeatLadder({ products }) {
  const { t, tr, lang } = useLanguage();
  const heatLabels = t('heatLabels');
  const levels = useMemo(() => [1, 2, 3, 4, 5]
    .map(level => ({ level, items: products.filter(p => p.heat === level) }))
    .filter(l => l.items.length > 0), [products]);
  const [active, setActive] = useState(levels[0]?.level ?? 1);
  const stepsRef = useRef(null);

  useEffect(() => {
    const root = stepsRef.current;
    if (!root) return;
    // the rung whose top has passed the middle of the screen is the active level
    let frame = 0;
    const pick = () => {
      frame = 0;
      const line = window.innerHeight * 0.55;
      let current = null;
      root.querySelectorAll('[data-level]').forEach(el => {
        if (el.getBoundingClientRect().top < line) current = Number(el.dataset.level);
      });
      if (current == null) current = levels[0]?.level ?? 1;
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(pick); };
    pick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [levels]);

  if (levels.length < 2) return null;

  return (
    <section className="section ladder" aria-labelledby="ladder-title">
      <div className="container">
        <div className="section-head">
          <h2 id="ladder-title">{tr('سلّم الحرارة', 'The heat ladder', 'סולם החריפות')}</h2>
          <p className="lead">{tr('من خفيف إلى ناري. اختر قدر ما تتحمل.', 'From mild to fire. Pick how much you can take.', 'מעדין ועד לוהט. בחרו כמה אתם מסוגלים.')}</p>
        </div>
        <div className="ladder__grid">
          <div className="ladder__pin">
            <div className="fill fill--rose ladder__meter" aria-hidden="true">
              <span className="ladder__level">{active}<small>/5</small></span>
              <span className="ladder__label">{heatLabels[active]}</span>
              <span className="ladder__flames">
                {[1, 2, 3, 4, 5].map(n => <Flame key={n} className={n <= active ? 'is-on' : ''} />)}
              </span>
            </div>
          </div>
          <ol className="ladder__steps" ref={stepsRef}>
            {levels.map(({ level, items }) => (
              <li key={level} className="ladder__step" data-level={level}>
                <div className="ladder__head"><h3>{heatLabels[level]}</h3><span className="price">{level}/5</span></div>
                <ul className="mini-list">
                  {items.slice(0, 4).map(p => (
                    <li key={p.id}>
                      <Link to={`/product/${p.id}`} className="mini">
                        <Thumb p={p} className="mini__thumb" />
                        <span>
                          <span className="mini__name line-clamp-2">{productName(p, lang)}</span>
                          <span className="price">{formatPrice(p.price)}<small>{t('currency')}</small></span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ── New arrivals on a rail ── */
function Rail({ items }) {
  const { tr, isRTL } = useLanguage();
  const ref = useRef(null);
  const step = dir => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * (isRTL ? -1 : 1) * el.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <section className="section section--tight" aria-labelledby="rail-title">
      <div className="container section-head">
        <h2 id="rail-title">{tr('وصل حديثاً', 'Just in', 'הגיעו עכשיו')}</h2>
        <div className="rail-nav">
          <button type="button" className="icon-btn icon-btn--raised" onClick={() => step(-1)} aria-label={tr('السابق', 'Previous', 'הקודם')}>
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button type="button" className="icon-btn icon-btn--raised" onClick={() => step(1)} aria-label={tr('التالي', 'Next', 'הבא')}>
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="rail-wrap container">
        <ul className="rail" ref={ref} tabIndex={0} aria-label={tr('وصل حديثاً', 'Just in', 'הגיעו עכשיו')}>
          {items.map((p, i) => <li key={p.id}><ProductCard product={p} index={i} /></li>)}
        </ul>
      </div>
    </section>
  );
}

/* ── The sticky buy bar: the cart once it has something, the featured snack until then ── */
function BuyBar({ shown, featured }) {
  const { t, lang } = useLanguage();
  const { totalItems, totalPrice, addItem } = useCart();
  const hasCart = totalItems > 0;
  if (!hasCart && !featured) return null;
  return (
    <div className={`buybar${shown ? ' is-shown' : ''}`} aria-hidden={!shown} inert={!shown}>
      <div className="container">
        <div className="buybar__info">
          {hasCart ? (
            <>
              <ShoppingBag size={22} aria-hidden="true" />
              <span className="buybar__name">{t('cartTitle')}: {totalItems}</span>
              <span className="price">{formatPrice(totalPrice)}<small>{t('currency')}</small></span>
            </>
          ) : (
            <>
              <span className="buybar__name">{productName(featured, lang)}</span>
              <span className="price">{formatPrice(featured.price)}<small>{t('currency')}</small></span>
            </>
          )}
        </div>
        <div className="buybar__actions">
          {hasCart ? (
            <>
              <button type="button" className="btn btn--sm btn--ghost-sm" onClick={() => setCartDrawer(true)}>{t('viewCartBtn')}</button>
              <Link to="/checkout" className="btn btn--primary btn--sm">{t('checkoutBtn')}</Link>
            </>
          ) : (
            <button type="button" className="btn btn--primary btn--sm" onClick={() => { addItem(featured); setCartDrawer(true); }}>
              <ShoppingBag size={16} aria-hidden="true" />{t('addToCart')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { products, loading } = useProducts();
  const { t, tr } = useLanguage();
  const heroRef = useRef(null);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const inStock = p => p.inStock && p.stock !== 0;
  const picks = useMemo(() => {
    const featured = products.filter(p => p.isFeatured && p.imageUrl && inStock(p));
    const pool = featured.length ? featured : products.filter(p => p.imageUrl && inStock(p));
    return pool.slice(0, 4);
  }, [products]);
  const mostBought = useMemo(() => [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 8), [products]);
  const newOnes = useMemo(() => products.filter(p => p.isNew), [products]);
  const cats = useMemo(() => CATEGORIES
    .map(c => {
      const inCat = products.filter(p => p.category === c.key);
      return { ...c, count: inCat.length, shots: inCat.filter(p => p.imageUrl).slice(0, 3) };
    })
    .filter(c => c.count > 0)
    .sort((a, b) => b.count - a.count), [products]);

  return (
    <>
      <Hero picks={picks} loading={loading} heroRef={heroRef} />

      {cats.length > 0 && (
        <section className="section section--tight" id="categories" aria-labelledby="cats-title">
          <div className="container">
            <div className="section-head">
              <h2 id="cats-title">{t('categoriesTitle')}</h2>
            </div>
            <div className="bento">
              {cats.map((c, i) => (
                <Link key={c.key} to={`/category/${encodeURIComponent(c.key)}`} className={`fill ${FILLS[i % FILLS.length]}`}>
                  <span className="fill__badge"><CategoryIcon type={c.icon} size={28} /></span>
                  <span className="fill__text">
                    {i === 0 && <span className="fill__figure" aria-hidden="true">{c.count}</span>}
                    <span className="fill__name">{t(c.tKey)}</span>
                    <span className="fill__count">{c.count} {t('catItems')}</span>
                  </span>
                  {c.shots.length > 0 && (
                    <span className="fill__stack" aria-hidden="true">
                      {c.shots.slice(0, i === 0 ? 3 : 2).map((p, j) => (
                        <span key={p.id} className="fill__sticker" style={{ '--j': j }}>
                          <img src={p.imageUrl} alt="" loading="lazy" decoding="async" />
                        </span>
                      ))}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {mostBought.length > 0 && (
        <section className="section" aria-labelledby="best-title">
          <div className="container">
            <div className="section-head">
              <h2 id="best-title">{t('mostBoughtTitle')}</h2>
              <p className="lead">
                {t('mostBoughtSubtitle')}. <Link to="/store" className="textlink">{t('viewAllProducts')}</Link>
              </p>
            </div>
            <div className="grid-products">
              {mostBought.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      <HeatLadder products={products} />

      {newOnes.length >= 5 && <Rail items={newOnes.slice(0, 12)} />}

      <section className="section" aria-labelledby="facts-title">
        <div className="container facts">
          <h2 id="facts-title">{tr('قبل أن تطلب', 'Before you order', 'לפני שמזמינים')}</h2>
          <dl>
            <div className="facts__row"><dt><BadgeCheck size={28} aria-hidden="true" />{t('feat2Title')}</dt><dd>{t('feat2Desc')}</dd></div>
            <div className="facts__row"><dt><Truck size={28} aria-hidden="true" />{t('feat3Title')}</dt><dd>{t('feat3Desc')}</dd></div>
            <div className="facts__row"><dt><Banknote size={28} aria-hidden="true" />{t('feat4Title')}</dt><dd>{t('feat4Desc')}</dd></div>
            <div className="facts__row"><dt><RotateCcw size={28} aria-hidden="true" />{tr('الإرجاع', 'Returns', 'החזרות')}</dt><dd><Link to="/returns" className="textlink">{tr('سياسة الإرجاع', 'Return Policy', 'מדיניות החזרות')}</Link></dd></div>
            <div className="facts__row"><dt><Receipt size={28} aria-hidden="true" />{tr('الأسعار', 'Prices', 'מחירים')}</dt><dd>{tr('جميع الأسعار تشمل ضريبة القيمة المضافة', 'All prices include VAT', 'כל המחירים כוללים מע״מ')}</dd></div>
          </dl>
        </div>
      </section>

      <BuyBar shown={pastHero} featured={picks[0]} />
    </>
  );
}

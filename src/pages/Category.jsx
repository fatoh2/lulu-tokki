import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useLanguage } from '../context/LanguageContext';
import ProductCard from '../components/ProductCard';
import CategoryIcon from '../components/CategoryIcon';
import { CATEGORIES, categoryLabel } from '../utils/categories';
import '../styles/catalog.css';
import '../styles/category.css';

// each category's hero is one die-cut fill, coloured by its place in the list
const FILLS = ['fill--rose', 'fill--gold', 'fill--ink'];

export default function Category() {
  const { category } = useParams();
  const decoded = decodeURIComponent(category);
  const { products, loading } = useProducts();
  const { t, tr } = useLanguage();

  const [sort, setSort] = useState('featured');
  const [onlyInStock, setOnlyInStock] = useState(false);

  const catIndex = CATEGORIES.findIndex(c => c.key === decoded);
  const icon = catIndex >= 0 ? CATEGORIES[catIndex].icon : 'all';
  const fill = FILLS[Math.max(catIndex, 0) % FILLS.length];
  const name = categoryLabel(decoded, t);

  const sortOptions = [
    { value: 'featured', label: t('sortFeatured') },
    { value: 'price-asc', label: t('sortPriceAsc') },
    { value: 'price-desc', label: t('sortPriceDesc') },
    { value: 'rating', label: t('sortRating') },
    { value: 'name', label: t('sortName') },
  ];

  const sorted = useMemo(() => {
    let result = products.filter(p => p.category === decoded);
    if (onlyInStock) result = result.filter(p => p.inStock);
    switch (sort) {
      case 'price-asc':  result = [...result].sort((a, b) => a.price - b.price); break;
      case 'price-desc': result = [...result].sort((a, b) => b.price - a.price); break;
      case 'rating':     result = [...result].sort((a, b) => b.rating - a.rating); break;
      case 'name':       result = [...result].sort((a, b) => a.name.localeCompare(b.name, 'ar')); break;
      default:           result = [...result].sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }
    return result;
  }, [products, decoded, sort, onlyInStock]);

  const allCount = products.filter(p => p.category === decoded).length;

  return (
    <div className="container category-page">

      {/* Breadcrumbs */}
      <nav className="category-crumbs" aria-label={tr('مسار التنقل', 'Breadcrumb', 'מסלול ניווט')}>
        <ol>
          <li><Link to="/" className="textlink">{tr('الرئيسية', 'Home', 'בית')}</Link></li>
          <li><Link to="/store" className="textlink">{t('navStore')}</Link></li>
          <li aria-current="page">{name}</li>
        </ol>
      </nav>

      {/* Category hero: one die-cut fill */}
      <header className={`fill ${fill} category-hero`}>
        <div className="category-hero__copy">
          <h1>{name}</h1>
          <p className="category-hero__line">
            {tr('منتجات كورية أصيلة', 'Authentic Korean products', 'מוצרים קוריאניים אותנטיים')}
          </p>
          <p className="category-hero__count">
            <span className="category-hero__figure">{allCount}</span> {t('productsLabel')}
          </p>
        </div>
        <div className="category-hero__icon">
          <CategoryIcon type={icon} size={96} />
        </div>
      </header>

      {/* Toolbar */}
      <div className="store-toolbar">
        <p className="store-count" aria-live="polite">
          <span><strong>{sorted.length}</strong> {t('productsLabel')}</span>
        </p>
        <div className="store-tools">
          <label className="store-switch">
            <input
              type="checkbox"
              role="switch"
              checked={onlyInStock}
              onChange={e => setOnlyInStock(e.target.checked)}
            />
            <span className="store-switch__track" aria-hidden="true" />
            <span>{t('inStockOnly')}</span>
          </label>
          <div className="store-sort">
            <label htmlFor="category-sort">{tr('ترتيب حسب', 'Sort by', 'מיון לפי')}</label>
            <div className="store-sort__field">
              <select id="category-sort" value={sort} onChange={e => setSort(e.target.value)}>
                {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* Other categories */}
      <nav className="category-others" aria-label={tr('فئات أخرى', 'Other categories', 'קטגוריות נוספות')}>
        <ul className="chips">
          {CATEGORIES.filter(c => c.key !== decoded).map(c => (
            <li key={c.key}>
              <Link to={`/category/${encodeURIComponent(c.key)}`} className="chip">
                <CategoryIcon type={c.icon} size={20} />
                {t(c.tKey)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Products */}
      {loading && products.length === 0 ? (
        <div className="page-loader" role="status">
          <div className="spinner" aria-hidden="true" />
          <span className="visually-hidden">{tr('جارٍ التحميل', 'Loading', 'טוען')}</span>
        </div>
      ) : sorted.length === 0 ? (
        <div className="store-empty">
          <h2>{tr('لا توجد منتجات متاحة', 'No products available', 'אין מוצרים זמינים')}</h2>
          <p>
            {tr(
              'جرّب فئة أخرى أو تصفح المتجر كله.',
              'Try another category or browse the whole store.',
              'נסו קטגוריה אחרת או עיינו בכל החנות.'
            )}
          </p>
          <Link to="/store" className="btn btn--primary">{t('browseStore')}</Link>
        </div>
      ) : (
        <div className="grid-products">
          {sorted.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}

import { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, X, SlidersHorizontal, ChevronDown, Star, RotateCcw } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useLanguage } from '../context/LanguageContext';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import '../styles/catalog.css';

const CATEGORIES = ['الكل', 'رامن', 'رقائق', 'حلوى', 'مشروبات', 'بسكويت', 'كاندي', 'مجّات'];
const PAGE_SIZE = 20;

export default function Catalog() {
  const { products, loading } = useProducts();
  const { t, tr } = useLanguage();
  const location = useLocation();

  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get('q') || '');
  const [prevQuery, setPrevQuery] = useState(location.search);
  if (location.search !== prevQuery) {
    setPrevQuery(location.search);
    setSearch(new URLSearchParams(location.search).get('q') || '');
  }
  const [category, setCategory] = useState(location.state?.category || 'الكل');
  const [maxPrice, setMaxPrice] = useState(null);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  const sortOptions = [
    { value: 'featured', label: t('sortFeatured') },
    { value: 'price-asc', label: t('sortPriceAsc') },
    { value: 'price-desc', label: t('sortPriceDesc') },
    { value: 'rating', label: t('sortRating') },
    { value: 'name', label: t('sortName') },
  ];

  const catLabel = (cat) => ({
    'الكل': t('catAll'), 'رامن': t('catRamen'), 'رقائق': t('catChips'),
    'حلوى': t('catCandy'), 'مشروبات': t('catDrinks'), 'بسكويت': t('catBiscuits'),
    'كاندي': t('catKandy'), 'مجّات': t('catMugs'),
  })[cat] ?? cat;

  const maxPriceInData = Math.ceil(Math.max(...products.map(p => p.price))) + 1;
  const effectiveMax = maxPrice ?? maxPriceInData;

  // Reset to the first page whenever the active filters change.
  const filterKey = JSON.stringify([search, category, maxPrice, onlyInStock, minRating, sort]);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const filtered = useMemo(() => {
    let result = [...products];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(p =>
        (p.nameAr || p.name || '').toLowerCase().includes(q) ||
        (p.nameKo || '').toLowerCase().includes(q) ||
        (p.nameEn || '').toLowerCase().includes(q) ||
        (p.nameHe || '').toLowerCase().includes(q) ||
        (p.name || '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    }
    if (category !== 'الكل') result = result.filter(p => p.category === category);
    result = result.filter(p => p.price <= effectiveMax);
    if (onlyInStock) result = result.filter(p => p.inStock);
    if (minRating > 0) result = result.filter(p => p.rating >= minRating);
    switch (sort) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name, 'ar')); break;
      default: result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }
    return result;
  }, [products, search, category, effectiveMax, onlyInStock, minRating, sort]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeFiltersCount = [
    category !== 'الكل',
    maxPrice !== null && maxPrice < maxPriceInData,
    onlyInStock,
    minRating > 0,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setCategory('الكل');
    setMaxPrice(null);
    setOnlyInStock(false);
    setMinRating(0);
  };

  const goToPage = (p) => {
    setPage(p);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="container store-page">

      {/* Head */}
      <header className="section-head store-head">
        <h1>{t('catalogHeroTitle')}</h1>
        <p className="lead">
          {tr(
            'ابحث بالاسم أو العلامة التجارية، واختر الفئة، ورتّب كما تحب.',
            'Search by name or brand, pick a category and sort the way you like.',
            'חפשו לפי שם או מותג, בחרו קטגוריה ומיינו כרצונכם.'
          )}
        </p>
      </header>

      {/* Search */}
      <div className="search store-search" role="search">
        <label htmlFor="catalog-search" className="visually-hidden">{tr('ابحث في المتجر', 'Search the store', 'חיפוש בחנות')}</label>
        <div className="search__field">
          <Search size={20} aria-hidden="true" />
          <input
            id="catalog-search"
            type="search"
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoComplete="off"
          />
          {search && (
            <button type="button" className="icon-btn" onClick={() => setSearch('')} aria-label={tr('مسح البحث', 'Clear search', 'ניקוי החיפוש')}>
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Category chips */}
      <div className="chips store-cats" role="group" aria-label={tr('الفئات', 'Categories', 'קטגוריות')}>
        {CATEGORIES.map(cat => (
          <button key={cat} type="button" className="chip" aria-pressed={category === cat} onClick={() => setCategory(cat)}>
            {catLabel(cat)}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="store-toolbar">
        <p className="store-count" aria-live="polite">
          {filtered.length === 0 ? t('noResultsTitle') : (
            <>
              <span><strong>{filtered.length}</strong> {t('productsLabel')}</span>
              {totalPages > 1 && (
                <span className="store-count__page">{t('pageLabel')} {page} {t('ofLabel')} {totalPages}</span>
              )}
            </>
          )}
        </p>
        <div className="store-tools">
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => setFiltersOpen(!filtersOpen)}
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters"
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
            {t('filterBtn')}
            {activeFiltersCount > 0 && <span className="store-badge">{activeFiltersCount}</span>}
          </button>
          <div className="store-sort">
            <label htmlFor="catalog-sort">{tr('ترتيب حسب', 'Sort by', 'מיון לפי')}</label>
            <div className="store-sort__field">
              <select id="catalog-sort" value={sort} onChange={e => setSort(e.target.value)}>
                {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter panel */}
      <div id="catalog-filters" className="store-filters" hidden={!filtersOpen}>
        <div className="store-filters__grid">
          <div className="store-field">
            <label htmlFor="catalog-price" className="store-field__label">
              {t('maxPriceLabel')}: <span className="store-field__value">{effectiveMax} {t('currency')}</span>
            </label>
            <input
              id="catalog-price"
              className="store-range"
              type="range"
              min={5}
              max={maxPriceInData}
              step={0.5}
              value={effectiveMax}
              onChange={e => setMaxPrice(Number(e.target.value))}
            />
            <div className="store-range__ends" aria-hidden="true">
              <span>5 {t('currency')}</span><span>{maxPriceInData} {t('currency')}</span>
            </div>
          </div>

          <div className="store-field">
            <span id="catalog-rating-label" className="store-field__label">{t('minRatingLabel')}</span>
            <div className="chips" role="group" aria-labelledby="catalog-rating-label">
              {[0, 3, 3.5, 4, 4.5].map(r => (
                <button key={r} type="button" className="chip" aria-pressed={minRating === r} onClick={() => setMinRating(r)}>
                  {r === 0 ? t('catAll') : <><Star size={16} aria-hidden="true" />{r}</>}
                </button>
              ))}
            </div>
          </div>

          <div className="store-field">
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
          </div>
        </div>
        {activeFiltersCount > 0 && (
          <div className="store-filters__foot">
            <button type="button" className="btn btn--sm" onClick={resetFilters}>
              <RotateCcw size={16} aria-hidden="true" />
              {tr('إعادة ضبط الفلاتر', 'Reset filters', 'איפוס סינון')}
            </button>
          </div>
        )}
      </div>

      {/* Products */}
      {loading && products.length === 0 ? (
        <div className="page-loader" role="status">
          <div className="spinner" aria-hidden="true" />
          <span className="visually-hidden">{tr('جارٍ التحميل', 'Loading', 'טוען')}</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="store-empty">
          <h2>{t('noResultsTitle')}</h2>
          <p>{t('noResultsDesc')}.</p>
          <Link to="/store" className="btn btn--primary" onClick={() => { resetFilters(); setSearch(''); }}>
            {t('viewAllProducts')}
          </Link>
        </div>
      ) : (
        <>
          <div className="grid-products">
            {paginated.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={goToPage} />
          {totalPages > 1 && (
            <p className="pager__summary">
              {tr('عرض', 'Showing', 'מציג')} {(page - 1) * PAGE_SIZE + 1} {tr('إلى', 'to', 'עד')} {Math.min(page * PAGE_SIZE, filtered.length)} {t('ofLabel')} {filtered.length} {t('productsLabel')}
            </p>
          )}
        </>
      )}
    </div>
  );
}

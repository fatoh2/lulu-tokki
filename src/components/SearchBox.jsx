import { useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useLanguage } from '../context/LanguageContext';
import { productName } from '../utils/productName';
import { categoryLabel, formatPrice } from '../utils/categories';

const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[ً-ٟ֑-ׇ]/g, '');

export default function SearchBox({ autoFocus = false, onDone }) {
  const { products } = useProducts();
  const { t, tr, lang } = useLanguage();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const inputRef = useRef(null);

  const results = useMemo(() => {
    const needle = norm(q.trim());
    if (!needle) return [];
    return products.filter(p => {
      const hay = [p.name, p.nameAr, p.nameEn, p.nameHe, p.nameKo, p.brand, p.category, categoryLabel(p.category, t), ...(p.tags || [])].map(norm).join(' ');
      return hay.includes(needle);
    }).slice(0, 6);
  }, [q, products, t]);

  const finish = () => { setOpen(false); setActive(-1); onDone?.(); };
  const goProduct = p => { navigate(`/product/${p.id}`); setQ(''); finish(); };
  const goAll = () => { if (!q.trim()) return; navigate(`/store?q=${encodeURIComponent(q.trim())}`); finish(); };

  const onKeyDown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive(a => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, -1)); }
    else if (e.key === 'Escape') { if (q) setQ(''); else finish(); setOpen(false); }
    else if (e.key === 'Enter') { e.preventDefault(); if (active >= 0 && results[active]) goProduct(results[active]); else goAll(); }
  };

  const showList = open && q.trim().length > 0;

  return (
    <div className="search" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="search__field">
        <Search size={18} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          aria-label={tr('ابحث في المتجر', 'Search the store', 'חיפוש בחנות')}
          placeholder={t('searchPlaceholder')}
          value={q}
          autoFocus={autoFocus}
          onChange={e => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {q && (
          <button type="button" className="icon-btn" onClick={() => { setQ(''); inputRef.current?.focus(); }} aria-label={tr('مسح', 'Clear', 'ניקוי')}>
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      {showList && (
        <ul className="search__list" id={listId} role="listbox">
          {results.length === 0 && (
            <li className="search__empty" role="presentation">{tr('لا نتائج، جرّب كلمة أخرى', 'Nothing found, try another word', 'לא נמצא, נסו מילה אחרת')}</li>
          )}
          {results.map((p, i) => (
            <li
              key={p.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className="search__item"
              onMouseDown={e => e.preventDefault()}
              onClick={() => goProduct(p)}
              onMouseEnter={() => setActive(i)}
            >
              <span className="search__thumb">{p.imageUrl ? <img src={p.imageUrl} alt="" /> : <span aria-hidden="true">{p.emoji}</span>}</span>
              <span className="search__text">
                <span className="search__name">{productName(p, lang)}</span>
                <span className="search__meta">{categoryLabel(p.category, t)}</span>
              </span>
              <span className="price">{formatPrice(p.price)}<small>{t('currency')}</small></span>
            </li>
          ))}
          {results.length > 0 && (
            <li role="presentation">
              <button type="button" className="search__all textlink" onMouseDown={e => e.preventDefault()} onClick={goAll}>
                {tr(`كل النتائج عن «${q.trim()}»`, `All results for "${q.trim()}"`, `כל התוצאות עבור "${q.trim()}"`)}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

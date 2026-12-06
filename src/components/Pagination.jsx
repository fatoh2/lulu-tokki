import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/catalog.css';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  const { tr } = useLanguage();
  if (totalPages <= 1) return null;

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 4) return [1, 2, 3, 4, 5, '…', totalPages];
    if (currentPage >= totalPages - 3) return [1, '…', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '…', currentPage - 1, currentPage, currentPage + 1, '…', totalPages];
  };

  const pageWord = tr('صفحة', 'Page', 'עמוד');

  return (
    <nav className="pager" aria-label={tr('التنقل بين الصفحات', 'Pagination', 'ניווט בין עמודים')}>
      <ul>
        <li>
          <button
            type="button"
            className="pager__btn"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label={tr('الصفحة السابقة', 'Previous page', 'העמוד הקודם')}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
        </li>
        {getPages().map((p, i) => (
          <li key={p === '…' ? `gap-${i}` : p}>
            {p === '…' ? (
              <span className="pager__gap" aria-hidden="true">…</span>
            ) : (
              <button
                type="button"
                className="pager__btn"
                onClick={() => p !== currentPage && onPageChange(p)}
                aria-current={p === currentPage ? 'page' : undefined}
                aria-label={`${pageWord} ${p}`}
              >
                {p}
              </button>
            )}
          </li>
        ))}
        <li>
          <button
            type="button"
            className="pager__btn"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label={tr('الصفحة التالية', 'Next page', 'העמוד הבא')}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}

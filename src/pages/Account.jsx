import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Package, Heart, LogOut, RotateCcw } from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useWishlist } from '../context/WishlistContext';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { formatPrice } from '../utils/categories';
import toast from 'react-hot-toast';
import '../styles/account.css';

const TABS = ['history', 'wishlist'];
const STATUS_TAG = { pending: '', confirmed: 'tag--rose', shipped: 'tag--rose', delivered: 'tag--ink', cancelled: 'tag--ink' };

export default function Account() {
  const { user, logout } = useAuth();
  const { t, tr, isRTL } = useLanguage();
  const { wishlist } = useWishlist();
  const { products } = useProducts();
  const { addItem, updateQty } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const tabRefs = useRef({});

  // the tab lives in the URL, so /account?tab=wishlist opens the wishlist
  const tab = searchParams.get('tab') === 'wishlist' ? 'wishlist' : 'history';
  const selectTab = (next) => {
    setSearchParams(prev => {
      const params = new URLSearchParams(prev);
      if (next === 'history') params.delete('tab');
      else params.set('tab', next);
      return params;
    }, { replace: true });
  };

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      if (!user) {
        if (active) setOrders([]);
        return;
      }
      try {
        const q = query(collection(db, 'orders'), where('userId', '==', user.id));
        const snap = await getDocs(q);
        const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        docs.sort((a, b) => new Date(b.date) - new Date(a.date));
        if (active) setOrders(docs);
      } catch { /* keep orders empty on failure */ }
    };
    loadOrders();
    return () => { active = false; };
  }, [user]);

  if (!user) {
    return (
      <div className="container auth">
        <div className="auth__card diecut">
          <div className="auth__head">
            <h1>{t('signIn')}</h1>
            <p className="auth__sub">
              {tr('سجّل الدخول لترى طلباتك ومفضلتك.', 'Sign in to see your orders and your wishlist.', 'התחברו כדי לראות את ההזמנות והמועדפים שלכם.')}
            </p>
          </div>
          <div className="auth__actions">
            <Link to="/login" className="btn btn--primary">{t('loginBtn')}</Link>
            <Link to="/signup" className="btn">{t('signUp')}</Link>
          </div>
        </div>
      </div>
    );
  }

  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  const handleReorder = (order) => {
    let added = 0;
    order.items.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (!product || !product.inStock) return;
      addItem(product);
      if (item.quantity > 1) updateQty(product.id, item.quantity);
      added++;
    });
    if (added > 0) {
      toast.success(
        tr(`تمت إضافة ${added} منتج للسلة`, `${added} item${added > 1 ? 's' : ''} added to cart`, `${added} מוצרים נוספו לעגלה`)
      );
      navigate('/cart');
    } else {
      toast.error(
        tr('المنتجات غير متاحة حالياً', 'Products are currently unavailable', 'המוצרים אינם זמינים כעת')
      );
    }
  };

  const statusLabel = (status) => ({
    pending: tr('قيد الانتظار', 'Pending', 'ממתין'),
    confirmed: tr('تم التأكيد', 'Confirmed', 'אושר'),
    shipped: tr('تم الشحن', 'Shipped', 'נשלח'),
    delivered: tr('تم التوصيل', 'Delivered', 'נמסר'),
    cancelled: tr('ملغي', 'Cancelled', 'בוטל'),
  })[status] || status;

  // arrow keys move between tabs; in RTL the next tab sits to the left
  const onTabKey = (e) => {
    const i = TABS.indexOf(tab);
    const forward = isRTL ? 'ArrowLeft' : 'ArrowRight';
    const back = isRTL ? 'ArrowRight' : 'ArrowLeft';
    let next = null;
    if (e.key === forward) next = TABS[(i + 1) % TABS.length];
    else if (e.key === back) next = TABS[(i - 1 + TABS.length) % TABS.length];
    else if (e.key === 'Home') next = TABS[0];
    else if (e.key === 'End') next = TABS[TABS.length - 1];
    if (!next) return;
    e.preventDefault();
    selectTab(next);
    tabRefs.current[next]?.focus();
  };

  const tabs = [
    { key: 'history', label: t('orderHistoryTab'), count: orders.length, Icon: Package },
    { key: 'wishlist', label: t('wishlistTab'), count: wishlist.length, Icon: Heart },
  ];

  return (
    <div className="container account">
      <header className="account__head">
        <div className="account__who">
          <span className="avatar account__avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
          <div className="account__id">
            <h1>{t('myAccount')}</h1>
            <p className="account__name">{user.name}</p>
            <p className="account__email"><span dir="ltr">{user.email}</span></p>
          </div>
        </div>
        <button type="button" className="btn btn--sm" onClick={() => { logout(); navigate('/'); }}>
          <LogOut size={18} aria-hidden="true" />
          {t('signOut')}
        </button>
      </header>

      <div className="chips account-tabs" role="tablist" aria-label={t('myAccount')} onKeyDown={onTabKey}>
        {tabs.map(({ key, label, count, Icon }) => (
          <button
            key={key}
            ref={el => { tabRefs.current[key] = el; }}
            type="button"
            role="tab"
            id={`account-tab-${key}`}
            className="chip"
            aria-selected={tab === key}
            aria-controls={`account-panel-${key}`}
            tabIndex={tab === key ? 0 : -1}
            onClick={() => selectTab(key)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
            {count > 0 && <span className="account-tabs__count">{count}</span>}
          </button>
        ))}
      </div>

      {/* Order history */}
      <section
        role="tabpanel"
        id="account-panel-history"
        aria-labelledby="account-tab-history"
        className="account-panel"
        tabIndex={0}
        hidden={tab !== 'history'}
      >
        {orders.length === 0 ? (
          <div className="account-empty diecut">
            <h2>{t('emptyHistoryMsg')}</h2>
            <p>{tr('عندما تطلب من المتجر ستظهر طلباتك هنا.', 'When you order from the store, your orders show up here.', 'כשתזמינו מהחנות, ההזמנות שלכם יופיעו כאן.')}</p>
            <Link to="/store" className="btn btn--primary">{t('browseStore')}</Link>
          </div>
        ) : (
          <ul className="orders">
            {orders.map(order => {
              const status = order.status || 'pending';
              return (
                <li key={order.id} className="order diecut">
                  <div className="order__head">
                    <div>
                      <span className="order__label">{t('orderDateLabel')}</span>
                      <h2 className="order__date">
                        {new Date(order.date).toLocaleDateString(tr('ar-IL', 'en-IL', 'he-IL'), { year: 'numeric', month: 'long', day: 'numeric' })}
                      </h2>
                      <p className="order__meta"><span dir="ltr">#{order.id}</span></p>
                      <p className="order__meta">{t('orderSentWhatsapp')}</p>
                    </div>
                    <span className={`tag ${STATUS_TAG[status] ?? ''}`}>{statusLabel(status)}</span>
                  </div>

                  <ul className="order__items">
                    {order.items.map((item, i) => (
                      <li key={`${item.id}-${i}`} className="order__item">
                        <span className="line__thumb">
                          {item.imageUrl
                            ? <img src={item.imageUrl} alt="" loading="lazy" decoding="async" />
                            : <span aria-hidden="true">{item.emoji}</span>}
                        </span>
                        <span className="order__info">
                          <span className="order__name">{item.name}</span>
                          <span className="order__qty">× {item.quantity}</span>
                        </span>
                        <span className="price order__line">{formatPrice(item.price * item.quantity)}<small>{t('currency')}</small></span>
                      </li>
                    ))}
                  </ul>

                  <div className="order__foot">
                    <p className="order__total">
                      <span>{t('totalLabel')}</span>
                      <span className="price">{formatPrice(order.total)}<small>{t('currency')}</small></span>
                    </p>
                    <button type="button" className="btn btn--sm" onClick={() => handleReorder(order)}>
                      <RotateCcw size={16} aria-hidden="true" />
                      {tr('إعادة الطلب', 'Reorder', 'הזמנה חוזרת')}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Wishlist */}
      <section
        role="tabpanel"
        id="account-panel-wishlist"
        aria-labelledby="account-tab-wishlist"
        className="account-panel"
        tabIndex={0}
        hidden={tab !== 'wishlist'}
      >
        {wishlistProducts.length === 0 ? (
          <div className="account-empty diecut">
            <h2>{t('emptyWishlistMsg')}</h2>
            <p>{tr('اضغط على القلب في أي منتج لتحفظه هنا.', 'Tap the heart on any product to save it here.', 'הקישו על הלב בכל מוצר כדי לשמור אותו כאן.')}</p>
            <Link to="/store" className="btn btn--primary">{t('browseStore')}</Link>
          </div>
        ) : (
          <div className="grid-products">
            {wishlistProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </section>
    </div>
  );
}

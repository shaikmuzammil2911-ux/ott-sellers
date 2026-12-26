import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingCart, User as UserIcon, Menu, X, ChevronDown, Flame, Film, Tv, Trophy, Smile, Crown, Layers, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ottApi, getCleanImageUrl } from '../../services/api';
import { Category } from '../../types';
import './Header.css';

export const Header: React.FC = () => {
  const [isSticky, setIsSticky] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { totalItemsCount } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const categoryMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile drawer is open so scrolling the menu doesn't leak to background
  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileDrawerOpen]);

  // Close menus on page route changes
  useEffect(() => {
    setIsMobileDrawerOpen(false);
    setIsCategoryMenuOpen(false);
  }, [location.pathname]);

  // Handle outside click for categories dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(e.target as Node)) {
        setIsCategoryMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileDrawerOpen(false);
    }
  };

  const [categoriesList, setCategoriesList] = useState<Category[]>(() => ottApi.getCachedCategoriesAdmin());
  const [supportPhone, setSupportPhone] = useState('9441323332');
  const [logoUrl, setLogoUrl] = useState('/logo.png');

  const loadHeaderData = async () => {
    try {
      const [cats, settings] = await Promise.all([
        ottApi.getCategories(),
        ottApi.getAdminSettings()
      ]);
      if (cats && cats.length > 0) setCategoriesList(cats);
      if (settings?.supportWhatsApp) setSupportPhone(settings.supportWhatsApp);
      if (settings?.logoUrl) setLogoUrl(settings.logoUrl);
    } catch {}
  };

  useEffect(() => {
    loadHeaderData();

    const handleUpdate = () => loadHeaderData();
    window.addEventListener('ott_data_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('ott_data_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return (
    <header className={`site-header ${isSticky ? 'is-sticky' : ''}`}>
      {/* Desktop & Main Header Row */}
      <div className="container header-container">
        {/* Brand Logo */}
        <Link to="/" className="header-logo" aria-label="Chintu Store Home">
          <img 
            src={getCleanImageUrl(logoUrl)} 
            alt="Chintu Store - Stream More. Pay Less." 
            className="brand-logo-img"
          />
        </Link>

        {/* Desktop Navigation: Home | Categories | Items | Offers */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Home
          </Link>

          {/* Categories Dropdown */}
          <div className="nav-dropdown-wrapper" ref={categoryMenuRef}>
            <button 
              type="button"
              className={`nav-link dropdown-btn ${location.pathname.startsWith('/category') ? 'active' : ''}`}
              onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
              aria-expanded={isCategoryMenuOpen}
            >
              <span>Categories</span>
              <ChevronDown size={14} className={`dropdown-chevron ${isCategoryMenuOpen ? 'open' : ''}`} />
            </button>

            {isCategoryMenuOpen && (
              <div className="categories-dropdown-menu">
                <div className="dropdown-header-note">Browse Categories</div>
                {categoriesList.map(cat => (
                  <Link
                    key={cat.slug}
                    to={`/category/${cat.slug}`}
                    className="dropdown-item"
                    onClick={() => setIsCategoryMenuOpen(false)}
                  >
                    <span className="dropdown-item-icon" style={{ color: cat.badgeColor || '#0284c7' }}>
                      <Layers size={17} />
                    </span>
                    <span className="dropdown-item-name">{cat.name}</span>
                  </Link>
                ))}
                <div className="dropdown-divider"></div>
                <Link to="/items" className="dropdown-footer-link" onClick={() => setIsCategoryMenuOpen(false)}>
                  View All Subscriptions Catalog →
                </Link>
              </div>
            )}
          </div>

          <Link to="/items" className={`nav-link ${location.pathname === '/items' ? 'active' : ''}`}>
            Items
          </Link>

          <Link to="/offers" className={`nav-link offers-nav-link ${location.pathname === '/offers' ? 'active' : ''}`}>
            <Flame size={15} className="offers-nav-icon" />
            <span>Offers</span>
          </Link>
        </nav>

        {/* Desktop Search Bar */}
        <form className="desktop-search-form" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="desktop-search-input"
            placeholder="Search OTT, Movies, Plans..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="desktop-search-btn" aria-label="Search">
            <Search size={16} />
          </button>
        </form>

        {/* Right Action Icons: Login & Cart */}
        <div className="header-actions">
          {isAuthenticated ? (
            <Link to="/account" className="auth-pill-btn user-logged-in" title="My Account">
              <UserIcon size={18} />
              <span className="auth-btn-text">{user?.name ? user.name.split(' ')[0] : 'Account'}</span>
            </Link>
          ) : (
            <Link to="/login" className="auth-pill-btn">
              <UserIcon size={18} />
              <span className="auth-btn-text">Login</span>
            </Link>
          )}

          <Link to="/cart" className="cart-header-btn" aria-label="View Shopping Cart">
            <ShoppingCart size={22} />
            {totalItemsCount > 0 && (
              <span className="cart-badge-count">{totalItemsCount}</span>
            )}
          </Link>

          {/* Mobile Hamburger Toggle Button */}
          <button
            type="button"
            className="mobile-menu-toggle-btn"
            onClick={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
            aria-label="Toggle navigation menu"
          >
            {isMobileDrawerOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Second Row: Search Bar */}
      <div className="mobile-search-row">
        <div className="container">
          <form className="mobile-search-form" onSubmit={handleSearchSubmit}>
            <Search size={18} className="mobile-search-icon" />
            <input
              type="text"
              className="mobile-search-input"
              placeholder="Search OTT, Netflix, Hotstar, Plans..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                type="button" 
                className="clear-search-btn" 
                onClick={() => setSearchQuery('')}
              >
                <X size={15} />
              </button>
            )}
          </form>
        </div>
      </div>

      {/* Mobile Drawer Navigation rendered via Portal */}
      {isMobileDrawerOpen && createPortal(
        <div className="mobile-drawer-overlay" onClick={() => setIsMobileDrawerOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <img src="/logo.png" alt="Chintu Store" className="drawer-logo" />
              <button 
                className="close-drawer-btn" 
                onClick={() => setIsMobileDrawerOpen(false)}
                aria-label="Close menu"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mobile-drawer-body">
              <div className="drawer-section-title">Navigation</div>
              <Link to="/" className="drawer-link" onClick={() => setIsMobileDrawerOpen(false)}>
                Home
              </Link>
              <Link to="/items" className="drawer-link" onClick={() => setIsMobileDrawerOpen(false)}>
                Items / All Subscriptions
              </Link>
              <Link to="/offers" className="drawer-link offer-highlight" onClick={() => setIsMobileDrawerOpen(false)}>
                <Flame size={18} color="#e50914" />
                <span>Special Offers</span>
              </Link>

              <div className="drawer-section-title">Categories</div>
              {categoriesList.map(cat => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="drawer-link sub-link"
                  onClick={() => setIsMobileDrawerOpen(false)}
                >
                  <span style={{ color: cat.badgeColor || '#0284c7' }}>•</span>
                  <span>{cat.name}</span>
                </Link>
              ))}

              <div className="drawer-section-title">Account & Orders</div>
              {isAuthenticated ? (
                <>
                  <Link to="/account" className="drawer-link" onClick={() => setIsMobileDrawerOpen(false)}>
                    My Profile
                  </Link>
                  <Link to="/account/orders" className="drawer-link" onClick={() => setIsMobileDrawerOpen(false)}>
                    My Orders
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login" className="drawer-link" onClick={() => setIsMobileDrawerOpen(false)}>
                    Customer Login
                  </Link>
                  <Link to="/register" className="drawer-link" onClick={() => setIsMobileDrawerOpen(false)}>
                    Create New Account
                  </Link>
                </>
              )}
              <Link to="/cart" className="drawer-link" onClick={() => setIsMobileDrawerOpen(false)}>
                Shopping Cart ({totalItemsCount})
              </Link>
            </div>

            <div className="mobile-drawer-footer">
              <a 
                href={`https://wa.me/${supportPhone.replace(/[^0-9]/g, '')}?text=Hi%20Chintu%20Store%2C%20I%20have%20an%20enquiry%20regarding%20subscriptions.`}
                target="_blank" 
                rel="noreferrer"
                className="drawer-whatsapp-btn"
              >
                WhatsApp Support: {supportPhone}
              </a>
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};

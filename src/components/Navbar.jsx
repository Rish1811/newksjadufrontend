import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Moon, Search, ShoppingBag, Sun, User, X } from 'lucide-react';
import { api, imageUrl } from '../api/client';
import { useApp } from '../context/AppContext';
import ProfileSidebar from './ProfileSidebar';

const NAV_LINKS = [
    { to: '/shop', label: 'Shop' },
    { to: '/our-story', label: 'Our Story' },
    { to: '/ingredients', label: 'Ingredients' },
    { to: '/blog', label: 'Blog' },
    { to: '/wholesale', label: 'Wholesale' },
];

const Navbar = () => {
    const navigate = useNavigate();
    const { user, logout, cartSummary, openCart, theme, toggleTheme } = useApp();

    const [isMenuOpen, setMenuOpen] = useState(false);
    const [isSearchOpen, setSearchOpen] = useState(false);
    const [isProfileOpen, setProfileOpen] = useState(false);
    const [showCategories, setShowCategories] = useState(false);
    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const searchInputRef = useRef(null);
    const categoryRef = useRef(null);

    useEffect(() => {
        api.get('/api/categories', { auth: false })
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]));
    }, []);

    // Focus the field as soon as the search panel opens.
    useEffect(() => {
        if (isSearchOpen) searchInputRef.current?.focus();
    }, [isSearchOpen]);

    // Close the categories dropdown on outside click / Escape, so it isn't
    // stranded open on touch devices where there is no mouseleave.
    useEffect(() => {
        if (!showCategories) return;
        const onPointerDown = (e) => {
            if (categoryRef.current && !categoryRef.current.contains(e.target)) setShowCategories(false);
        };
        const onKeyDown = (e) => e.key === 'Escape' && setShowCategories(false);
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [showCategories]);

    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
        logout();
        setProfileOpen(false);
        navigate('/');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const term = searchTerm.trim();
        if (!term) return;
        navigate(`/shop?keyword=${encodeURIComponent(term)}`);
        setSearchOpen(false);
        setSearchTerm('');
        closeMenu();
    };

    const goToCategory = (name) => {
        navigate(`/shop?category=${encodeURIComponent(name)}`);
        setShowCategories(false);
        closeMenu();
    };

    const handleCartClick = () => {
        // This used to call a `navigate` that was initialised to null, which
        // threw a TypeError and killed the whole header for signed-out users.
        if (user) openCart();
        else navigate('/login?redirect=cart');
    };

    return (
        <>
            <nav className="navbar">
                <div
                    className="container"
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        height: 'var(--header-height)',
                        gap: '1rem',
                    }}
                >
                    <Link to="/" className="logo" onClick={closeMenu} style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        <img src="/cut/logo.webp" alt="" className="nav-logo-img" width="44" height="45" style={{ height: 45, width: 'auto' }} />
                        <span className="brand-name" style={{ fontSize: '1.75rem' }}>K'S JADU</span>
                    </Link>

                    {/* Layout lives in CSS, not an inline style: an inline
                        display:flex outranks the media query and would leave the
                        full desktop nav on screen next to the hamburger. */}
                    <div className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
                        <div
                            ref={categoryRef}
                            onMouseEnter={() => setShowCategories(true)}
                            onMouseLeave={() => setShowCategories(false)}
                            style={{ position: 'relative' }}
                        >
                            <button
                                type="button"
                                className="nav-item"
                                aria-expanded={showCategories}
                                aria-haspopup="true"
                                onClick={() => setShowCategories((v) => !v)}
                                style={{ display: 'flex', alignItems: 'center', gap: 5, width: '100%' }}
                            >
                                Categories
                                <span aria-hidden="true" style={{ fontSize: '0.6rem', transform: showCategories ? 'rotate(180deg)' : 'none', transition: 'transform 180ms' }}>▼</span>
                            </button>

                            {showCategories && categories.length > 0 && (
                                <div className="nav-drop">
                                    {categories.map((cat) => (
                                        <button key={cat._id} type="button" onClick={() => goToCategory(cat.name)}>{cat.name}</button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {NAV_LINKS.map(({ to, label }) => (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={closeMenu}
                                className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`}
                            >
                                {label}
                            </NavLink>
                        ))}

                        {user && (
                            <NavLink to="/my-orders" onClick={closeMenu} className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`}>
                                My Orders
                            </NavLink>
                        )}

                        <button type="button" className="nav-item nav-theme" onClick={toggleTheme}>
                            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                            {theme === 'light' ? 'Dark theme' : 'Light theme'}
                        </button>
                    </div>

                    {/* Search, account and cart stay in the bar on phones too,
                        instead of being buried inside the menu. */}
                    <div className="nav-actions">
                        <button type="button" className="icon-btn" aria-label="Search products" aria-expanded={isSearchOpen} onClick={() => setSearchOpen((v) => !v)}>
                            <Search size={21} strokeWidth={2.4} />
                        </button>
                        <button type="button" className="icon-btn nav-theme-icon" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
                            {theme === 'light' ? <Moon size={21} strokeWidth={2.4} /> : <Sun size={21} strokeWidth={2.4} />}
                        </button>
                        {user ? (
                            <button type="button" className="icon-btn nav-avatar" onClick={() => setProfileOpen(true)} aria-label={`Open your profile, ${String(user.name || 'Account').split(' ')[0]}`}>
                                {user.image ? (
                                    // imageUrl leaves absolute Google avatar URLs alone.
                                    <img src={imageUrl(user.image)} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                                ) : (
                                    <span aria-hidden="true">{String(user.name || 'A').charAt(0).toUpperCase()}</span>
                                )}
                            </button>
                        ) : (
                            <Link to="/login" className="icon-btn" onClick={closeMenu} aria-label="Sign in"><User size={21} strokeWidth={2.4} /></Link>
                        )}
                        <button
                            type="button"
                            className="icon-btn nav-cart"
                            onClick={handleCartClick}
                            aria-label={`Open cart, ${cartSummary.itemCount} item${cartSummary.itemCount === 1 ? '' : 's'}`}
                        >
                            <ShoppingBag size={21} strokeWidth={2.4} />
                            {cartSummary.itemCount > 0 && (
                                <span className="icon-btn__count" key={cartSummary.itemCount}>{cartSummary.itemCount > 99 ? '99+' : cartSummary.itemCount}</span>
                            )}
                        </button>
                        <button type="button" className="icon-btn mobile-menu-btn" aria-label="Toggle navigation menu" aria-expanded={isMenuOpen} onClick={() => setMenuOpen((v) => !v)}>
                            {isMenuOpen ? <X size={23} strokeWidth={2.6} /> : <Menu size={23} strokeWidth={2.6} />}
                        </button>
                    </div>
                </div>

                {isSearchOpen && (
                    <div className="nav-search">
                        <form className="container" onSubmit={handleSearch} style={{ display: 'flex', gap: 10, justifyContent: 'center' }} role="search">
                            <input
                                ref={searchInputRef}
                                type="search"
                                className="input"
                                placeholder="Search for products..."
                                aria-label="Search for products"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ maxWidth: 560, minWidth: 0 }}
                            />
                            <button type="submit" className="btn btn-primary">Search</button>
                            <button type="button" className="btn btn-ghost" onClick={() => setSearchOpen(false)} aria-label="Close search">✕</button>
                        </form>
                    </div>
                )}
            </nav>

            <ProfileSidebar isOpen={isProfileOpen} onClose={() => setProfileOpen(false)} onLogout={handleLogout} />
        </>
    );
};

export default Navbar;

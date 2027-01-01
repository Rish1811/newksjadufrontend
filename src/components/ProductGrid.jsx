import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from './Skeleton';
import PageHero from './PageHero';
import Reveal from './Reveal';
import { LINEUP, toneFor } from '../data/lineup';

/**
 * The catalogue grid used by the Shop page.
 *
 * The buy-now checkout that used to live in here was a second, diverging copy
 * of CheckoutModal - it is gone, and the cart drawer is now the only path to
 * checkout, so there is one flow to keep correct.
 */
const ProductGrid = ({ title, subtitle, showViewAll = false }) => {
    const [searchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [categories, setCategories] = useState([]);

    const category = searchParams.get('category');
    const keyword = searchParams.get('keyword');

    useEffect(() => {
        const controller = new AbortController();

        const query = new URLSearchParams();
        if (category) query.set('category', category);
        if (keyword) query.set('keyword', keyword);
        const url = `/api/products${query.toString() ? `?${query}` : ''}`;

        setLoading(true);
        setError(null);

        api.get(url, { auth: false, signal: controller.signal })
            .then((data) => setProducts(Array.isArray(data) ? data : []))
            .catch((err) => {
                if (err.name !== 'AbortError') setError(err.message);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [category, keyword]);

    useEffect(() => {
        api.get('/api/categories', { auth: false })
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]));
    }, []);

    const same = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
    const star = LINEUP.find((p) => same(p.category, category)) || LINEUP[0];

    const heading = title || (keyword ? `Results for “${keyword}”` : category || 'All products');

    return (
        <>
        {/* Keyed so the bottle drops in again when the category changes. */}
        <PageHero key={category || 'all'} title={<span style={{ textTransform: category ? 'capitalize' : 'none' }}>{heading}</span>} text={subtitle} tone={category ? toneFor(category) : LINEUP[0].tone} img={star.img}>
            {categories.length > 0 && (
                <nav className="filters" aria-label="Filter by category">
                    <Link to="/shop" className={`chip ${!category && !keyword ? 'is-on' : ''}`}>All</Link>
                    {categories.map((c) => (
                        <Link key={c._id} to={`/shop?category=${encodeURIComponent(c.name)}`} className={`chip ${same(c.name, category) ? 'is-on' : ''}`} aria-current={same(c.name, category) ? 'page' : undefined}>{c.name}</Link>
                    ))}
                </nav>
            )}
        </PageHero>
        <section className="section" style={{ paddingTop: '1rem' }}>
            <div className="container">
                {loading ? (
                    <ProductGridSkeleton count={8} />
                ) : error ? (
                    <div className="state-panel">
                        <div className="state-panel__icon">📡</div>
                        <p className="state-panel__title">We couldn't load the products</p>
                        <p className="state-panel__text">{error}</p>
                        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                            Try again
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    <div className="state-panel">
                        <div className="state-panel__icon">🔍</div>
                        <p className="state-panel__title">Nothing here yet</p>
                        <p className="state-panel__text">
                            {keyword || category
                                ? 'Try a different search or browse the full range.'
                                : 'New products are on the way — check back soon.'}
                        </p>
                        {(keyword || category) && <Link to="/shop" className="btn btn-primary">View all products</Link>}
                    </div>
                ) : (
                    <div className="responsive-grid">
                        {products.map((product, i) => <Reveal key={product._id} delay={(i % 4) * 70}><ProductCard {...product} /></Reveal>)}
                    </div>
                )}

                {showViewAll && !loading && products.length > 0 && (
                    <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                        <Link to="/shop" className="btn btn-primary">View all products</Link>
                    </div>
                )}
            </div>
        </section>
        </>
    );
};

export default ProductGrid;
export { default as ProductCard } from './ProductCard';

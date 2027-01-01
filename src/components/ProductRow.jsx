import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from './ProductCard';
import { ProductCardSkeleton } from './Skeleton';
import Reveal from './Reveal';

/**
 * Horizontal product rail for the home page.
 *
 * All five rails ask for the same product list, so they share one cached
 * request from the API client instead of firing five identical fetches.
 */
const ProductRow = ({ title, section }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        const controller = new AbortController();

        api.get('/api/products', { auth: false, signal: controller.signal })
            .then((data) => {
                const all = Array.isArray(data) ? data : [];
                setProducts(section ? all.filter((p) => p.displaySection === section) : all);
            })
            .catch((err) => { if (err.name !== 'AbortError') setProducts([]); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });

        return () => controller.abort();
    }, [section]);

    // Hide an arrow when there is nothing more to scroll to in that direction.
    const updateArrows = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        setCanScrollLeft(el.scrollLeft > 8);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    }, []);

    useEffect(() => {
        updateArrows();
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener('scroll', updateArrows, { passive: true });
        window.addEventListener('resize', updateArrows);
        return () => {
            el.removeEventListener('scroll', updateArrows);
            window.removeEventListener('resize', updateArrows);
        };
    }, [products, updateArrows]);

    const scroll = (direction) => {
        const el = scrollRef.current;
        if (!el) return;
        el.scrollBy({ left: direction === 'left' ? -el.clientWidth * 0.8 : el.clientWidth * 0.8, behavior: 'smooth' });
    };

    if (loading) {
        return (
            <section className="section" style={{ paddingBottom: 0 }}>
                <div className="container">
                    <header className="head-row"><h2 className="display">{title}</h2></header>
                    <div style={{ display: 'flex', gap: 24, overflow: 'hidden' }}>
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} style={{ minWidth: 300, flexShrink: 0 }}><ProductCardSkeleton /></div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    // An empty section simply doesn't render - no bare heading over a gap.
    if (products.length === 0) return null;

    return (
        <section className="section" style={{ paddingBottom: '2.5rem' }}>
            <div className="container">
                <header className="head-row">
                    <h2 className="display">{title}</h2>
                    {(canScrollLeft || canScrollRight) && (
                        <div className="head-row__arrows">
                            <button type="button" className="round-btn" aria-label={`Scroll ${title} left`} disabled={!canScrollLeft} onClick={() => scroll('left')}><ChevronLeft strokeWidth={3} /></button>
                            <button type="button" className="round-btn" aria-label={`Scroll ${title} right`} disabled={!canScrollRight} onClick={() => scroll('right')}><ChevronRight strokeWidth={3} /></button>
                        </div>
                    )}
                </header>

                <div ref={scrollRef} className="rail no-scrollbar">
                    {products.map((product, i) => (
                        <Reveal key={product._id} delay={Math.min(i, 4) * 80}>
                            <ProductCard {...product} />
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ProductRow;

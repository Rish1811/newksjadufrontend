import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, imageUrl } from '../api/client';
import { LINEUP, toneFor } from '../data/lineup';
import Reveal from './Reveal';

/* Shown if the store has no categories yet or the API cannot be reached. */
const FALLBACK = LINEUP.filter((p) => p.key !== 'black').map((p) => ({ _id: p.key, name: p.category, image: p.img }));

const CategoryCircles = () => {
    const [categories, setCategories] = useState(null);

    useEffect(() => {
        // Shares the cached response with the Navbar's category dropdown.
        api.get('/api/categories', { auth: false })
            .then((data) => setCategories(Array.isArray(data) && data.length ? data : FALLBACK))
            .catch(() => setCategories(FALLBACK));
    }, []);

    return (
        <nav aria-label="Shop by category" className="cats">
            <div className="container">
                <h2 className="display" style={{ fontSize: 'clamp(2rem, 4.2vw, 3.3rem)' }}>What are we cleaning?</h2>
                <ul style={{ minHeight: 234 }}>
                    {(categories || []).map((cat, i) => (
                        <Reveal as="li" key={cat._id} delay={i * 70}>
                            {/* encodeURIComponent matters: category names contain
                                spaces and ampersands that would otherwise break the URL. */}
                            <Link to={`/shop?category=${encodeURIComponent(cat.name)}`} className="cat" style={{ '--tone': toneFor(cat.name) }}>
                                {cat.image && <img src={imageUrl(cat.image)} alt="" loading="lazy" decoding="async" />}
                                <span>{cat.name}</span>
                            </Link>
                        </Reveal>
                    ))}
                </ul>
            </div>
        </nav>
    );
};

export default CategoryCircles;

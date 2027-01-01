import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, imageUrl } from '../api/client';
import { LINEUP } from '../data/lineup';
import Reveal from './Reveal';

const ConcernsSection = () => {
    const [concerns, setConcerns] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/api/concerns', { auth: false })
            .then((data) => setConcerns(Array.isArray(data) ? data : []))
            .catch(() => setConcerns([]))
            .finally(() => setLoading(false));
    }, []);

    if (loading || concerns.length === 0) return null;

    return (
        <section className="section">
            <div className="container">
                <header className="head-row"><h2 className="display">Which mess matters?</h2></header>
                <div className="concerns">
                    {concerns.map((concern, i) => (
                        <Reveal key={concern._id} delay={i * 80}>
                            {/* A concern with no link should still be a valid target. */}
                            <Link to={concern.linkUrl || '/shop'} className="concern-card" style={{ '--tone': LINEUP[i % LINEUP.length].tone }}>
                                <div>
                                    <h3>{concern.title}</h3>
                                    <span className="text-link">View products</span>
                                </div>
                                {concern.image && <img src={imageUrl(concern.image)} alt="" loading="lazy" decoding="async" />}
                            </Link>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ConcernsSection;

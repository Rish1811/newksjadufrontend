import React from 'react';
import { LINEUP } from '../data/lineup';

const Drop = () => (
    <svg viewBox="0 0 20 26" width="18" height="24" aria-hidden="true"><path d="M10 1c4 7 8 10 8 15a8 8 0 0 1-16 0C2 11 6 8 10 1z" fill="var(--sky)" /></svg>
);

const Marquee = ({ items = LINEUP.map((p) => p.name) }) => (
    <div className="marquee-band" aria-label={items.join(', ')} role="img">
        <div className="marquee-band__track" aria-hidden="true">
            {[0, 1].map((n) => (
                <div key={n} className="marquee-band__set">
                    {items.map((t) => <span key={t}>{t}<Drop /></span>)}
                </div>
            ))}
        </div>
    </div>
);

export default Marquee;

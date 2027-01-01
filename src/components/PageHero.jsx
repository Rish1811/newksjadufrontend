import React from 'react';

/** Coloured, diagonally cut header shared by the inner pages. */
const PageHero = ({ title, text, tone = 'var(--sky-soft)', img, children }) => (
    <header className={`page-hero ${img ? 'page-hero--img' : ''}`} style={{ '--tone': tone }}>
        <div className="container page-hero__grid">
            <div>
                <h1 className="display">{title}</h1>
                {text && <p>{text}</p>}
                {children}
            </div>
            {img && <img className="page-hero__img" src={img} alt="" />}
        </div>
    </header>
);

export default PageHero;

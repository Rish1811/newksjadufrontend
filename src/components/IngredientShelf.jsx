import React from 'react';
import { Link } from 'react-router-dom';
import Reveal from './Reveal';
import { INGREDIENTS } from '../data/ingredients';

const IngredientShelf = () => (
    <section className="shelf section">
        <div className="container">
            <header className="head-row">
                <h2 className="display">{"What's in the bottle"}</h2>
                <Link to="/ingredients" className="text-link">Read about our ingredients</Link>
            </header>
            <ul className="shelf__grid">
                {INGREDIENTS.map((ing, i) => (
                    <Reveal as="li" key={ing.name} delay={i * 90} className="shelf__item">
                        <div className="shelf__photo"><img src={ing.img} alt="" loading="lazy" decoding="async" /></div>
                        <h3>{ing.name}</h3>
                        <p>{ing.desc}</p>
                    </Reveal>
                ))}
            </ul>
        </div>
    </section>
);

export default IngredientShelf;

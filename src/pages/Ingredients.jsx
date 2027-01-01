import React from 'react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import { INGREDIENTS } from '../data/ingredients';
import { byKey } from '../data/lineup';

const Ingredients = () => (
    <>
        <PageHero title="Clean ingredients." text="Transparency is our promise. Here is what goes into our bottles." tone={byKey.dish.tone} img={byKey.dish.img} />
        <div className="container section" style={{ paddingTop: '1rem' }}>
            {INGREDIENTS.map((ing) => (
                <Reveal key={ing.name} className="ing-row" style={{ '--tone': ing.tone }}>
                    <img src={ing.img} alt="" loading="lazy" decoding="async" />
                    <div>
                        <h2>{ing.name}</h2>
                        <p>{ing.desc}</p>
                    </div>
                </Reveal>
            ))}
        </div>
    </>
);

export default Ingredients;

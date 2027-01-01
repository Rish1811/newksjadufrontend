import React from 'react';
import { useInView } from '../hooks/useMotion';

/** Slides its children in the first time they scroll into view. */
const Reveal = ({ as = 'div', from = 'up', delay = 0, className = '', style, children, ...rest }) => {
    const Tag = as;
    const [ref, seen] = useInView({ once: true, margin: '0px 0px -8% 0px' });
    return (
        <Tag
            ref={ref}
            className={`reveal reveal--${from} ${seen ? 'is-seen' : ''} ${className}`}
            style={{ ...style, '--delay': `${delay}ms` }}
            {...rest}
        >
            {children}
        </Tag>
    );
};

export default Reveal;

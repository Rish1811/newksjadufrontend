import React from 'react';
import { Link } from 'react-router-dom';
import Germ from '../components/Germ';

const NotFound = () => (
    <div className="container">
        <div className="state-panel" style={{ minHeight: '60vh' }}>
            <div className="hero is-live" style={{ position: 'relative', width: 150, height: 150, background: 'none', overflow: 'visible' }}><Germ colour="#ffb24d" size={150} shape={1} style={{ left: 0, top: 0 }} /></div>
            <h1 className="section-title">This page got wiped.</h1>
            <p className="state-panel__text">
                The page you were looking for has moved or never existed.
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Link to="/" className="btn btn-primary">Back to home</Link>
                <Link to="/shop" className="btn btn-outline">Browse products</Link>
            </div>
        </div>
    </div>
);

export default NotFound;

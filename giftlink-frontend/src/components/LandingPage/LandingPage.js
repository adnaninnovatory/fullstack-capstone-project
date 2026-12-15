import React from 'react';
import { Link } from 'react-router-dom';

function LandingPage() {
    return (
        <div className="container text-center mt-5 py-5">
            <h1 className="display-4 font-weight-bold mb-3">GiftLink</h1>
            <p className="lead text-muted mb-4">
                Share household items you no longer need and discover free pre-loved treasures in your community.
            </p>
            <Link to="/app" className="btn btn-primary btn-lg px-4">
                Get Started
            </Link>
        </div>
    );
}

export default LandingPage;
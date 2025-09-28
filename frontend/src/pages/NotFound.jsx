import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="not-found">
      <div className="not-found-content">
        <h1>404 - Page Not Found</h1>
        <p>Cynthia Ofori, Go Home.</p>
        <Link to="/" className="home-link">Go Back Home</Link>
      </div>
    </div>
  );
};

export default NotFound;
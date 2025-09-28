import React from 'react';
import { Link } from 'react-router-dom';

const Header = ({ searchTerm, onSearchChange, onCreatePost }) => {
  return (
    <header className="header">
      <nav className="nav-container">
        <div className="logo">
          <Link to="/">MyBlogg</Link>
        </div>
        
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search posts..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="nav-actions">
          <button onClick={onCreatePost} className="create-post-btn">
            Create Post +
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Header;
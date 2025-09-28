import React from 'react';
import { Link } from 'react-router-dom';

const BlogCard = ({ blog }) => {
  const blogData = blog || {};
  
  const getImageUrl = () => {
  if (!blogData.attributes?.featuredImage?.data) return null;
  
  const imageData = blogData.attributes.featuredImage.data;
  
  // Handle different Strapi response structures
  if (imageData.attributes?.url) {
    return imageData.attributes.url;
  }
  
  if (imageData?.url) {
    return imageData.url;
  }
  
  return null;
};

  const getAuthorName = () => {
    if (!blogData.author) return 'Unknown';
    
    if (blogData.author?.data?.attributes?.username) {
      return blogData.author.data.attributes.username;
    }
    
    if (blogData.author?.attributes?.username) {
      return blogData.author.attributes.username;
    }
    
    if (blogData.author?.username) {
      return blogData.author.username;
    }
    
    if (blogData.author?.data?.username) {
      return blogData.author.data.username;
    }
    
    if (blogData.author?.name) {
      return blogData.author.name;
    }
    
    if (typeof blogData.author === 'string') {
      return blogData.author;
    }
    
    return 'Unknown';
  };

  const getPublishedDate = () => {
    if (blogData.publishedAt) {
      return new Date(blogData.publishedAt).toLocaleDateString();
    }
    
    if (blogData.published) {
      return new Date(blogData.published).toLocaleDateString();
    }
    
    if (blogData.createdAt) {
      return new Date(blogData.createdAt).toLocaleDateString();
    }
    
    return 'No date';
  };

  const featuredImageUrl = getImageUrl();
  const authorName = getAuthorName();
  const publishedDate = getPublishedDate();

  return (
    <div className="blog-card">
      {featuredImageUrl && (
        <div className="blog-image-container">
          <img 
            src={`http://localhost:1337${featuredImageUrl}`} 
            alt={blogData.blogTitle || 'Blog image'}
            className="blog-image"
          />
        </div>
      )}
      
      <div className="blog-content">
        <h3 className="blog-title">{blogData.blogTitle || 'Untitled Post'}</h3>
        <p className="blog-excerpt">{blogData.excerpt || 'No excerpt available'}</p>
        
        <div className="blog-meta">
          <span className="blog-date">
            {publishedDate}
          </span>
          <span className="blog-author">By {authorName}</span>
        </div>
        
        <div className="blog-actions">
          <Link to={`/blog/${blogData.slug}`} className="read-more-btn">
            Read More
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BlogCard;
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getBlogBySlug } from '../services/api';
import Loading from '../components/Loading';

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const response = await getBlogBySlug(slug);
        
        let blogData = null;
        
        if (Array.isArray(response) && response.length > 0) {
          blogData = response[0];
        }
        
        if (blogData) {
          setBlog(blogData);
        } else {
          toast.error('Blog post not found');
          navigate('/');
        }
      } catch (error) {
        console.error('Error fetching blog:', error);
        toast.error('Failed to fetch blog post');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [slug, navigate]);

  const extractTextFromContent = (content) => {
    if (!content) return '';
    
    if (typeof content === 'string') {
      return content;
    }
    
    if (Array.isArray(content)) {
      let text = '';
      content.forEach(block => {
        if (block.type === 'paragraph' && block.children) {
          block.children.forEach(child => {
            if (child.type === 'text' && child.text) {
              text += child.text + ' ';
            }
          });
        }
      });
      return text.trim();
    }
    
    return JSON.stringify(content);
  };

  if (loading) return <Loading />;
  if (!blog) return <div>Blog post not found</div>;

  const getImageUrl = () => {
    if (!blog.featuredImage) return null;
    
    if (blog.featuredImage?.data?.attributes?.url) {
      return blog.featuredImage.data.attributes.url;
    }
    
    if (blog.featuredImage?.attributes?.url) {
      return blog.featuredImage.attributes.url;
    }
    
    if (blog.featuredImage?.url) {
      return blog.featuredImage.url;
    }
    
    if (typeof blog.featuredImage === 'string') {
      return blog.featuredImage;
    }
    
    return null;
  };

  const getAuthorName = () => {
    if (!blog.author) return 'Unknown';
    
    if (blog.author?.data?.attributes?.username) {
      return blog.author.data.attributes.username;
    }
    
    if (blog.author?.attributes?.username) {
      return blog.author.attributes.username;
    }
    
    if (blog.author?.username) {
      return blog.author.username;
    }
    
    if (blog.author?.data?.username) {
      return blog.author.data.username;
    }
    
    if (blog.author?.name) {
      return blog.author.name;
    }
    
    if (typeof blog.author === 'string') {
      return blog.author;
    }
    
    return 'Unknown';
  };

  const getPublishedDate = () => {
    if (blog.publishedAt) {
      return new Date(blog.publishedAt).toLocaleDateString();
    }
    
    if (blog.published) {
      return new Date(blog.published).toLocaleDateString();
    }
    
    if (blog.createdAt) {
      return new Date(blog.createdAt).toLocaleDateString();
    }
    
    return 'Unknown date';
  };

  const featuredImageUrl = getImageUrl();
  const authorName = getAuthorName();
  const publishedDate = getPublishedDate();
  const contentText = extractTextFromContent(blog.content);

  return (
    <div className="blog-detail">
      <div className="blog-detail-header">
        <button onClick={() => navigate('/')} className="back-link">
          ← Back to Home
        </button>
      </div>
      
      <main className="main-content">
        <div className="blog-detail-container">
          <article className="blog-detail-content">
            {featuredImageUrl && (
              <img 
                src={`http://localhost:1337${featuredImageUrl}`} 
                alt={blog.blogTitle || 'Blog image'}
                className="blog-detail-image"
              />
            )}
            
            <header className="blog-detail-info">
              <h1>{blog.blogTitle || 'Untitled Post'}</h1>
              <div className="blog-detail-meta">
                <span className="publish-date">
                  Published on {publishedDate}
                </span>
                {authorName !== 'Unknown' && (
                  <span className="author">Written by {authorName}</span>
                )}
              </div>
            </header>

            <div className="blog-detail-body">
              <p>{contentText}</p>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
};

export default BlogDetail;
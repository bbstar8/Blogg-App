import React, { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';
import Header from '../components/Header';
import BlogCard from '../components/BlogCard';
import CreateEditModal from '../components/CreateEditModal';
import Loading from '../components/Loading';
import { getBlogs, createBlog } from '../services/api';

const Home = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  const searchTimeoutRef = useRef(null);

  const fetchBlogs = useCallback(async (page = 1, search = searchTerm) => {
    try {
      setLoading(true);
      const response = await getBlogs(page, 6, search);
      
      setBlogs(response.data || []);
      setTotalPages(response.meta?.pagination?.pageCount || 1);
      setTotalPosts(response.meta?.pagination?.total || 0);
      setCurrentPage(response.meta?.pagination?.page || 1);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      toast.error('Failed to fetch blog posts.');
      setBlogs([]);
      setTotalPages(1);
      setTotalPosts(0);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchBlogs(1, searchTerm);
  }, [fetchBlogs, searchTerm]);

  const handleSearchChange = (term) => {
    setSearchTerm(term);
    setCurrentPage(1);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      fetchBlogs(1, term);
    }, 500);
  };

  const handleCreatePost = () => {
    setIsCreateModalOpen(true);
  };

  const handleSavePost = async (formData) => {
    try {
      
      const richTextContent = [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              text: formData.content || ""
            }
          ]
        }
      ];

      const blogData = {
        data: {
          blogTitle: formData.blogTitle,
          slug: formData.slug,
          excerpt: formData.excerpt,
          content: richTextContent,
          author: formData.author,
          publishedAt: new Date(formData.publishedAt).toISOString(),
          featuredImage: formData.featuredImage
        }
      };

      await createBlog(blogData);
      toast.success('Post created successfully!');
      
      setIsCreateModalOpen(false);
      fetchBlogs(currentPage, searchTerm);
    } catch (error) {
      console.error('Error creating blog:', error);
      
      if (error.response?.data?.error?.details?.errors) {
        const fieldErrors = error.response.data.error.details.errors;
        fieldErrors.forEach(err => {
          toast.error(`Field error: ${err.path} - ${err.message}`);
        });
      } else if (error.response?.data?.error?.message) {
        toast.error(`Server error: ${error.response.data.error.message}`);
      } else {
        toast.error('Failed to create post');
      }
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchBlogs(page, searchTerm);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="home">
      <Header 
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onCreatePost={handleCreatePost}
      />
      
      <main className="main-content">
        <div className="blogs-container">
          {loading ? (
            <Loading />
          ) : (
            <>
              <div className="posts-info">
                <p>Showing {blogs.length} of {totalPosts} posts</p>
              </div>
              
              <div className="blogs-grid">
                {blogs.map(blog => (
                  <BlogCard 
                    key={blog.id}
                    blog={blog}
                  />
                ))}
              </div>
              
              {blogs.length === 0 && !loading && (
                <div className="no-posts">
                  <p>{searchTerm ? 'No blog posts found matching your search.' : 'No blog posts available.'}</p>
                  {!searchTerm && (
                    <p>Create your first post using the "Create Post +" button!</p>
                  )}
                </div>
              )}
              
              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="pagination-btn prev-btn"
                  >
                    ← Previous
                  </button>
                  
                  <div className="page-numbers">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`page-btn ${page === currentPage ? 'active' : ''}`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  
                  <button 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="pagination-btn next-btn"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <CreateEditModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleSavePost}
      />
    </div>
  );
};

export default Home;
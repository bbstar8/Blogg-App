import axios from 'axios';

const API_URL = 'http://localhost:1337/api';

const api = axios.create({
  baseURL: API_URL,
});


export const getBlogs = async (page = 1, pageSize = 6, search = '') => {
  try {
    let url = `/blogs?populate=*&sort=publishedAt:desc&pagination[page]=${page}&pagination[pageSize]=${pageSize}`;
    
    if (search && search.trim() !== '') {
      url += `&filters[blogTitle][$containsi]=${encodeURIComponent(search.trim())}`;
    }
    
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching blogs:', error);
    throw error;
  }
};


export const getBlogBySlug = async (slug) => {
  try {
    const response = await api.get(`/blogs?filters[slug][$eq]=${slug}&populate=*`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching blog:', error);
    throw error;
  }
};


export const createBlog = async (blogData) => {
  try {
   
    if (blogData.data.featuredImage) {
      const formData = new FormData();
      
     
      Object.keys(blogData.data).forEach(key => {
        if (key === 'featuredImage' && blogData.data[key]) {
          formData.append('files.featuredImage', blogData.data[key]);
        } else if (key === 'content') {
          formData.append(`data[${key}]`, JSON.stringify(blogData.data[key]));
        } else {
          formData.append(`data[${key}]`, blogData.data[key]);
        }
      });
      
      const response = await api.post('/blogs', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } else {
      
      const response = await api.post('/blogs', blogData);
      return response.data;
    }
  } catch (error) {
    console.error('Error creating blog:', error);
    throw error;
  }
};

export default api;
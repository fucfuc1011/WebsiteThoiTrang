import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { getPosts, createPost, updatePost, deletePost, getComments, addReply, deleteComment, uploadImage } from '../../services/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Eye,
  MessageSquare,
  Calendar,
  User,
  Image as ImageIcon,
  FileText,
  BarChart3,
  RefreshCw,
  Download,
  Filter,
  Grid,
  List,
  X,
  Save,
  Upload,
  Reply,
  Send
} from 'lucide-react';

// Định nghĩa base URL của backend
const BACKEND_BASE_URL = 'http://localhost:5000';

const ManagePosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [hasInitialized, setHasInitialized] = useState(false);
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  
  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  // Edit form states
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  
  const [replyContent, setReplyContent] = useState({});
  const [activeReply, setActiveReply] = useState(null);

  useEffect(() => {
    if (!hasInitialized) {
      fetchPosts();
      setHasInitialized(true);
    }
  }, [hasInitialized]);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getPosts();
      setPosts(response.data.posts || []);
    } catch (error) {
      console.error('Lỗi khi lấy danh sách bài viết:', error.response?.data || error.message);
      toast.error('Không thể tải danh sách bài viết');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchComments = useCallback(async (postId) => {
    try {
      const response = await getComments(postId);
      setComments(response.data.comments || []);
    } catch (error) {
      console.error('Lỗi khi lấy bình luận:', error.response?.data || error.message);
      toast.error('Không thể tải bình luận');
    }
  }, []);

  const handleImageChange = useCallback((e, isEdit = false) => {
    const file = e.target.files[0];
    if (file) {
      if (isEdit) {
        setEditImageFile(file);
        setEditImagePreview(URL.createObjectURL(file));
      } else {
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
      }
    }
  }, []);

  const handleCreatePost = useCallback(async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Vui lòng điền đầy đủ tiêu đề và nội dung');
      return;
    }

    try {
      let imageUrl = null;
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const uploadResponse = await uploadImage(formData);
        imageUrl = uploadResponse.data.url;
      }

      const postData = { title, content, image: imageUrl };
      await createPost(postData);

      toast.success('Tạo bài viết thành công');
      resetCreateForm();
      setShowCreateModal(false);
      fetchPosts();
    } catch (error) {
      console.error('Lỗi khi tạo bài viết:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể tạo bài viết');
    }
  }, [title, content, imageFile, fetchPosts]);

  const handleEditPost = useCallback(async () => {
    if (!editTitle.trim() || !editContent.trim()) {
      toast.error('Vui lòng điền đầy đủ tiêu đề và nội dung');
      return;
    }

    try {
      let imageUrl = selectedPost.image;
      if (editImageFile) {
        const formData = new FormData();
        formData.append('image', editImageFile);
        const uploadResponse = await uploadImage(formData);
        imageUrl = uploadResponse.data.url;
      }

      const postData = { title: editTitle, content: editContent, image: imageUrl };
      await updatePost(selectedPost.id, postData);

      toast.success('Cập nhật bài viết thành công');
      resetEditForm();
      setShowEditModal(false);
      fetchPosts();
    } catch (error) {
      console.error('Lỗi khi cập nhật bài viết:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể cập nhật bài viết');
    }
  }, [editTitle, editContent, selectedPost, editImageFile, fetchPosts]);

  const handleDeletePost = useCallback(async (post) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa bài viết "${post.title}"?`)) {
      return;
    }

    try {
      await deletePost(post.id);
      toast.success('Xóa bài viết thành công');
      fetchPosts();
      if (showEditModal) setShowEditModal(false);
      if (showDetailModal) setShowDetailModal(false);
    } catch (error) {
      console.error('Lỗi khi xóa bài viết:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể xóa bài viết');
    }
  }, [fetchPosts, showEditModal, showDetailModal]);

  const handleViewDetail = useCallback(async (post) => {
    setSelectedPost(post);
    await fetchComments(post.id);
    setShowDetailModal(true);
  }, [fetchComments]);

  const handleOpenEditModal = useCallback((post) => {
    setSelectedPost(post);
    setEditTitle(post.title);
    setEditContent(post.content);
    setEditImageFile(null);
    setEditImagePreview(null);
    setShowEditModal(true);
  }, []);

  const handleAddReply = useCallback(async (commentId) => {
    const content = replyContent[commentId]?.trim();
    if (!content) {
      toast.error('Vui lòng nhập nội dung trả lời');
      return;
    }

    try {
      const response = await addReply(selectedPost.id, commentId, content);
      setReplyContent(prev => ({ ...prev, [commentId]: '' }));
      setActiveReply(null);
      setComments(response.data.comments || []);
      toast.success('Phản hồi đã được thêm');
    } catch (error) {
      console.error('Lỗi khi thêm phản hồi:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể thêm phản hồi');
    }
  }, [selectedPost, replyContent]);

  const handleDeleteComment = useCallback(async (commentId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa bình luận này? Tất cả phản hồi của bình luận này cũng sẽ bị xóa.')) {
      return;
    }

    try {
      const response = await deleteComment(selectedPost.id, commentId);
      setComments(response.data.comments || []);
      toast.success('Xóa bình luận thành công');
    } catch (error) {
      console.error('Lỗi khi xóa bình luận:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể xóa bình luận');
    }
  }, [selectedPost]);

  const resetCreateForm = useCallback(() => {
    setTitle('');
    setContent('');
    setImageFile(null);
    setImagePreview(null);
  }, []);

  const resetEditForm = useCallback(() => {
    setSelectedPost(null);
    setEditTitle('');
    setEditContent('');
    setEditImageFile(null);
    setEditImagePreview(null);
  }, []);

  const handleOpenCreateModal = useCallback(() => {
    resetCreateForm();
    setShowCreateModal(true);
  }, [resetCreateForm]);

  const handleCloseCreateModal = useCallback(() => {
    setShowCreateModal(false);
    resetCreateForm();
  }, [resetCreateForm]);

  const handleCloseEditModal = useCallback(() => {
    setShowEditModal(false);
    resetEditForm();
  }, [resetEditForm]);

  const handleCloseDetailModal = useCallback(() => {
    setShowDetailModal(false);
  }, []);

  const filteredPosts = useMemo(() => {
    return posts.filter(post =>
      post.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [posts, searchTerm]);

  const sortedPosts = useMemo(() => {
    return [...filteredPosts].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });
  }, [filteredPosts, sortBy]);

  const stats = useMemo(() => ({
    total: posts.length,
    thisMonth: posts.filter(p => new Date(p.createdAt).getMonth() === new Date().getMonth()).length,
    withImages: posts.filter(p => p.image).length,
    totalComments: posts.reduce((sum, p) => sum + (p.commentCount || 0), 0)
  }), [posts]);

  const renderComments = useCallback((parentId = null, depth = 0) => {
    return comments
      .filter((comment) => comment.parentId === parentId)
      .map((comment) => (
        <div key={comment.id} className={`${depth > 0 ? 'ml-8 pl-4 border-l border-gray-200' : ''} mt-4`}>
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-bold text-xs uppercase">
                  {comment.author?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm">{comment.author}</p>
                  <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wide">{new Date(comment.createdAt).toLocaleDateString('vi-VN')}</p>
                </div>
              </div>
              <button
                onClick={() => handleDeleteComment(comment.id)}
                className="text-gray-400 hover:text-red-600 text-sm transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
            
            <p className="text-gray-700 mb-4 text-sm leading-relaxed">{comment.content}</p>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveReply(activeReply === comment.id ? null : comment.id)}
                className="flex items-center gap-1 text-[#D4AF37] hover:text-black text-xs font-bold uppercase tracking-wide transition-colors"
              >
                <Reply size={14} />
                Trả lời
              </button>
            </div>

            {activeReply === comment.id && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <textarea
                  value={replyContent[comment.id] || ''}
                  onChange={(e) => setReplyContent(prev => ({ ...prev, [comment.id]: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black resize-none text-sm bg-white"
                  rows="3"
                  placeholder="Nhập phản hồi của bạn..."
                />
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleAddReply(comment.id)}
                    className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 text-xs font-bold uppercase tracking-wide transition-colors"
                  >
                    <Send size={14} />
                    Gửi
                  </button>
                  <button
                    onClick={() => setActiveReply(null)}
                    className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 text-xs font-bold uppercase tracking-wide transition-colors"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>
          {renderComments(comment.id, depth + 1)}
        </div>
      ));
  }, [comments, activeReply, replyContent, handleDeleteComment, handleAddReply]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-xl font-bold text-gray-900 uppercase tracking-wide">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Quản Lý Bài Viết - Thời Trang XYZ</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide">Quản Lý Bài Viết</h1>
            <p className="text-gray-500 mt-1 text-sm font-medium">Tạo và quản lý nội dung blog cho website</p>
          </div>
          <div className="flex items-center gap-3 mt-4 lg:mt-0">
            <button
              onClick={fetchPosts}
              className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:border-black hover:text-black transition-colors text-xs font-bold uppercase tracking-wide shadow-sm"
              type="button"
            >
              <RefreshCw size={16} />
              Làm mới
            </button>
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition-colors text-xs font-bold uppercase tracking-wide shadow-lg"
              type="button"
            >
              <Plus size={16} />
              Tạo Bài Viết
            </button>
          </div>
        </div>

        {/* Stats Cards - Updated Colors */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Tổng bài viết</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{stats.total}</p>
              </div>
              <div className="p-4 rounded-full bg-black/5 group-hover:bg-black/10 transition-colors">
                <FileText size={24} className="text-black" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Tháng này</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{stats.thisMonth}</p>
              </div>
              <div className="p-4 rounded-full bg-green-50 group-hover:bg-green-100 transition-colors">
                <Calendar size={24} className="text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Có hình ảnh</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{stats.withImages}</p>
              </div>
              <div className="p-4 rounded-full bg-[#D4AF37]/10 group-hover:bg-[#D4AF37]/20 transition-colors">
                <ImageIcon size={24} className="text-[#D4AF37]" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Tổng bình luận</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{stats.totalComments}</p>
              </div>
              <div className="p-4 rounded-full bg-blue-50 group-hover:bg-blue-100 transition-colors">
                <MessageSquare size={24} className="text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Tìm kiếm bài viết..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm font-medium"
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="title">Theo tiêu đề</option>
              </select>

              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 ${viewMode === 'grid' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'} transition-colors`}
                  type="button"
                >
                  <Grid size={18} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 ${viewMode === 'list' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'} transition-colors`}
                  type="button"
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Posts Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <FileText size={20} className="text-[#D4AF37]" />
              Danh Sách Bài Viết <span className="text-gray-400 text-sm font-normal normal-case">({sortedPosts.length})</span>
            </h2>
            <button 
              className="flex items-center gap-2 text-gray-600 border border-gray-300 hover:border-black hover:text-black px-4 py-2 rounded-lg transition-colors text-xs font-bold uppercase tracking-wide"
              type="button"
            >
              <Download size={16} />
              Xuất Excel
            </button>
          </div>

          {sortedPosts.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <FileText size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-2">
                {searchTerm ? 'Không tìm thấy bài viết nào' : 'Chưa có bài viết nào'}
              </h3>
              <p className="text-gray-500 mb-6 text-sm">
                {searchTerm ? 'Thử thay đổi từ khóa tìm kiếm' : 'Hãy tạo nội dung đầu tiên để thu hút khách hàng'}
              </p>
              {!searchTerm && (
                <button
                  onClick={handleOpenCreateModal}
                  className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors uppercase text-xs font-bold tracking-wide"
                  type="button"
                >
                  Tạo Bài Viết
                </button>
              )}
            </div>
          ) : (
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {sortedPosts.map((post) => (
                <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group">
                  <div className="relative overflow-hidden">
                    {post.image ? (
                      <img
                        src={`${BACKEND_BASE_URL}${post.image}`}
                        alt={post.title}
                        className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/400x200?text=No+Image';
                        }}
                      />
                    ) : (
                      <div className="w-full h-56 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        <ImageIcon size={48} className="text-gray-300" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <span className="bg-black text-white text-[10px] font-bold px-3 py-1 uppercase tracking-wider rounded-sm shadow-md">
                        Blog
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="font-bold text-lg text-gray-900 mb-3 line-clamp-2 leading-tight uppercase tracking-tight group-hover:text-[#D4AF37] transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-gray-500 text-sm line-clamp-3 mb-5 leading-relaxed">
                      {post.content}
                    </p>

                    <div className="flex items-center justify-between text-xs text-gray-400 mb-5 pb-5 border-b border-gray-50">
                      <div className="flex items-center gap-2 font-medium">
                        <User size={14} className="text-[#D4AF37]" />
                        <span className="uppercase tracking-wide text-gray-600">{post.author}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono">
                        <Calendar size={14} />
                        <span>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>

                    {post.commentCount > 0 && (
                      <div className="flex items-center gap-2 text-xs font-bold text-black mb-5 bg-gray-50 p-2 rounded w-fit">
                        <MessageSquare size={14} className="text-[#D4AF37]" />
                        <span className="uppercase tracking-wide">{post.commentCount} bình luận</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewDetail(post)}
                        className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 py-2.5 px-3 rounded-lg hover:border-black hover:bg-black hover:text-white transition-all text-xs font-bold uppercase tracking-wide"
                      >
                        <Eye size={14} />
                        Xem
                      </button>
                      <button
                        onClick={() => handleOpenEditModal(post)}
                        className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 py-2.5 px-3 rounded-lg hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-white transition-all text-xs font-bold uppercase tracking-wide"
                      >
                        <Edit size={14} />
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDeletePost(post)}
                        className="flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-400 py-2.5 px-3 rounded-lg hover:border-red-600 hover:bg-red-600 hover:text-white transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
              <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-wide">Tạo Bài Viết Mới</h2>
              <button
                onClick={handleCloseCreateModal}
                className="text-gray-400 hover:text-black transition-colors"
                type="button"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                  Tiêu đề *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black font-medium"
                  placeholder="Nhập tiêu đề bài viết..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                  Hình ảnh
                </label>
                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <label className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors text-xs font-bold uppercase tracking-wide">
                    <Upload size={16} />
                    Chọn ảnh
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageChange(e, false)}
                      className="hidden"
                    />
                  </label>
                  {imageFile ? (
                    <span className="text-xs text-green-600 font-bold flex items-center gap-1"><CheckCircle size={14}/> Đã chọn ảnh</span>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Chưa chọn ảnh</span>
                  )}
                </div>
                {imagePreview && (
                  <div className="mt-4">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-56 object-cover rounded-lg border border-gray-200 shadow-sm"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                  Nội dung *
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black resize-none text-sm leading-relaxed"
                  rows="8"
                  placeholder="Nhập nội dung bài viết..."
                />
              </div>
            </div>

            <div className="flex gap-4 mt-8 pt-4 border-t border-gray-100">
              <button
                onClick={handleCloseCreateModal}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-bold uppercase text-xs tracking-wide hover:bg-gray-50 transition-colors"
                type="button"
              >
                Hủy
              </button>
              <button
                onClick={handleCreatePost}
                className="flex-1 bg-black text-white py-3 px-4 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase text-xs tracking-wide flex items-center justify-center gap-2 shadow-lg"
                type="button"
              >
                <Save size={16} />
                Lưu Bài Viết
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedPost && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
              <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-wide">Chỉnh Sửa Bài Viết</h2>
              <button
                onClick={handleCloseEditModal}
                className="text-gray-400 hover:text-black transition-colors"
                type="button"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                  Tiêu đề *
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                  Hình ảnh
                </label>
                
                {selectedPost?.image && !editImagePreview && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2 font-medium">Hình ảnh hiện tại:</p>
                    <img
                      src={`${BACKEND_BASE_URL}${selectedPost.image}`}
                      alt="Current"
                      className="w-full h-48 object-cover rounded-lg border border-gray-200"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x200?text=No+Image';
                      }}
                    />
                  </div>
                )}

                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <label className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors text-xs font-bold uppercase tracking-wide">
                    <Upload size={16} />
                    {selectedPost?.image ? 'Thay đổi ảnh' : 'Chọn ảnh'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageChange(e, true)}
                      className="hidden"
                    />
                  </label>
                  {editImageFile && <span className="text-xs text-green-600 font-bold">✓ Đã chọn ảnh mới</span>}
                </div>

                {editImagePreview && (
                  <div className="mt-4">
                    <p className="text-xs text-gray-500 mb-2 font-medium">Xem trước ảnh mới:</p>
                    <img
                      src={editImagePreview}
                      alt="New preview"
                      className="w-full h-48 object-cover rounded-lg border border-gray-200 shadow-sm"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                  Nội dung *
                </label>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black resize-none text-sm leading-relaxed"
                  rows="8"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8 pt-4 border-t border-gray-100">
              <button
                onClick={handleCloseEditModal}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-bold uppercase text-xs tracking-wide hover:bg-gray-50 transition-colors"
                type="button"
              >
                Hủy
              </button>
              <button
                onClick={() => handleDeletePost(selectedPost)}
                className="px-6 py-3 bg-red-50 text-red-600 border border-red-100 rounded-lg hover:bg-red-600 hover:text-white transition-colors font-bold uppercase text-xs tracking-wide flex items-center gap-2"
                type="button"
              >
                <Trash2 size={16} />
                Xóa
              </button>
              <button
                onClick={handleEditPost}
                className="flex-1 bg-black text-white py-3 px-4 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase text-xs tracking-wide flex items-center justify-center gap-2 shadow-lg"
                type="button"
              >
                <Save size={16} />
                Cập Nhật
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedPost && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-0 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100">
             <div className="sticky top-0 bg-white z-10 px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide flex-1 pr-4 truncate">{selectedPost?.title}</h2>
                <button
                  onClick={handleCloseDetailModal}
                  className="text-gray-400 hover:text-black transition-colors bg-gray-50 p-2 rounded-full hover:bg-gray-100"
                  type="button"
                >
                  <X size={20} />
                </button>
             </div>

            <div className="p-8">
                <div className="flex items-center gap-6 text-sm text-gray-500 mb-8 pb-6 border-b border-gray-50">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold uppercase">
                         {selectedPost?.author?.charAt(0) || 'A'}
                    </div>
                    <span className="font-bold text-gray-900 uppercase tracking-wide text-xs">{selectedPost?.author}</span>
                </div>
                <div className="h-4 w-px bg-gray-300"></div>
                <div className="flex items-center gap-2 font-mono text-xs">
                    <Calendar size={14} />
                    <span>{selectedPost && new Date(selectedPost.createdAt).toLocaleDateString('vi-VN')}</span>
                </div>
                </div>

                {selectedPost?.image && (
                <div className="mb-8 rounded-xl overflow-hidden shadow-sm border border-gray-100">
                    <img
                    src={`${BACKEND_BASE_URL}${selectedPost.image}`}
                    alt={selectedPost.title}
                    className="w-full h-80 object-cover"
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/800x300?text=No+Image';
                    }}
                    />
                </div>
                )}

                <div className="prose max-w-none mb-10">
                <p className="text-gray-700 whitespace-pre-wrap leading-loose text-base">
                    {selectedPost?.content}
                </p>
                </div>

                <div className="border-t border-gray-200 pt-8">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-3 uppercase tracking-wide">
                    <MessageSquare size={20} className="text-[#D4AF37]" />
                    Bình Luận <span className="text-gray-400 text-sm font-normal">({comments.length})</span>
                    </h3>
                </div>

                {comments.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <MessageSquare size={32} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500 text-sm italic">Chưa có bình luận nào cho bài viết này</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                    {renderComments()}
                    </div>
                )}
                </div>

                <div className="flex justify-end mt-10 pt-6 border-t border-gray-100">
                <button
                    onClick={handleCloseDetailModal}
                    className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase text-xs tracking-wide shadow-lg"
                    type="button"
                >
                    Đóng
                </button>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePosts;
import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AuthContext } from '../context/AuthContext';
import { getPosts, getComments, addComment, addReply } from '../services/api';
import { toast } from 'react-toastify';
import { User, Calendar, MessageSquare, Reply, Send, ChevronLeft } from 'lucide-react';

// Định nghĩa base URL của backend
const BACKEND_BASE_URL = 'http://localhost:5000';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyContent, setReplyContent] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPostAndComments = async () => {
      try {
        setLoading(true);
        const postResponse = await getPosts();
        const selectedPost = postResponse.data.posts.find((p) => p.id === parseInt(id));
        if (!selectedPost) {
          navigate('/not-found');
          return;
        }
        setPost(selectedPost);

        const commentsResponse = await getComments(id);
        setComments(commentsResponse.data.comments || []);
      } catch (error) {
        console.error('[PostDetail] Lỗi khi lấy bài viết hoặc bình luận:', error);
        toast.error('Không thể tải bài viết');
      } finally {
        setLoading(false);
      }
    };
    fetchPostAndComments();
  }, [id, navigate]);

  const handleAddComment = async () => {
    if (!user) {
      toast.error('Vui lòng đăng nhập để bình luận');
      navigate('/dang-nhap');
      return;
    }
    if (!newComment.trim()) {
      toast.error('Vui lòng nhập nội dung bình luận');
      return;
    }

    try {
      await addComment(id, newComment);
      setNewComment('');
      const commentsResponse = await getComments(id);
      setComments(commentsResponse.data.comments || []);
      toast.success('Bình luận đã được thêm');
    } catch (error) {
      console.error('[PostDetail] Lỗi khi thêm bình luận:', error);
      toast.error(error.response?.data?.message || 'Không thể thêm bình luận');
    }
  };

  const handleAddReply = async (commentId) => {
    if (!user) {
      toast.error('Vui lòng đăng nhập để trả lời');
      navigate('/dang-nhap');
      return;
    }
    const content = replyContent[commentId]?.trim();
    if (!content) {
      toast.error('Vui lòng nhập nội dung trả lời');
      return;
    }

    try {
      await addReply(id, commentId, content);
      setReplyContent({ ...replyContent, [commentId]: '' });
      const commentsResponse = await getComments(id);
      setComments(commentsResponse.data.comments || []);
      toast.success('Phản hồi đã được thêm');
    } catch (error) {
      console.error('[PostDetail] Lỗi khi thêm phản hồi:', error);
      toast.error(error.response?.data?.message || 'Không thể thêm phản hồi');
    }
  };

  const renderComments = (parentId = null, depth = 0) => {
    return comments
      .filter((comment) => comment.parentId === parentId)
      .map((comment) => (
        <div key={comment.id} className={`${depth > 0 ? 'ml-8 pl-4 border-l border-gray-200' : ''} mt-6`}>
          <div className="bg-white p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center font-bold text-sm uppercase">
                  {comment.author?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm uppercase tracking-wide">{comment.author}</p>
                  <p className="text-[10px] text-gray-400 font-mono mt-0.5">{new Date(comment.createdAt).toLocaleDateString('vi-VN')}</p>
                </div>
              </div>
            </div>
            
            <p className="text-gray-600 text-sm leading-relaxed mb-4">{comment.content}</p>
            
            <button
              onClick={() => setReplyContent({ ...replyContent, [comment.id]: replyContent[comment.id] !== undefined ? undefined : '' })}
              className="flex items-center gap-1 text-[#D4AF37] hover:text-black text-xs font-bold uppercase tracking-wide transition-colors"
            >
              <Reply size={14} />
              Trả lời
            </button>

            {replyContent[comment.id] !== undefined && (
              <div className="mt-4 pt-4 border-t border-gray-50 animate-fadeIn">
                <textarea
                  value={replyContent[comment.id] || ''}
                  onChange={(e) => setReplyContent({ ...replyContent, [comment.id]: e.target.value })}
                  className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black focus:ring-1 focus:ring-black text-sm transition-all resize-none"
                  rows="3"
                  placeholder="Nhập phản hồi của bạn..."
                />
                <div className="flex gap-3 mt-3 justify-end">
                  <button
                    onClick={() => setReplyContent({ ...replyContent, [comment.id]: undefined })}
                    className="px-4 py-2 text-gray-500 hover:text-black text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={() => handleAddReply(comment.id)}
                    className="flex items-center gap-2 bg-black text-white px-5 py-2 hover:bg-gray-800 transition-colors text-xs font-bold uppercase tracking-wider"
                  >
                    <Send size={14} />
                    Gửi
                  </button>
                </div>
              </div>
            )}
          </div>
          {renderComments(comment.id, depth + 1)}
        </div>
      ));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-black border-t-[#D4AF37] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-bold uppercase tracking-widest text-black">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white font-sans pb-20">
      <Helmet>
        <title>{post.title} - Thời Trang XYZ</title>
        <meta name="description" content={post.content.slice(0, 150)} />
      </Helmet>

      {/* Hero Section */}
      <div className="relative h-[400px] mb-12">
        {post.image ? (
          <img
            src={`${BACKEND_BASE_URL}${post.image}`}
            alt={post.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/1920x600?text=No+Image';
            }}
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <p className="text-gray-400 uppercase tracking-widest">Không có hình ảnh</p>
          </div>
        )}
        <div className="absolute inset-0 bg-black/50 flex flex-col justify-end p-8 md:p-16">
          <div className="container mx-auto max-w-4xl">
            <div className="flex items-center gap-4 text-white/80 text-xs font-bold uppercase tracking-widest mb-4">
                <span className="flex items-center gap-2"><User size={14}/> {post.author}</span>
                <span className="w-1 h-1 bg-white rounded-full"></span>
                <span className="flex items-center gap-2"><Calendar size={14}/> {new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-white uppercase tracking-wide leading-tight mb-6 drop-shadow-lg">
              {post.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl">
        <Link to="/bai-viet" className="inline-flex items-center text-gray-500 hover:text-black mb-8 text-xs font-bold uppercase tracking-widest transition-colors group">
            <ChevronLeft size={16} className="mr-1 group-hover:-translate-x-1 transition-transform"/> Quay lại danh sách
        </Link>

        {/* Content */}
        <div className="prose max-w-none text-gray-700 leading-loose text-lg font-light mb-16 first-letter:text-5xl first-letter:font-bold first-letter:text-black first-letter:mr-1 first-letter:float-left">
            {post.content.split('\n').map((paragraph, idx) => (
                <p key={idx} className="mb-6">{paragraph}</p>
            ))}
        </div>

        {/* Comments Section */}
        <div className="border-t border-gray-200 pt-12">
          <h2 className="text-2xl font-bold text-black uppercase tracking-wide mb-8 flex items-center gap-3">
            <MessageSquare size={24} className="text-[#D4AF37]" />
            Bình Luận <span className="text-gray-400 text-lg font-normal">({comments.length})</span>
          </h2>
          
          <div className="bg-gray-50 p-6 border border-gray-100 mb-10">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full p-4 border border-gray-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all resize-none bg-white text-sm"
              rows="4"
              placeholder="Chia sẻ ý kiến của bạn về bài viết này..."
            />
            <div className="flex justify-end mt-4">
                <button
                onClick={handleAddComment}
                className="bg-black text-white px-8 py-3 hover:bg-[#333] transition-all text-xs font-bold uppercase tracking-widest shadow-lg flex items-center gap-2"
                >
                <Send size={16} />
                Gửi Bình Luận
                </button>
            </div>
          </div>

          <div className="space-y-6">
            {renderComments()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
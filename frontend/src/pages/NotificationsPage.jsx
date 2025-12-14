import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import { Bell, CheckCircle, Trash2, ChevronLeft, ChevronRight, CheckSquare, Tag, FileText, ShoppingBag, MessageSquare, Package } from 'lucide-react';
import { getNotifications, markNotificationAsRead, deleteNotification } from '../services/api';

const NotificationsPage = () => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); 
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    let filtered = notifications;
    if (filter !== 'all') {
      filtered = notifications.filter((notif) => {
        if (filter === 'coupon') return notif.title.includes('Mã giảm giá mới');
        if (filter === 'post') return notif.title.includes('Bài viết mới');
        if (filter === 'product') return notif.title.includes('Sản phẩm mới');
        if (filter === 'comment') return notif.title.includes('Bình luận mới') || notif.title.includes('Phản hồi mới');
        if (filter === 'order') return notif.title.includes('Đơn hàng mới');
        return true;
      });
    }
    setFilteredNotifications(filtered);
    setPage(1);
  }, [notifications, filter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getNotifications();
      setNotifications(response.data);
    } catch (err) {
      setError('Không thể tải thông báo. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications(notifications.map(notif => 
        notif.id === id ? { ...notif, isRead: 1 } : notif
      ));
    } catch (err) {
      setError('Không thể đánh dấu đã đọc. Vui lòng thử lại.');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadNotifs = filteredNotifications.filter(notif => !notif.isRead);
      for (const notif of unreadNotifs) {
        await markNotificationAsRead(notif.id);
      }
      setNotifications(notifications.map(notif => 
        unreadNotifs.find(n => n.id === notif.id) ? { ...notif, isRead: 1 } : notif
      ));
    } catch (err) {
      setError('Không thể đánh dấu tất cả đã đọc. Vui lòng thử lại.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications(notifications.filter(notif => notif.id !== id));
    } catch (err) {
      setError('Không thể xóa thông báo. Vui lòng thử lại.');
    }
  };

  const getAdjustedLink = (notif) => {
    if (user.role !== 'admin') {
      return notif.link;
    }

    if (notif.title.includes('Mã giảm giá mới')) {
      return '/admin/quan-ly-ma-giam-gia';
    }
    if (notif.title.includes('Sản phẩm mới')) {
      const id = notif.link.split('/').pop();
      return `/admin/sua-san-pham/${id}`;
    }
    if (notif.title.includes('Bài viết mới') || notif.title.includes('Bình luận mới') || notif.title.includes('Phản hồi mới')) {
      return '/admin/quan-ly-bai-viet';
    }
    if (notif.title.includes('Đơn hàng mới')) {
      return '/admin/quan-ly-don-hang';
    }
    return notif.link;
  };

  // Helper để lấy icon dựa trên loại thông báo
  const getNotificationIcon = (title) => {
    if (title.includes('Mã giảm giá')) return <Tag size={20} />;
    if (title.includes('Bài viết')) return <FileText size={20} />;
    if (title.includes('Sản phẩm')) return <ShoppingBag size={20} />;
    if (title.includes('Bình luận') || title.includes('Phản hồi')) return <MessageSquare size={20} />;
    if (title.includes('Đơn hàng')) return <Package size={20} />;
    return <Bell size={20} />;
  }

  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const paginatedNotifications = filteredNotifications.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center p-12 border border-gray-200">
          <p className="text-xl font-light uppercase tracking-widest mb-6">Vui lòng đăng nhập</p>
          <Link to="/dang-nhap" className="inline-block bg-black text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-[#333] transition-all">Đăng nhập ngay</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-black border-t-[#D4AF37] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-bold uppercase tracking-widest">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center p-12 border border-red-200 bg-red-50">
          <p className="text-lg text-red-600 font-medium mb-6 uppercase tracking-wide">{error}</p>
          <button 
            onClick={fetchNotifications}
            className="px-8 py-3 bg-red-600 text-white text-xs font-bold uppercase tracking-widest hover:bg-red-700 transition-colors shadow-lg"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 max-w-5xl font-sans bg-white min-h-screen">
      <Helmet>
        <title>Thông Báo - Thời Trang XYZ</title>
      </Helmet>

      <header className="mb-12 text-center">
        <h1 className="text-3xl md:text-4xl font-light text-black mb-4 uppercase tracking-[6px]">
          Thông Báo
        </h1>
        <div className="w-20 h-0.5 bg-[#D4AF37] mx-auto mb-4"></div>
        <p className="text-gray-500 font-light text-sm tracking-wide">
          Cập nhật mới nhất dành riêng cho bạn
        </p>
      </header>

      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 border-b border-gray-100 pb-6">
        <div className="flex flex-wrap justify-center gap-2">
          {['all', 'coupon', 'post', 'product', 'comment', 'order'].map((f) => (
            <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border transition-all ${
                    filter === f 
                    ? 'bg-black text-white border-black' 
                    : 'bg-white text-gray-500 border-gray-200 hover:border-black hover:text-black'
                }`}
            >
                {f === 'all' ? 'Tất cả' : 
                 f === 'coupon' ? 'Ưu đãi' :
                 f === 'post' ? 'Tin tức' :
                 f === 'product' ? 'Sản phẩm' :
                 f === 'comment' ? 'Bình luận' : 'Đơn hàng'}
            </button>
          ))}
        </div>
        {filteredNotifications.some(notif => !notif.isRead) && (
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#D4AF37] hover:text-black transition-colors group"
          >
            <CheckSquare size={16} />
            <span className="border-b border-transparent group-hover:border-black pb-0.5 transition-all">Đánh dấu tất cả đã đọc</span>
          </button>
        )}
      </div>

      {filteredNotifications.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 border border-gray-100">
          <Bell className="mx-auto text-gray-300 mb-6" size={48} strokeWidth={1} />
          <p className="text-lg text-gray-500 uppercase tracking-wide font-light">Bạn chưa có thông báo nào.</p>
          <Link to="/" className="text-black font-bold uppercase tracking-widest text-xs mt-4 inline-block border-b border-black pb-1 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all">
            Quay lại trang chủ
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {paginatedNotifications.map((notif) => {
              const Icon = getNotificationIcon(notif.title);
              return (
                <div
                  key={notif.id}
                  className={`group p-6 border transition-all duration-300 hover:shadow-lg flex items-start gap-6 ${
                    notif.isRead ? 'bg-white border-gray-100 opacity-80 hover:opacity-100' : 'bg-white border-[#D4AF37]/30 border-l-4 border-l-[#D4AF37] shadow-sm'
                  }`}
                >
                  <div className={`flex-shrink-0 p-3 rounded-full ${notif.isRead ? 'bg-gray-100 text-gray-400' : 'bg-[#D4AF37]/10 text-[#D4AF37]'}`}>
                    {Icon}
                  </div>
                  
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start mb-1">
                        <h3 className={`text-sm font-bold uppercase tracking-wide truncate pr-4 ${notif.isRead ? 'text-gray-600' : 'text-black'}`}>
                        {notif.title}
                        </h3>
                        <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">
                            {new Date(notif.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                    </div>
                    
                    <p className="text-gray-600 text-sm font-light leading-relaxed mb-3 line-clamp-2">
                      {notif.message}
                    </p>
                    
                    {notif.link && (
                        <Link to={getAdjustedLink(notif)} className="inline-block text-[10px] font-bold uppercase tracking-widest text-black border-b border-black pb-0.5 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all">
                          Xem chi tiết
                        </Link>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!notif.isRead && (
                      <button
                        onClick={() => handleMarkAsRead(notif.id)}
                        className="text-gray-400 hover:text-green-600 transition-colors"
                        title="Đánh dấu đã đọc"
                      >
                        <CheckCircle size={18} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notif.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                      title="Xóa thông báo"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-12 pt-8 border-t border-gray-100">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="p-3 border border-gray-200 text-gray-500 hover:border-black hover:text-black disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-500 transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-bold uppercase tracking-widest text-black">
                Trang {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                className="p-3 border border-gray-200 text-gray-500 hover:border-black hover:text-black disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-500 transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NotificationsPage;
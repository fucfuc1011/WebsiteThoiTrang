import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { getWishlist, removeFromWishlist } from '../services/api';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, X, ShoppingBag, ArrowRight } from 'lucide-react';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Bạn cần đăng nhập để xem danh sách yêu thích');
      navigate('/dang-nhap'); 
      return;
    }
    fetchWishlist();
  }, [navigate]);

  const fetchWishlist = async () => {
    try {
      setLoading(true); 
      const res = await getWishlist(); 
      console.log('[Wishlist] Fetched wishlist:', res.data); 
      setWishlist(res.data.wishlist);
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('Bạn cần đăng nhập để xem danh sách yêu thích');
        navigate('/dang-nhap');
      } else {
        console.error('[Wishlist] Error fetching wishlist:', err.response?.data?.message || err.message);
        toast.error('Không thể tải danh sách yêu thích');
      }
    } finally {
      setLoading(false); 
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      setWishlist((prev) => prev.filter((item) => item.id !== productId));
      await removeFromWishlist(productId);
      toast.success('Đã xóa khỏi danh sách yêu thích');
    } catch (err) {
      console.error('[Wishlist] Error removing from wishlist:', err.response?.data?.message || err.message);
      toast.error('Có lỗi xảy ra khi xóa khỏi yêu thích');
      fetchWishlist();
    }
  };

  const SkeletonCard = () => (
    <div className="bg-white rounded-none border border-gray-100 overflow-hidden animate-pulse">
      <div className="w-full h-80 bg-gray-200"></div>
      <div className="p-6 space-y-3">
        <div className="h-4 bg-gray-200 w-3/4"></div>
        <div className="h-3 bg-gray-200 w-1/2"></div>
        <div className="h-8 bg-gray-200 w-full mt-2"></div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto py-16 px-4 bg-white min-h-screen font-sans">
      <Helmet>
        <title>Yêu Thích - Thời Trang XYZ</title>
        <meta name="description" content="Danh sách sản phẩm yêu thích của bạn tại XYZ" />
      </Helmet>

      <div className="text-center mb-16">
        <h1 className="text-3xl md:text-4xl font-light text-black uppercase tracking-[6px] mb-4">
          Danh Sách Yêu Thích
        </h1>
        <div className="w-20 h-0.5 bg-[#D4AF37] mx-auto mb-4"></div>
        <p className="text-gray-500 font-light tracking-wide text-sm">Lưu giữ những phong cách bạn yêu thích</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {Array(4)
            .fill()
            .map((_, index) => (
              <SkeletonCard key={index} />
            ))}
        </div>
      ) : wishlist.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 border border-gray-100">
          <Heart className="mx-auto mb-6 text-gray-300" size={64} strokeWidth={1} />
          <p className="text-xl font-light text-gray-500 uppercase tracking-widest mb-2">Chưa có sản phẩm nào</p>
          <p className="text-gray-400 text-sm mb-8 font-light">Hãy thêm sản phẩm vào danh sách yêu thích để xem lại sau.</p>
          <Link
            to="/san-pham"
            className="inline-block px-10 py-4 bg-black text-white font-bold uppercase text-xs tracking-[2px] hover:bg-[#333] transition-all shadow-lg hover:shadow-xl"
          >
            Khám Phá Ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="bg-white group relative"
            >
              <div className="relative overflow-hidden mb-4 bg-gray-100 aspect-[3/4]">
                <Link to={`/san-pham/${item.id}`}>
                    <img
                    src={item.image || 'https://via.placeholder.com/400x600'} 
                    alt={item.name}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x600'; 
                    }}
                    />
                </Link>
                
                {/* Overlay & Remove Button */}
                <div className="absolute top-3 right-3 z-10">
                    <button
                    onClick={() => handleRemoveFromWishlist(item.id)}
                    className="p-2 bg-white/80 hover:bg-white text-black rounded-full shadow-sm hover:text-red-600 transition-all opacity-0 group-hover:opacity-100 transform translate-y-[-10px] group-hover:translate-y-0 duration-300"
                    title="Xóa khỏi yêu thích"
                    >
                    <X size={16} />
                    </button>
                </div>

                {/* Quick Action Overlay */}
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-500 pointer-events-auto">
                        <Link
                            to={`/san-pham/${item.id}`}
                            className="block w-full bg-white text-black py-3 text-center uppercase text-[10px] font-bold tracking-widest hover:bg-black hover:text-white transition-all shadow-lg"
                        >
                            Xem Chi Tiết
                        </Link>
                    </div>
                </div>
              </div>

              <div className="text-center px-2">
                <h3 className="text-sm font-bold text-black uppercase tracking-wide mb-1 truncate group-hover:text-[#D4AF37] transition-colors">
                  <Link to={`/san-pham/${item.id}`}>{item.name}</Link>
                </h3>
                <p className="text-lg font-medium text-gray-900 mt-2">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
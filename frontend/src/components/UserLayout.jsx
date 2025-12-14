import React, { useContext, useState, useRef, useEffect } from 'react';
import { Outlet, Navigate, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { Search, Bell, ShoppingCart, Heart, User, LogOut, Menu, X, Settings } from 'lucide-react';
import { getNotifications } from '../services/api';

const UserLayout = () => {
  const { user, logout, loading } = useContext(AuthContext);
  const { cart, removeFromCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const miniCartRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchUnreadNotifications();
    }
  }, [user]);

  const fetchUnreadNotifications = async () => {
    try {
      const response = await getNotifications();
      const unread = response.data.filter(notif => !notif.isRead).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error('Lỗi lấy thông báo:', err);
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (miniCartRef.current && !miniCartRef.current.contains(event.target)) {
        setMiniCartOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setMiniCartOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setMiniCartOpen(false);
    }, 200);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-black"></div>
      </div>
    );
  }

  if (user && user.role === 'admin') {
    return <Navigate to="/admin" />;
  }

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/san-pham?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/dang-nhap');
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const handleRemoveFromCart = (productId, size, color) => {
    removeFromCart(productId, size, color);
  };

  const MiniCart = () => {
    if (!user || cart.length === 0) {
      return (
        <div className="p-6 text-center bg-white">
          {!user ? (
            <p className="text-gray-600">Vui lòng <Link to="/dang-nhap" className="text-[#D4AF37] font-bold hover:underline" onClick={() => setMiniCartOpen(false)}>đăng nhập</Link> để xem giỏ hàng.</p>
          ) : (
            <div>
              <p className="text-gray-500 mb-2">Giỏ hàng đang trống.</p>
              <Link to="/san-pham" className="text-[#D4AF37] font-bold uppercase text-sm tracking-wide border-b border-[#D4AF37] pb-1" onClick={() => setMiniCartOpen(false)}>Mua sắm ngay</Link>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="bg-white">
        <div className="max-h-80 overflow-y-auto scrollbar-thin">
          {cart.map((item) => (
            <div key={`mini-${item.productId}-${item.size}-${item.color}`} className="flex items-center p-4 border-b border-gray-100 hover:bg-gray-50 transition">
              <img src={item.image} alt={item.name} className="w-16 h-16 object-cover border border-gray-200" />
              <div className="flex-grow ml-4">
                <p className="text-sm font-semibold text-black truncate uppercase">{item.name}</p>
                <p className="text-xs text-gray-500 mt-1">Size: {item.size} | Màu: {item.color}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs font-medium text-gray-900">{item.quantity} x {item.price.toLocaleString()}đ</span>
                  <button 
                    onClick={() => handleRemoveFromCart(item.productId, item.size, item.color)}
                    className="text-gray-400 hover:text-red-600 text-xs uppercase tracking-wide"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 bg-gray-50 border-t border-gray-100">
          <div className="flex justify-between font-bold mb-4 text-black text-sm uppercase">
            <span>Tổng cộng:</span>
            <span className="text-[#D4AF37] text-base">{total.toLocaleString()} VNĐ</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link 
              to="/gio-hang" 
              className="block w-full text-center border border-black text-black hover:bg-black hover:text-white transition px-3 py-3 text-xs font-bold uppercase tracking-wider"
              onClick={() => setMiniCartOpen(false)}
            >
              Xem giỏ hàng
            </Link>
            <Link 
              to="/thanh-toan" 
              className="block w-full text-center bg-black hover:bg-[#333] text-white transition px-3 py-3 text-xs font-bold uppercase tracking-wider"
              onClick={() => setMiniCartOpen(false)}
            >
              Thanh toán
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen font-sans">
      {/* Navbar - ĐỔI MÀU: bg-black */}
      <nav className="bg-black text-white shadow-lg sticky top-0 z-50 border-b border-gray-800">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-light tracking-[4px] uppercase hover:text-gray-300 transition">
            XYZ <span className="font-bold text-[#D4AF37]">Fashion</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-sm font-medium uppercase tracking-widest hover:text-[#D4AF37] transition duration-300">Trang chủ</Link>
            <Link to="/san-pham" className="text-sm font-medium uppercase tracking-widest hover:text-[#D4AF37] transition duration-300">Sản phẩm</Link>
            <Link to="/ma-giam-gia" className="text-sm font-medium uppercase tracking-widest hover:text-[#D4AF37] transition duration-300">Ưu đãi</Link>
            <Link to="/gioi-thieu" className="text-sm font-medium uppercase tracking-widest hover:text-[#D4AF37] transition duration-300">Giới thiệu</Link>
            <Link to="/lien-he" className="text-sm font-medium uppercase tracking-widest hover:text-[#D4AF37] transition duration-300">Liên hệ</Link>
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-6">
            <form onSubmit={handleSearch} className="relative group">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm..."
                className="pl-8 pr-4 py-1.5 bg-transparent border-b border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37] w-40 transition-all focus:w-60 text-sm"
              />
              <Search className="absolute left-0 top-2 text-gray-500 group-hover:text-[#D4AF37] transition-colors" size={18} />
            </form>

            <Link to="/thong-bao" className="relative hover:text-[#D4AF37] transition">
              <Bell size={22} strokeWidth={1.5} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#D4AF37] text-black font-bold rounded-full w-4 h-4 flex items-center justify-center text-[10px]">{unreadCount}</span>
              )}
            </Link>

            <div 
              className="relative" 
              ref={miniCartRef} 
              onMouseEnter={handleMouseEnter} 
              onMouseLeave={handleMouseLeave}
            >
              <button className="relative hover:text-[#D4AF37] transition pt-1">
                <ShoppingCart size={22} strokeWidth={1.5} />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#D4AF37] text-black font-bold rounded-full w-4 h-4 flex items-center justify-center text-[10px]">{cartItemCount}</span>
                )}
              </button>
              
              {miniCartOpen && (
                <div className="absolute right-0 mt-4 w-96 bg-white text-gray-800 shadow-2xl z-50 animate-fade-in border border-gray-100">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-xs uppercase tracking-widest text-black">Giỏ Hàng ({cartItemCount})</h3>
                    <button onClick={() => setMiniCartOpen(false)} className="text-gray-400 hover:text-black">
                      <X size={18} />
                    </button>
                  </div>
                  <MiniCart />
                </div>
              )}
            </div>

            <Link to="/yeu-thich" className="hover:text-[#D4AF37] transition">
              <Heart size={22} strokeWidth={1.5} />
            </Link>

            {user ? (
              <div className="relative">
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 hover:text-[#D4AF37] transition uppercase text-sm font-medium tracking-wide"
                >
                  <User size={22} strokeWidth={1.5} />
                  <span className="max-w-[100px] truncate">{user.username}</span>
                </button>
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-4 w-56 bg-white text-black shadow-xl border border-gray-100 py-2 animate-fade-in">
                    <Link to="/thong-tin-tai-khoan" className="block px-6 py-3 text-sm hover:bg-gray-50 hover:text-[#D4AF37] transition" onClick={() => setIsUserMenuOpen(false)}>Tài khoản</Link>
                    <Link to="/don-hang" className="block px-6 py-3 text-sm hover:bg-gray-50 hover:text-[#D4AF37] transition" onClick={() => setIsUserMenuOpen(false)}>Lịch sử đơn hàng</Link>
                    <Link to="/thong-bao" className="block px-6 py-3 text-sm hover:bg-gray-50 hover:text-[#D4AF37] transition" onClick={() => setIsUserMenuOpen(false)}>Thông báo</Link>
                    <div className="border-t border-gray-100 mt-2 pt-2">
                        <button onClick={handleLogout} className="w-full text-left px-6 py-3 text-sm hover:bg-gray-50 text-red-500 flex items-center space-x-2 transition">
                        <LogOut size={16} />
                        <span>Đăng xuất</span>
                        </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4 text-sm font-medium uppercase tracking-wide">
                <Link to="/dang-nhap" className="hover:text-[#D4AF37] transition">Đăng nhập</Link>
                <span className="text-gray-600">|</span>
                <Link to="/dang-ky" className="hover:text-[#D4AF37] transition">Đăng ký</Link>
              </div>
            )}
          </div>

          <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu - ĐỔI MÀU: bg-black */}
        {isMenuOpen && (
          <div className="md:hidden bg-neutral-900 px-6 py-6 border-t border-gray-800">
            <div className="flex flex-col space-y-4">
              <Link to="/" className="text-gray-300 hover:text-[#D4AF37] text-sm uppercase tracking-wider" onClick={() => setIsMenuOpen(false)}>Trang chủ</Link>
              <Link to="/san-pham" className="text-gray-300 hover:text-[#D4AF37] text-sm uppercase tracking-wider" onClick={() => setIsMenuOpen(false)}>Sản phẩm</Link>
              <Link to="/ma-giam-gia" className="text-gray-300 hover:text-[#D4AF37] text-sm uppercase tracking-wider" onClick={() => setIsMenuOpen(false)}>Mã giảm giá</Link>
              <Link to="/gioi-thieu" className="text-gray-300 hover:text-[#D4AF37] text-sm uppercase tracking-wider" onClick={() => setIsMenuOpen(false)}>Giới thiệu</Link>
              <Link to="/lien-he" className="text-gray-300 hover:text-[#D4AF37] text-sm uppercase tracking-wider" onClick={() => setIsMenuOpen(false)}>Liên hệ</Link>
              
              <div className="border-t border-gray-800 pt-4 mt-2">
                  <form onSubmit={handleSearch} className="relative mb-4">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm kiếm..."
                      className="w-full pl-10 pr-4 py-2 bg-gray-800 rounded-none border border-gray-700 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-500" size={18} />
                  </form>
                  <Link to="/gio-hang" className="flex items-center justify-between text-gray-300 hover:text-[#D4AF37] py-2" onClick={() => setIsMenuOpen(false)}>
                    <div className="flex items-center space-x-3">
                        <ShoppingCart size={20} />
                        <span>Giỏ hàng</span>
                    </div>
                    {cartItemCount > 0 && <span className="text-[#D4AF37] font-bold">{cartItemCount}</span>}
                  </Link>
                   {user ? (
                    <button onClick={handleLogout} className="flex items-center space-x-3 text-red-400 hover:text-red-300 py-2 w-full text-left mt-2">
                        <LogOut size={20} />
                        <span>Đăng xuất ({user.username})</span>
                    </button>
                  ) : (
                    <div className="flex flex-col space-y-3 mt-4">
                        <Link to="/dang-nhap" className="text-center w-full border border-white py-2 text-white hover:bg-white hover:text-black uppercase text-sm" onClick={() => setIsMenuOpen(false)}>Đăng nhập</Link>
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <main className="flex-grow bg-white">
        <Outlet />
      </main>

      <footer className="bg-black text-white py-8 border-t border-gray-900">
        <div className="container mx-auto text-center">
            <p className="text-gray-500 text-sm tracking-widest uppercase">© {new Date().getFullYear()} XYZ Fashion. Luxury & Style.</p>
        </div>
      </footer>
    </div>
  );
};

export default UserLayout;
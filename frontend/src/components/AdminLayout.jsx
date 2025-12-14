import React, { useContext, useState, useEffect } from 'react';
import { Outlet, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Search, Bell, LogOut, Menu, X, Home, Package, ShoppingBag, Users, 
  Tag, FileText, BarChart2, Layers, ChevronRight, ChevronDown, HelpCircle, 
  Plus, Upload, Lock 
} from 'lucide-react';
import { getNotifications } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AdminLayout = () => {
  const { user, logout, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [productMenuOpen, setProductMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUnreadNotifications();
    }
    
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();
    
    return () => window.removeEventListener('resize', handleResize);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-black"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" />;
  }

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/admin/quan-ly-don-hang?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/dang-nhap');
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  // Giữ nguyên danh sách menu
  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: <Home size={20} /> },
    { path: '/admin/them-san-pham', label: 'Thêm Sản phẩm', icon: <Package size={20} />,},
    { path: '/admin/thong-ke', label: 'Thống kê', icon: <BarChart2 size={20} /> },
    { path: '/admin/quan-ly-danh-muc', label: 'Danh mục', icon: <Layers size={20} /> },
    { path: '/admin/quan-ly-don-hang', label: 'Đơn hàng', icon: <ShoppingBag size={20} /> }, 
    { path: '/admin/quan-ly-nguoi-dung', label: 'Người dùng', icon: <Users size={20} /> },
    { path: '/admin/quan-ly-ma-giam-gia', label: 'Mã giảm giá', icon: <Tag size={20} /> },
    { path: '/admin/quan-ly-bai-viet', label: 'Bài viết', icon: <FileText size={20} /> },
    { path: '/admin/import-stock', label: 'Import Tồn kho', icon: <Upload size={20} /> },
    { path: '/admin/xac-thuc-hai-lop', label: 'Bảo mật', icon: <Lock size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Backdrop overlay for mobile */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black z-10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar for desktop - ĐỔI MÀU: bg-slate-900 (Dark Theme) */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: sidebarOpen ? 0 : -280 }}
        transition={{ duration: 0.3 }}
        className={`bg-slate-900 fixed z-20 inset-y-0 left-0 lg:relative shadow-2xl flex flex-col border-r border-slate-800`} 
        style={{ width: '280px' }}
      >
        {/* Logo and brand */}
        <div className="px-6 py-6 flex items-center justify-between border-b border-slate-800 bg-slate-950">
          <Link to="/admin" className="flex items-center space-x-3 group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-10 h-10 rounded-none bg-white flex items-center justify-center shadow-sm"
            >
              <span className="text-black font-bold text-xl">X</span>
            </motion.div>
            <span className="text-xl font-bold text-white tracking-widest uppercase">Admin</span>
          </Link>
          <button 
            className="lg:hidden text-gray-400 hover:text-white transition-colors" 
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        {/* User info */}
        <div className="px-6 py-6 border-b border-slate-800 bg-slate-900">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="flex items-center space-x-3"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-gray-700 to-gray-600 border border-gray-500 flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">{user?.name?.charAt(0) || 'A'}</span>
            </div>
            <div>
              <p className="font-medium text-white text-sm uppercase tracking-wide">{user?.name || 'Admin'}</p>
              <p className="text-xs text-gray-400">{user?.email || 'admin@xyz.com'}</p>
            </div>
          </motion.div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                {item.submenu ? (
                  <>
                    <button
                      onClick={() => setProductMenuOpen(!productMenuOpen)}
                      className={`flex items-center w-full space-x-3 px-4 py-3 rounded-md transition-all duration-200 text-sm font-medium ${
                        isActive(item.path) || item.submenu.some(sub => isActive(sub.path))
                          ? 'bg-white text-black shadow-md' // Active cha: Trắng chữ đen
                          : 'text-gray-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span className={isActive(item.path) ? "text-[#D4AF37]" : ""}>{item.icon}</span>
                      <span>{item.label}</span>
                      <motion.span
                        animate={{ rotate: productMenuOpen ? 90 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="ml-auto"
                      >
                        <ChevronRight size={16} />
                      </motion.span>
                    </button>
                    <AnimatePresence>
                      {productMenuOpen && (
                        <motion.ul
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="ml-4 mt-1 space-y-1 border-l border-slate-700 pl-2"
                        >
                          {item.submenu.map((subItem) => (
                            <li key={subItem.path}>
                              <Link
                                to={subItem.path}
                                className={`flex items-center space-x-3 px-4 py-2 rounded-md transition-all duration-200 text-sm ${
                                  isActive(subItem.path)
                                    ? 'bg-slate-800 text-[#D4AF37] font-medium'
                                    : 'text-gray-400 hover:bg-slate-800 hover:text-white'
                                }`}
                              >
                                <span>{subItem.icon}</span>
                                <span>{subItem.label}</span>
                              </Link>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <Link
                    to={item.path}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-md transition-all duration-200 text-sm font-medium ${
                      isActive(item.path)
                        ? 'bg-white text-black shadow-md transform translate-x-1' // Active item: Trắng chữ đen
                        : 'text-gray-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span className={isActive(item.path) ? "text-[#D4AF37]" : ""}>{item.icon}</span>
                    <span>{item.label}</span>
                    {isActive(item.path) && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-auto"
                      >
                        <ChevronRight size={16} className="text-gray-400" />
                      </motion.span>
                    )}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-12 pt-6 border-t border-slate-800 mx-3">
            <Link 
              to="/admin/huong-dan" 
              className="flex items-center space-x-3 px-4 py-3 rounded-md text-gray-400 hover:bg-slate-800 hover:text-white transition-all duration-200 text-sm"
            >
              <HelpCircle size={20} />
              <span>Hướng dẫn</span>
            </Link>
            <button 
              onClick={handleLogout} 
              className="w-full mt-2 flex items-center space-x-3 px-4 py-3 rounded-md text-gray-400 hover:bg-red-900/20 hover:text-red-400 transition-all duration-200 text-sm"
            >
              <LogOut size={20} />
              <span>Đăng xuất</span>
            </button>
          </div>
        </nav>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-100">
        {/* Top navbar */}
        <header className="bg-white shadow-sm z-10 border-b border-gray-200 h-16">
          <div className="px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
            <div className="flex items-center">
              <button 
                className="lg:hidden mr-4 text-gray-600 hover:text-black transition-colors"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <Menu size={24} />
              </button>
              
              <h1 className="text-lg font-semibold text-gray-800 flex items-center uppercase tracking-wide">
                <span className="text-[#D4AF37] mr-2">
                  {navItems.find(item => isActive(item.path))?.icon || <BarChart2 size={24} />}
                </span>
                {navItems.find(item => isActive(item.path))?.label || 'Dashboard'}
              </h1>
            </div>
            
            <div className="flex items-center space-x-5">
              <form onSubmit={handleSearch} className="hidden md:block relative group">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm đơn hàng..."
                  className="pl-10 pr-4 py-2 rounded-full border border-gray-300 bg-gray-50 focus:bg-white focus:ring-1 focus:ring-black focus:border-black w-64 transition-all duration-300 text-sm"
                />
                <Search className="absolute left-3 top-2.5 text-gray-400 group-hover:text-black transition-colors" size={18} />
              </form>
              
              <Link 
                to="/admin/thong-bao" 
                className="relative text-gray-500 hover:text-black transition-all duration-300"
              >
                <motion.div whileHover={{ rotate: 10 }}>
                  <Bell size={22} />
                </motion.div>
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.span>
                )}
              </Link>
              
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="hidden md:flex items-center space-x-2 border-l border-gray-200 pl-4"
              >
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold">
                  {user?.name?.charAt(0) || 'A'}
                </div>
                <span className="text-gray-700 text-sm font-medium">{user?.name || 'Admin'}</span>
              </motion.div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 min-h-[calc(100%-1rem)]"
          >
            <Outlet />
          </motion.div>
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-3">
          <div className="px-4 text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider">© {new Date().getFullYear()} XYZ Admin Control Panel.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
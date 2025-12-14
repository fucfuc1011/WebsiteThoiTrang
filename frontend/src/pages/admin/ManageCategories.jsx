import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../services/api';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Folder,
  FolderPlus,
  RefreshCw,
  Download,
  Grid,
  List,
  X,
  Save,
  Package,
  Tag,
  AlertTriangle
} from 'lucide-react';

const ManageCategories = () => {
  const { user, logout, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Memoize fetchCategories để tránh re-render không cần thiết
  const fetchCategories = useCallback(async () => {
    try {
      setLoadingData(true);
      const res = await getCategories();
      setCategories(res.data.categories || []);
      setError('');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Lỗi khi lấy danh mục: ' + err.message;
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Lỗi lấy danh mục:', err.response?.data || err);
      if (err.response?.status === 401) {
        setTimeout(() => {
          logout();
          navigate('/dang-nhap');
        }, 2000);
      }
    } finally {
      setLoadingData(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== 'admin') {
      setError('Bạn không có quyền truy cập. Vui lòng đăng nhập tài khoản admin.');
      toast.error('Bạn không có quyền truy cập.');
      setTimeout(() => navigate('/dang-nhap'), 2000);
      return;
    }
    if (!hasInitialized) {
      fetchCategories();
      setHasInitialized(true);
    }
  }, [user, loading, navigate, fetchCategories, hasInitialized]);

  // Memoize filtered categories để tránh re-render không cần thiết
  const filteredCategories = useMemo(() => {
    if (!searchTerm.trim()) {
      return categories;
    }
    return categories.filter(category =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [categories, searchTerm]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Vui lòng nhập tên danh mục');
      return;
    }

    setError('');
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      toast.error('Phiên đăng nhập hết hạn.');
      setTimeout(() => {
        logout();
        navigate('/dang-nhap');
      }, 2000);
      return;
    }

    if (!user || user.role !== 'admin') {
      setError('Bạn không có quyền thực hiện hành động này.');
      toast.error('Bạn không có quyền thực hiện hành động này.');
      return;
    }

    try {
      if (editId) {
        await updateCategory(editId, name);
        toast.success('Cập nhật danh mục thành công');
      } else {
        await createCategory(name);
        toast.success('Thêm danh mục thành công');
      }
      resetForm();
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Lỗi: ' + err.message;
      setError(errorMessage);
      toast.error(errorMessage);
      if (err.response?.status === 401) {
        setTimeout(() => {
          logout();
          navigate('/dang-nhap');
        }, 2000);
      }
      console.error('Lỗi xử lý danh mục:', err.response?.data || err);
    }
  }, [name, editId, user, logout, navigate, fetchCategories]);

  const handleEdit = useCallback((category) => {
    setName(category.name);
    setEditId(category.id);
    setIsEditing(true);
    setShowModal(true);
  }, []);

  const handleDelete = useCallback(async (id, categoryName) => {
    if (window.confirm(`Bạn chắc chắn muốn xóa danh mục "${categoryName}"? Lưu ý: Không thể xóa nếu danh mục đang được sử dụng bởi sản phẩm.`)) {
      setError('');
      const token = localStorage.getItem('token');

      if (!token) {
        setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
        toast.error('Phiên đăng nhập hết hạn.');
        setTimeout(() => {
          logout();
          navigate('/dang-nhap');
        }, 2000);
        return;
      }

      try {
        await deleteCategory(id);
        toast.success('Xóa danh mục thành công');
        fetchCategories();
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Lỗi: ' + err.message;
        setError(errorMessage);
        toast.error(errorMessage);
        if (err.response?.status === 401) {
          setTimeout(() => {
            logout();
            navigate('/dang-nhap');
          }, 2000);
        }
        console.error('Lỗi xóa danh mục:', err.response?.data || err);
      }
    }
  }, [logout, navigate, fetchCategories]);

  const resetForm = useCallback(() => {
    setName('');
    setEditId(null);
    setIsEditing(false);
    setError('');
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const handleViewModeChange = useCallback((mode) => {
    setViewMode(mode);
  }, []);

  const handleNameChange = useCallback((e) => {
    setName(e.target.value);
  }, []);

  const handleOpenModal = useCallback(() => {
    resetForm();
    setShowModal(true);
  }, [resetForm]);

  const handleCloseModal = useCallback(() => {
    setShowModal(false);
    resetForm();
  }, [resetForm]);

  // Memoize stats calculation
  const stats = useMemo(() => ({
    total: categories.length,
    recent: categories.filter(c => {
      const createdAt = new Date(c.createdAt);
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return createdAt > oneWeekAgo;
    }).length
  }), [categories]);

  const StatCard = React.memo(({ icon: Icon, title, value, color, subtitle }) => (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase font-bold tracking-wider text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1 font-medium italic">{subtitle}</p>}
        </div>
        <div className={`p-4 rounded-full ${color} bg-opacity-10 group-hover:bg-opacity-20 transition-all`}>
          <Icon size={24} className={color.replace('bg-', 'text-')} />
        </div>
      </div>
    </div>
  ));

  const CategoryCard = React.memo(({ category, onEdit, onDelete }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gray-50 rounded-lg group-hover:bg-black transition-colors">
              <Folder className="text-black group-hover:text-[#D4AF37]" size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 uppercase tracking-wide group-hover:text-[#D4AF37] transition-colors">{category.name}</h3>
              <p className="text-xs text-gray-500 font-mono">ID: {category.id}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 text-xs text-gray-500 border-t border-b border-gray-50 py-4">
          <div>
            <p className="uppercase font-bold mb-1">Ngày tạo</p>
            <p className="font-medium text-gray-900">{new Date(category.createdAt).toLocaleDateString('vi-VN')}</p>
          </div>
          <div className="text-right">
            <p className="uppercase font-bold mb-1">Cập nhật</p>
            <p className="font-medium text-gray-900">{new Date(category.updatedAt).toLocaleDateString('vi-VN')}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => onEdit(category)}
            className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 py-2 px-3 rounded-lg hover:border-black hover:bg-black hover:text-white transition-all text-xs font-bold uppercase tracking-wide"
          >
            <Edit size={14} />
            Sửa
          </button>
          <button
            onClick={() => onDelete(category.id, category.name)}
            className="flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-400 py-2 px-3 rounded-lg hover:border-red-500 hover:bg-red-500 hover:text-white transition-all text-xs font-bold uppercase tracking-wide"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  ));

  const Modal = React.memo(() => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md border border-gray-100">
        <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide">
            {isEditing ? 'Chỉnh Sửa Danh Mục' : 'Tạo Danh Mục Mới'}
          </h2>
          <button
            onClick={handleCloseModal}
            className="text-gray-400 hover:text-black transition-colors"
            type="button"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
              Tên danh mục *
            </label>
            <input
              type="text"
              value={name}
              onChange={handleNameChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
              placeholder="VD: Áo thun, Quần jeans..."
              required
              autoFocus
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 rounded-lg p-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-600" />
              <p className="text-red-600 text-xs font-medium">{error}</p>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={handleCloseModal}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-bold uppercase text-xs tracking-wide hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase text-xs tracking-wide flex items-center justify-center gap-2 shadow-lg"
            >
              <Save size={16} />
              {isEditing ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  ));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-xl font-bold text-gray-900 uppercase tracking-wide">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-red-600 bg-white rounded-xl shadow-sm border border-gray-200 p-8 max-w-md">
          <AlertTriangle size={48} className="mx-auto mb-4" />
          <h2 className="text-xl font-bold uppercase tracking-wide mb-2">Không có quyền truy cập</h2>
          <p className="text-gray-500 text-sm">Bạn cần đăng nhập với tài khoản quản trị viên để truy cập trang này.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Quản Lý Danh Mục - Thời Trang XYZ</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide">Quản Lý Danh Mục</h1>
            <p className="text-gray-500 mt-1 text-sm font-medium">Tạo và phân loại danh mục sản phẩm</p>
          </div>
          <div className="flex items-center gap-3 mt-4 lg:mt-0">
            <button
              onClick={fetchCategories}
              className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:border-black hover:text-black transition-colors text-xs font-bold uppercase tracking-wide shadow-sm"
              type="button"
            >
              <RefreshCw size={16} />
              Làm mới
            </button>
            <button
              onClick={handleOpenModal}
              className="flex items-center gap-2 bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition-colors text-xs font-bold uppercase tracking-wide shadow-lg"
              type="button"
            >
              <Plus size={16} />
              Tạo Danh Mục
            </button>
          </div>
        </div>

        {/* Stats Cards - Updated Colors */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={Folder}
            title="Tổng danh mục"
            value={stats.total}
            color="bg-black text-white"
          />
          <StatCard
            icon={FolderPlus}
            title="Tạo tuần này"
            value={stats.recent}
            color="bg-[#D4AF37] text-white"
          />
          <StatCard
            icon={Package}
            title="Đang sử dụng"
            value={stats.total}
            color="bg-gray-600 text-white"
            subtitle="Có sản phẩm"
          />
          <StatCard
            icon={Tag}
            title="Trung bình"
            value="12"
            color="bg-gray-800 text-white"
            subtitle="SP/danh mục"
          />
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Tìm kiếm danh mục..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => handleViewModeChange('grid')}
                  className={`p-3 ${viewMode === 'grid' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'} transition-colors`}
                  type="button"
                >
                  <Grid size={18} />
                </button>
                <button
                  onClick={() => handleViewModeChange('list')}
                  className={`p-3 ${viewMode === 'list' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'} transition-colors`}
                  type="button"
                >
                  <List size={18} />
                </button>
              </div>
              <button 
                className="flex items-center gap-2 text-gray-600 border border-gray-300 px-4 py-2 rounded-lg hover:border-black hover:text-black transition-colors text-xs font-bold uppercase tracking-wide"
                type="button"
              >
                <Download size={16} />
                Xuất Excel
              </button>
            </div>
          </div>
        </div>

        {/* Categories Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <Folder size={20} className="text-[#D4AF37]" />
              Danh Sách Danh Mục <span className="text-gray-400 text-sm font-normal normal-case">({filteredCategories.length})</span>
            </h2>
          </div>

          {loadingData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array(8).fill().map((_, index) => (
                <div key={index} className="bg-white border border-gray-100 rounded-xl p-6 animate-pulse">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                     <div className="h-3 bg-gray-200 rounded w-full"></div>
                     <div className="h-3 bg-gray-200 rounded w-full"></div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <div className="h-8 bg-gray-200 rounded flex-1"></div>
                    <div className="h-8 bg-gray-200 rounded w-8"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              {searchTerm ? (
                <>
                  <Folder size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-2">Không tìm thấy danh mục</h3>
                  <p className="text-gray-500 mb-4 text-sm">Thử thay đổi từ khóa tìm kiếm</p>
                </>
              ) : (
                <>
                  <FolderPlus size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-2">Chưa có danh mục nào</h3>
                  <p className="text-gray-500 mb-6 text-sm">Hãy tạo danh mục đầu tiên cho hệ thống sản phẩm của bạn.</p>
                  <button
                    onClick={handleOpenModal}
                    className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors uppercase text-xs font-bold tracking-wide"
                    type="button"
                  >
                    Tạo Danh Mục Ngay
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
              {filteredCategories.map((category) => (
                <CategoryCard 
                  key={category.id} 
                  category={category} 
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && <Modal />}
    </div>
  );
};

export default ManageCategories;
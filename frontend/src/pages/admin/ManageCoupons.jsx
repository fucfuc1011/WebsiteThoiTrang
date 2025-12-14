import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from '../../services/api';
import { toast } from 'react-toastify';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  Calendar,
  Percent,
  DollarSign,
  Users,
  Crown,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  Eye,
  EyeOff,
  X,
  Save,
  Tag
} from 'lucide-react';

// Quản lý mã giảm giá
const ManageCoupons = () => { 
  const { user } = useContext(AuthContext);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  
  const [form, setForm] = useState({
    id: null,
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    min_purchase_amount: '',
    max_discount_amount: '',
    start_date: '',
    expiry_date: '',
    usage_limit: '',
    is_active: true,
    is_for_vip: false,
  });

  const fetchCoupons = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCoupons();
      
      if (response.data && response.data.coupons) {
        setCoupons(response.data.coupons);
      } else {
        setError('Định dạng dữ liệu không đúng');
        setCoupons([]);
      }
    } catch (err) {
      console.error('Lỗi:', err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || 'Lỗi tải mã giảm giá');
      setError(err.response?.data?.message || err.message);
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin' && !hasInitialized) {
      fetchCoupons();
      setHasInitialized(true);
    } else if (!user || user?.role !== 'admin') {
      setLoading(false);
    }
  }, [user, fetchCoupons, hasInitialized]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await updateCoupon(form.id, form);
        toast.success('Cập nhật mã giảm giá thành công');
      } else {
        await createCoupon(form);
        toast.success('Tạo mã giảm giá thành công');
      }
      fetchCoupons();
      resetForm();
      setShowModal(false);
    } catch (err) {
      console.error('Lỗi submit:', err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || 'Lỗi khi lưu mã giảm giá');
    }
  }, [form, fetchCoupons]);

  const handleEdit = useCallback((coupon) => {
    const startDate = coupon.start_date.slice(0, 16);
    const expiryDate = coupon.expiry_date.slice(0, 16);
    
    setForm({
      id: coupon.id,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      min_purchase_amount: coupon.min_purchase_amount || 0,
      max_discount_amount: coupon.max_discount_amount || '',
      start_date: startDate,
      expiry_date: expiryDate,
      usage_limit: coupon.usage_limit || '',
      is_active: coupon.is_active === 1 || coupon.is_active === true,
      is_for_vip: coupon.is_for_vip === 1 || coupon.is_for_vip === true,
    });
    setIsEditing(true);
    setShowModal(true);
  }, []);

  const handleDelete = useCallback(async (id, code) => {
    if (window.confirm(`Bạn có chắc muốn xóa mã giảm giá "${code}"?`)) {
      try {
        await deleteCoupon(id);
        toast.success('Xóa mã giảm giá thành công');
        fetchCoupons();
      } catch (err) {
        console.error('Lỗi xóa:', err.response?.data?.message || err.message);
        toast.error(err.response?.data?.message || 'Lỗi khi xóa mã giảm giá');
      }
    }
  }, [fetchCoupons]);

  const resetForm = useCallback(() => {
    setForm({
      id: null,
      code: '',
      discount_type: 'percentage',
      discount_value: '',
      min_purchase_amount: '',
      max_discount_amount: '',
      start_date: '',
      expiry_date: '',
      usage_limit: '',
      is_active: true,
      is_for_vip: false,
    });
    setIsEditing(false);
  }, []);
  
  const handleOpenModal = useCallback(() => {
    resetForm();
    setShowModal(true);
  }, [resetForm]);

  const handleCloseModal = useCallback(() => {
    setShowModal(false);
    resetForm();
  }, [resetForm]);

  const formatDateTime = useCallback((dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Lỗi định dạng ngày:', error);
      return dateString;
    }
  }, []);

  const getStatusColor = useCallback((isActive, expiryDate) => {
    if (!isActive) return 'bg-red-50 text-red-700 border border-red-100';
    if (new Date(expiryDate) < new Date()) return 'bg-gray-50 text-gray-600 border border-gray-200';
    return 'bg-green-50 text-green-700 border border-green-100';
  }, []);
  
  const getStatusText = useCallback((isActive, expiryDate) => {
    if (!isActive) return 'Tắt';
    if (new Date(expiryDate) < new Date()) return 'Hết hạn';
    return 'Hoạt động';
  }, []);

  const filteredCoupons = useMemo(() => {
    return coupons.filter(coupon => {
      const matchesSearch = coupon.code?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || coupon.discount_type === filterType;
      const matchesStatus = filterStatus === 'all' || 
                           (filterStatus === 'active' && coupon.is_active && new Date(coupon.expiry_date) >= new Date()) ||
                           (filterStatus === 'inactive' && !coupon.is_active) ||
                           (filterStatus === 'expired' && new Date(coupon.expiry_date) < new Date());
      
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [coupons, searchTerm, filterType, filterStatus]);

  const stats = useMemo(() => ({
    total: coupons.length,
    active: coupons.filter(c => c.is_active && new Date(c.expiry_date) >= new Date()).length,
    expired: coupons.filter(c => new Date(c.expiry_date) < new Date()).length,
    vip: coupons.filter(c => c.is_for_vip).length
  }), [coupons]);

  if (!user || user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-red-600 bg-white rounded-xl shadow-sm border border-gray-200 p-8 max-w-md">
           <h2 className="text-xl font-bold uppercase tracking-wide mb-2">Quyền truy cập bị từ chối</h2>
           <p className="text-gray-500 text-sm">Bạn cần tài khoản quản trị viên để xem trang này.</p>
        </div>
      </div>
    );
  }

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

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <p className="text-xl font-bold text-red-600 mb-4 uppercase tracking-wide">Lỗi kết nối</p>
          <p className="text-gray-500 mb-6">{error}</p>
          <button 
            onClick={fetchCoupons} 
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors uppercase text-xs font-bold tracking-wide"
            type="button"
          >
            Thử lại ngay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Quản Lý Mã Giảm Giá - Thời Trang XYZ</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide">Mã Giảm Giá</h1>
            <p className="text-gray-500 mt-1 text-sm font-medium">Quản lý các chương trình khuyến mãi & coupon</p>
          </div>
          <div className="flex items-center gap-3 mt-4 lg:mt-0">
            <button
              onClick={fetchCoupons}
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
              Tạo Coupon Mới
            </button>
          </div>
        </div>

        {/* Stats Cards - Updated Colors */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Tổng mã</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{stats.total}</p>
              </div>
              <div className="p-4 rounded-full bg-black/5 group-hover:bg-black/10 transition-colors">
                <Tag size={24} className="text-black" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Đang hoạt động</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{stats.active}</p>
              </div>
              <div className="p-4 rounded-full bg-green-50 group-hover:bg-green-100 transition-colors">
                <CheckCircle size={24} className="text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Đã hết hạn</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{stats.expired}</p>
              </div>
              <div className="p-4 rounded-full bg-red-50 group-hover:bg-red-100 transition-colors">
                <XCircle size={24} className="text-red-500" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Dành cho VIP</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:text-[#D4AF37] transition-colors">{stats.vip}</p>
              </div>
              <div className="p-4 rounded-full bg-[#D4AF37]/10 group-hover:bg-[#D4AF37]/20 transition-colors">
                <Crown size={24} className="text-[#D4AF37]" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Tìm kiếm theo mã coupon..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm font-medium"
              >
                <option value="all">Tất cả loại</option>
                <option value="percentage">Phần trăm (%)</option>
                <option value="fixed_amount">Cố định (VNĐ)</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm font-medium"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Đã tắt</option>
                <option value="expired">Hết hạn</option>
              </select>
            </div>
          </div>
        </div>

        {/* Coupons Grid */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <Tag size={20} className="text-[#D4AF37]" />
              Danh Sách Coupon <span className="text-gray-400 text-sm font-normal normal-case">({filteredCoupons.length})</span>
            </h2>
            <button 
              className="flex items-center gap-2 text-gray-600 border border-gray-300 hover:border-black hover:text-black px-4 py-2 rounded-lg transition-colors text-xs font-bold uppercase tracking-wide"
              type="button"
            >
              <Download size={16} />
              Xuất Excel
            </button>
          </div>

          {filteredCoupons.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <Tag size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-2">Chưa có mã giảm giá nào</h3>
              <p className="text-gray-500 mb-6 text-sm">Hãy tạo mã giảm giá đầu tiên để thu hút khách hàng.</p>
              <button
                onClick={handleOpenModal}
                className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors uppercase text-xs font-bold tracking-wide"
                type="button"
              >
                Tạo Ngay
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCoupons.map((coupon) => (
                <div key={coupon.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-gray-50 rounded-lg group-hover:bg-black transition-colors">
                          <Tag className="text-black group-hover:text-[#D4AF37]" size={24} />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-gray-900 uppercase tracking-wide">{coupon.code}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getStatusColor(coupon.is_active, coupon.expiry_date)}`}>
                              {coupon.is_active && new Date(coupon.expiry_date) >= new Date() ? 
                                <CheckCircle size={10} /> : <XCircle size={10} />
                              }
                              {getStatusText(coupon.is_active, coupon.expiry_date)}
                            </span>
                            {coupon.is_for_vip && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
                                <Crown size={10} />
                                VIP
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-[#D4AF37]">
                          {coupon.discount_value}
                          <span className="text-sm font-medium">{coupon.discount_type === 'percentage' ? '%' : ''}</span>
                        </p>
                        {coupon.discount_type !== 'percentage' && <span className="text-xs font-bold uppercase tracking-wide text-gray-400">VNĐ</span>}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-4 text-xs text-gray-500 border-t border-b border-gray-50 py-4">
                      <div>
                        <p className="uppercase font-bold mb-1">Đơn tối thiểu</p>
                        <p className="font-medium text-gray-900">{(coupon.min_purchase_amount || 0).toLocaleString()} đ</p>
                      </div>
                      <div className="text-right">
                        <p className="uppercase font-bold mb-1">Đã dùng</p>
                        <p className="font-medium text-gray-900">{coupon.times_used || 0} / {coupon.usage_limit || '∞'}</p>
                      </div>
                      <div>
                        <p className="uppercase font-bold mb-1">Bắt đầu</p>
                        <p className="font-medium text-gray-900">{formatDateTime(coupon.start_date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="uppercase font-bold mb-1">Hết hạn</p>
                        <p className="font-medium text-gray-900">{formatDateTime(coupon.expiry_date)}</p>
                      </div>
                    </div>

                    {coupon.max_discount_amount && (
                      <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded-lg p-3 mb-4 text-center">
                        <p className="text-xs font-bold text-[#D4AF37] uppercase tracking-wide">
                          Giảm tối đa: <span className="text-black">{coupon.max_discount_amount.toLocaleString()} VNĐ</span>
                        </p>
                      </div>
                    )}

                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => handleEdit(coupon)}
                        className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 py-2.5 px-3 rounded-lg hover:border-black hover:bg-black hover:text-white transition-all text-xs font-bold uppercase tracking-wide"
                      >
                        <Edit size={14} />
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(coupon.id, coupon.code)}
                        className="flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-400 py-2.5 px-3 rounded-lg hover:border-red-600 hover:bg-red-600 hover:text-white transition-all text-xs font-bold uppercase tracking-wide"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-100">
            <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
              <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide">
                {isEditing ? 'Chỉnh Sửa Mã Giảm Giá' : 'Tạo Mã Giảm Giá Mới'}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                    Mã coupon *
                  </label>
                  <input
                    type="text"
                    name="code"
                    value={form.code}
                    onChange={(e) => setForm(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black font-mono font-medium"
                    placeholder="VD: SUMMER2024"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                    Loại giảm giá
                  </label>
                  <select
                    name="discount_type"
                    value={form.discount_type}
                    onChange={(e) => setForm(prev => ({ ...prev, discount_type: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black bg-white"
                  >
                    <option value="percentage">Phần trăm (%)</option>
                    <option value="fixed_amount">Số tiền cố định (VNĐ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                    Giá trị giảm *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      name="discount_value"
                      value={form.discount_value}
                      onChange={(e) => setForm(prev => ({ ...prev, discount_value: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                      placeholder={form.discount_type === 'percentage' ? '10' : '50000'}
                      min="0"
                      required
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500 font-bold text-sm">
                        {form.discount_type === 'percentage' ? '%' : 'VNĐ'}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                    Đơn hàng tối thiểu
                  </label>
                  <input
                    type="number"
                    name="min_purchase_amount"
                    value={form.min_purchase_amount}
                    onChange={(e) => setForm(prev => ({ ...prev, min_purchase_amount: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                    placeholder="0"
                    min="0"
                  />
                </div>

                {form.discount_type === 'percentage' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                      Giảm tối đa (VNĐ)
                    </label>
                    <input
                      type="number"
                      name="max_discount_amount"
                      value={form.max_discount_amount}
                      onChange={(e) => setForm(prev => ({ ...prev, max_discount_amount: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                      placeholder="100000"
                      min="0"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                    Giới hạn sử dụng
                  </label>
                  <input
                    type="number"
                    name="usage_limit"
                    value={form.usage_limit}
                    onChange={(e) => setForm(prev => ({ ...prev, usage_limit: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                    placeholder="Để trống = Không giới hạn"
                    min="1"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                    Ngày bắt đầu *
                  </label>
                  <input
                    type="datetime-local"
                    name="start_date"
                    value={form.start_date}
                    onChange={(e) => setForm(prev => ({ ...prev, start_date: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                    Ngày hết hạn *
                  </label>
                  <input
                    type="datetime-local"
                    name="expiry_date"
                    value={form.expiry_date}
                    onChange={(e) => setForm(prev => ({ ...prev, expiry_date: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-6 pt-2 bg-gray-50 p-4 rounded-lg border border-gray-100">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input
                        type="checkbox"
                        name="is_active"
                        checked={form.is_active}
                        onChange={(e) => setForm(prev => ({ ...prev, is_active: e.target.checked }))}
                        className="w-5 h-5 text-black border-gray-300 rounded focus:ring-black transition-all cursor-pointer"
                    />
                  </div>
                  <span className="text-sm font-bold text-gray-700 group-hover:text-black transition-colors">Kích hoạt mã ngay</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group">
                   <div className="relative flex items-center">
                    <input
                        type="checkbox"
                        name="is_for_vip"
                        checked={form.is_for_vip}
                        onChange={(e) => setForm(prev => ({ ...prev, is_for_vip: e.target.checked }))}
                        className="w-5 h-5 text-[#D4AF37] border-gray-300 rounded focus:ring-[#D4AF37] transition-all cursor-pointer"
                    />
                   </div>
                  <span className="text-sm font-bold text-gray-700 group-hover:text-[#D4AF37] transition-colors flex items-center gap-1">
                    <Crown size={14} className={form.is_for_vip ? "text-[#D4AF37]" : "text-gray-400"} />
                    Dành riêng VIP
                  </span>
                </label>
              </div>

              <div className="flex gap-4 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-bold uppercase text-xs tracking-wide hover:bg-gray-50 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase text-xs tracking-wide flex items-center justify-center gap-2 shadow-lg"
                >
                  <Save size={16} />
                  {isEditing ? 'Lưu thay đổi' : 'Tạo mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCoupons;
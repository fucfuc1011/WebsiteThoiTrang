import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getOrders, updateOrderStatus, updateTrackingOrder, getOrderStatusGHTK } from '../../services/api';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
  ShoppingCart, Package, Truck, CheckCircle, XCircle, Clock, Search, Filter, Eye, Edit, Trash2, 
  RefreshCw, Download, Calendar, DollarSign, User, MapPin, Phone, Mail, FileText, AlertTriangle, 
  Save, X, ChevronLeft, ChevronRight
} from 'lucide-react';

const ManageOrders = () => {
  const { user, logout } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteOrderId, setDeleteOrderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingTrackingOrder, setEditingTrackingOrder] = useState(null);
  const [trackingOrderInput, setTrackingOrderInput] = useState('');
  const ordersPerPage = 12;

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchOrders();
    }
  }, [user]);

  useEffect(() => {
    filterOrders();
  }, [orders, searchTerm, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getOrders();
      const fetchedOrders = res.data.orders || [];
      
      const updatedOrders = await Promise.all(fetchedOrders.map(async (order) => {
        if (order.tracking_order) {
          try {
            const ghtkResponse = await getOrderStatusGHTK(order.tracking_order);
            if (ghtkResponse.success) {
              const ghtkStatus = ghtkResponse.order.status_text.toLowerCase();
              const statusMapping = {
                'chưa tiếp nhận': 'pending',
                'đã tiếp nhận': 'processing',
                'đang giao': 'shipped',
                'đã giao': 'delivered',
                'đã hủy': 'cancelled'
              };
              const mappedStatus = statusMapping[ghtkStatus] || order.status;

              if (mappedStatus !== order.status) {
                await updateOrderStatus(order.id, mappedStatus);
                return { ...order, status: mappedStatus };
              }
            }
          } catch (ghtkErr) {
            console.error(`Lỗi lấy trạng thái GHTK cho đơn ${order.id}:`, ghtkErr.message);
          }
        }
        return order;
      }));

      setOrders(updatedOrders);
    } catch (err) {
      setError('Lỗi khi lấy danh sách đơn hàng. Vui lòng thử lại.');
      console.error('Lỗi lấy đơn hàng:', err.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = orders;
    
    if (searchTerm) {
      filtered = filtered.filter(
        (order) =>
          order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.id.toString().includes(searchTerm) ||
          order.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter) {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }
    
    setFilteredOrders(filtered);
    setCurrentPage(1);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      if (!user) {
        throw new Error('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      }
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Cập nhật trạng thái đơn hàng #${orderId} thành công!`);
      fetchOrders();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Lỗi khi cập nhật trạng thái đơn hàng.';
      setError(errorMessage);
      toast.error(errorMessage);
      if (errorMessage.includes('Phiên đăng nhập hết hạn')) {
        setTimeout(() => {
          logout();
          window.location.href = '/dang-nhap';
        }, 2000);
      }
    }
  };

  const handleDeleteOrder = async () => {
    try {
      if (!user) {
        throw new Error('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      }
      await axios.delete(`http://localhost:5000/api/orders/${deleteOrderId}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      toast.success(`Xóa đơn hàng #${deleteOrderId} thành công!`);
      fetchOrders();
      setShowDeleteModal(false);
      setDeleteOrderId(null);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Lỗi khi xóa đơn hàng.';
      setError(errorMessage);
      toast.error(errorMessage);
      if (errorMessage.includes('Phiên đăng nhập hết hạn')) {
        setTimeout(() => {
          logout();
          window.location.href = '/dang-nhap';
        }, 2000);
      }
    }
  };

  const handleUpdateTrackingOrder = async (orderId) => {
    try {
      await updateTrackingOrder(orderId, trackingOrderInput);
      toast.success(`Cập nhật mã vận đơn cho đơn hàng #${orderId} thành công!`);
      setEditingTrackingOrder(null);
      setTrackingOrderInput('');
      fetchOrders();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Lỗi khi cập nhật mã vận đơn.';
      toast.error(errorMessage);
    }
  };

  const viewOrderDetails = async (order) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/orders/${order.id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setSelectedOrder(res.data);
      setShowDetailModal(true);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Lỗi khi lấy chi tiết đơn hàng.';
      toast.error(errorMessage);
      if (errorMessage.includes('Phiên đăng nhập hết hạn')) {
        setTimeout(() => {
          logout();
          window.location.href = '/dang-nhap';
        }, 2000);
      }
    }
  };

  // --- LUXURY THEME BADGES ---
  const getStatusInfo = (status) => {
    const statusMap = {
      pending: { text: 'Chờ Xử Lý', color: 'bg-[#D4AF37] text-white border-[#D4AF37]', icon: Clock },
      processing: { text: 'Đang Xử Lý', color: 'bg-black text-white border-black', icon: Package },
      shipped: { text: 'Đang Giao', color: 'bg-gray-600 text-white border-gray-600', icon: Truck },
      delivered: { text: 'Hoàn Thành', color: 'bg-white text-green-700 border-green-700 border', icon: CheckCircle },
      cancelled: { text: 'Đã Hủy', color: 'bg-white text-red-600 border-red-600 border', icon: XCircle },
    };
    return statusMap[status] || { text: status, color: 'bg-gray-100 text-gray-800', icon: AlertTriangle };
  };

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    totalRevenue: orders.reduce((sum, o) => sum + (o.total || 0), 0)
  };

  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  if (!user || user?.role !== 'admin') {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Không có quyền truy cập</div>;
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-4 border-black"></div></div>;
  }

  // Helper cho Stats Card
  const StatCard = ({ title, value, icon: Icon, bgClass }) => (
    <div className={`p-6 rounded-none shadow-sm border border-gray-100 flex justify-between items-center ${bgClass}`}>
      <div className="text-left">
        <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      <Icon size={24} className="opacity-90"/>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-gray-50 p-6 font-sans">
      <Helmet>
        <title>Quản Lý Đơn Hàng - Luxury Admin</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-widest">Đơn Hàng</h1>
            <p className="text-gray-500 mt-2 text-sm font-medium tracking-wide">Quản lý và theo dõi vận đơn</p>
          </div>
          <div className="flex items-center gap-3 mt-4 lg:mt-0">
            <button onClick={fetchOrders} className="flex items-center gap-2 bg-white border border-gray-300 text-gray-800 px-5 py-2 hover:bg-black hover:text-white hover:border-black transition-all uppercase text-xs font-bold tracking-widest shadow-sm">
              <RefreshCw size={16} /> Refresh
            </button>
            <button className="flex items-center gap-2 bg-black text-[#D4AF37] border border-black px-5 py-2 hover:bg-gray-900 transition-all uppercase text-xs font-bold tracking-widest shadow-lg">
              <Download size={16} /> Xuất Excel
            </button>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 p-4 mb-6 text-sm flex items-center gap-2"><AlertTriangle size={16}/>{error}</div>}

        {/* Stats Cards - LUXURY STYLE */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard title="Tổng Đơn" value={stats.total} icon={ShoppingCart} bgClass="bg-white text-black" />
          <StatCard title="Chờ Xử Lý" value={stats.pending} icon={Clock} bgClass="bg-[#D4AF37] text-white" />
          <StatCard title="Đang Xử Lý" value={stats.processing} icon={Package} bgClass="bg-black text-white" />
          <StatCard title="Hoàn Thành" value={stats.delivered} icon={CheckCircle} bgClass="bg-white text-green-700 border border-green-700" />
          <StatCard title="Doanh Thu" value={`${(stats.totalRevenue / 1000000).toFixed(1)}M`} icon={DollarSign} bgClass="bg-gray-900 text-[#D4AF37]" />
        </div>

        {/* Filters */}
        <div className="bg-white border-t-4 border-black shadow-sm p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Tìm mã đơn, tên khách..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all placeholder:text-gray-400 text-sm font-medium"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:ring-black bg-white text-sm font-bold uppercase tracking-wide min-w-[180px]"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="pending">Chờ xử lý</option>
                <option value="processing">Đang xử lý</option>
                <option value="shipped">Đã giao</option>
                <option value="delivered">Hoàn thành</option>
                <option value="cancelled">Đã hủy</option>
              </select>
            </div>
          </div>
        </div>

        {/* Orders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentOrders.map((order) => {
            const statusInfo = getStatusInfo(order.status);
            const StatusIcon = statusInfo.icon;

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white border border-gray-200 hover:border-[#D4AF37] transition-all duration-300 shadow-sm group hover:shadow-lg"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">#{order.id}</h3>
                      <p className="text-xs text-gray-500 uppercase tracking-widest mt-1 font-semibold">{order.customerName || 'Khách vãng lai'}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 text-[10px] font-bold uppercase tracking-widest border ${statusInfo.color}`}>
                      <StatusIcon size={10} />
                      {statusInfo.text}
                    </span>
                  </div>

                  <div className="space-y-4 mb-6 border-t border-dashed border-gray-200 pt-5">
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-gray-500 font-medium">Tổng tiền:</span>
                      <span className="font-bold text-black text-lg">{(order.total || 0).toLocaleString()}₫</span>
                    </div>
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-gray-500 font-medium">Ngày đặt:</span>
                      <span className="font-medium text-gray-900">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded">
                      <span className="text-gray-500 font-medium flex items-center gap-1"><Truck size={14}/> Vận đơn:</span>
                      {editingTrackingOrder === order.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={trackingOrderInput}
                            onChange={(e) => setTrackingOrderInput(e.target.value)}
                            className="w-24 px-2 py-1 border border-black text-xs font-mono"
                            placeholder="Mã..."
                          />
                          <button onClick={() => handleUpdateTrackingOrder(order.id)} className="text-green-600 hover:scale-110 transition-transform"><Save size={16}/></button>
                          <button onClick={() => setEditingTrackingOrder(null)} className="text-red-600 hover:scale-110 transition-transform"><X size={16}/></button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-gray-700">{order.tracking_order || '---'}</span>
                          <button onClick={() => { setEditingTrackingOrder(order.id); setTrackingOrderInput(order.tracking_order || ''); }} className="text-gray-400 hover:text-[#D4AF37] transition-colors"><Edit size={14}/></button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mb-6">
                    <select
                      value={order.status || 'pending'}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 bg-white text-sm font-medium focus:outline-none focus:border-black transition-colors cursor-pointer uppercase tracking-wide text-xs"
                      disabled={order.status === 'cancelled'}
                    >
                      <option value="pending">Đang chờ xử lý</option>
                      <option value="processing">Đang đóng gói</option>
                      <option value="shipped">Đang giao hàng</option>
                      <option value="delivered">Giao thành công</option>
                      <option value="cancelled">Hủy đơn hàng</option>
                    </select>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-gray-100">
                    <button onClick={() => viewOrderDetails(order)} className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-black hover:bg-black hover:text-white transition-all py-2.5 text-[10px] font-bold uppercase tracking-widest shadow-sm">
                      <Eye size={14} /> Chi tiết
                    </button>
                    <button onClick={() => { setDeleteOrderId(order.id); setShowDeleteModal(true); }} className="flex items-center justify-center bg-white border border-gray-200 text-gray-400 hover:border-red-600 hover:bg-red-600 hover:text-white transition-all px-4 rounded-none shadow-sm">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12 border-t border-gray-200 pt-8">
            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="p-3 border border-gray-300 hover:bg-black hover:text-white disabled:opacity-30 transition-all hover:border-black"><ChevronLeft size={16} /></button>
            <span className="px-6 py-3 bg-black text-[#D4AF37] font-bold text-sm tracking-widest border border-black">{currentPage} / {totalPages}</span>
            <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="p-3 border border-gray-300 hover:bg-black hover:text-white disabled:opacity-30 transition-all hover:border-black"><ChevronRight size={16} /></button>
          </div>
        )}
      </div>

      {/* Detail Modal - Clean White Style */}
      {showDetailModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border-t-4 border-[#D4AF37]">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-6">
                <div>
                  <h2 className="text-2xl font-light uppercase tracking-[3px] text-black">Chi Tiết Đơn Hàng</h2>
                  <p className="text-sm text-gray-500 mt-1 font-mono">Order ID: #{selectedOrder?.id}</p>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-black transition-colors transform hover:rotate-90 duration-300"><X size={32} /></button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-gray-50 p-6 border border-gray-100">
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2 text-black border-b border-gray-200 pb-2"><User size={14} /> Khách Hàng</h3>
                  <div className="space-y-4 text-sm">
                    <p className="flex justify-between"><span className="text-gray-500 text-[10px] uppercase font-bold tracking-wide">Email</span> <span className="font-medium text-gray-900">{selectedOrder?.email}</span></p>
                    <p className="flex justify-between"><span className="text-gray-500 text-[10px] uppercase font-bold tracking-wide">Điện thoại</span> <span className="font-medium text-gray-900">{selectedOrder?.phone}</span></p>
                    <div className="pt-2 border-t border-gray-200 mt-2">
                        <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wide mb-1">Địa chỉ giao hàng</span>
                        <p className="font-medium text-gray-900 leading-relaxed">{selectedOrder?.address}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-6 border border-gray-100">
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2 text-black border-b border-gray-200 pb-2"><ShoppingCart size={14} /> Thông Tin Đơn</h3>
                  <div className="space-y-4 text-sm">
                    <p className="flex justify-between"><span className="text-gray-500 text-[10px] uppercase font-bold tracking-wide">Ngày đặt</span> <span className="font-medium text-gray-900">{new Date(selectedOrder?.createdAt).toLocaleString('vi-VN')}</span></p>
                    <p className="flex justify-between items-center"><span className="text-gray-500 text-[10px] uppercase font-bold tracking-wide">Trạng thái</span> <span className={`font-bold px-2 py-0.5 text-xs uppercase tracking-wide border ${getStatusInfo(selectedOrder?.status).color.replace('text-white', 'text-black bg-transparent')}`}>{getStatusInfo(selectedOrder?.status).text}</span></p>
                    <div className="pt-2 border-t border-gray-200 mt-2 flex justify-between items-end">
                        <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wide">Tổng cộng</span>
                        <span className="text-2xl font-bold text-[#D4AF37]">{(selectedOrder?.total || 0).toLocaleString()} VNĐ</span>
                    </div>
                  </div>
                </div>
              </div>

              <h3 className="text-xs font-bold uppercase tracking-widest mb-4 border-b border-black pb-2 text-black">Sản Phẩm Đã Mua</h3>
              <div className="space-y-4 mb-8">
                {selectedOrder?.items?.map((item, index) => (
                  <div key={index} className="flex items-center gap-6 p-4 border border-gray-100 hover:border-black transition-colors group bg-white">
                    <div className="w-20 h-20 bg-gray-100 flex-shrink-0 overflow-hidden border border-gray-200">
                      {item.image ? <img src={item.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/> : <Package className="m-auto mt-6 text-gray-300"/>}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-black uppercase text-sm tracking-wide">{item.name}</h4>
                      <div className="flex gap-4 mt-2">
                         <p className="text-xs text-gray-500 border-r border-gray-300 pr-4">Size: <span className="text-black font-bold">{item.size}</span></p>
                         <p className="text-xs text-gray-500 border-r border-gray-300 pr-4">Màu: <span className="text-black font-bold">{item.color}</span></p>
                         <p className="text-xs text-gray-500">SL: <span className="text-black font-bold">{item.quantity}</span></p>
                      </div>
                    </div>
                    <p className="font-bold text-lg text-gray-900">{(item.price * item.quantity || 0).toLocaleString()}₫</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-100">
                <button onClick={() => setShowDetailModal(false)} className="bg-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition-colors shadow-lg">Đóng</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-8 w-full max-w-md text-center border-t-4 border-red-600 shadow-2xl">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={32} className="text-red-600" />
            </div>
            <h2 className="text-xl font-bold uppercase tracking-widest mb-2 text-gray-900">Xác nhận xóa</h2>
            <p className="text-gray-500 mb-8 text-sm leading-relaxed">Hành động này không thể hoàn tác. Bạn chắc chắn muốn xóa đơn hàng <span className="font-bold text-black">#{deleteOrderId}</span> khỏi hệ thống?</p>
            <div className="flex gap-4">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-3 border border-gray-300 hover:bg-black hover:text-white hover:border-black uppercase text-xs font-bold transition-all">Hủy bỏ</button>
              <button onClick={handleDeleteOrder} className="flex-1 py-3 bg-red-600 text-white hover:bg-red-700 uppercase text-xs font-bold transition-all shadow-md">Xóa Ngay</button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default ManageOrders;
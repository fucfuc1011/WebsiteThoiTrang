import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../services/api';
import { toast } from 'react-toastify';
import { Helmet } from 'react-helmet-async';
import { ShoppingBag, ArrowRight, Clock, Package, Truck, CheckCircle, XCircle } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await getOrders();
        setOrders(response.data.orders || []);
        setLoading(false);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Lỗi tải đơn hàng');
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusInfo = (status) => {
    switch (status) {
      case 'pending':
        return { color: 'text-yellow-600 bg-yellow-50 border-yellow-200', text: 'Đang xử lý', icon: Clock };
      case 'processing':
        return { color: 'text-blue-600 bg-blue-50 border-blue-200', text: 'Đang chuẩn bị', icon: Package };
      case 'shipped':
        return { color: 'text-purple-600 bg-purple-50 border-purple-200', text: 'Đang giao', icon: Truck };
      case 'delivered':
        return { color: 'text-green-600 bg-green-50 border-green-200', text: 'Đã giao', icon: CheckCircle };
      default:
        return { color: 'text-red-600 bg-red-50 border-red-200', text: 'Đã hủy', icon: XCircle };
    }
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

  return (
    <div className="bg-white min-h-screen font-sans pb-20">
      <Helmet>
        <title>Đơn Hàng - Thời Trang XYZ</title>
        <meta name="description" content="Xem danh sách đơn hàng của bạn" />
      </Helmet>
      
      <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8 max-w-5xl">
        <div className="mb-12 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-black uppercase tracking-[6px] mb-4">Lịch Sử Đơn Hàng</h1>
          <div className="w-20 h-0.5 bg-[#D4AF37] mx-auto mb-4"></div>
          <p className="text-gray-500 font-light tracking-wide text-sm">Quản lý và theo dõi trạng thái mua sắm của bạn</p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white border border-gray-200 p-16 text-center shadow-sm">
            <ShoppingBag className="mx-auto h-20 w-20 text-gray-200 mb-6" strokeWidth={1} />
            <p className="text-xl font-bold text-black uppercase tracking-wide mb-2">Bạn chưa có đơn hàng nào</p>
            <p className="text-gray-500 mb-8 font-light text-sm">Khám phá bộ sưu tập mới nhất và bắt đầu mua sắm ngay hôm nay.</p>
            <Link to="/san-pham" className="inline-block px-10 py-4 bg-black text-white font-bold uppercase text-xs tracking-[2px] hover:bg-[#333] transition-all shadow-lg hover:shadow-xl">
              Khám Phá Ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const statusInfo = getStatusInfo(order.status);
              const StatusIcon = statusInfo.icon;
              
              return (
                <div key={order.id} className="bg-white border border-gray-200 hover:border-[#D4AF37] transition-all duration-300 shadow-sm hover:shadow-md group">
                  <div className="p-6 md:p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-gray-100 pb-6">
                      <div className="flex items-center gap-4 mb-4 md:mb-0">
                        <div className="w-12 h-12 bg-black text-white flex items-center justify-center font-bold text-lg">
                            #{order.id}
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 font-mono uppercase tracking-wide">Mã đơn hàng</p>
                            <p className="text-sm text-gray-900 font-medium">
                                {new Date(order.createdAt).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                      </div>
                      
                      <div className={`px-4 py-2 rounded-full border ${statusInfo.color} flex items-center gap-2 w-fit`}>
                        <StatusIcon size={16} />
                        <span className="text-xs font-bold uppercase tracking-wide">{statusInfo.text}</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Tổng tiền</p>
                        <p className="text-2xl font-bold text-[#D4AF37]">{order.total.toLocaleString()} VNĐ</p>
                      </div>
                      
                      <div>
                        <Link
                          to={`/don-hang/${order.id}`}
                          className="inline-flex items-center justify-center px-8 py-3 border border-black text-black bg-transparent hover:bg-black hover:text-white font-bold uppercase text-xs tracking-widest transition-all duration-300"
                        >
                          Xem chi tiết
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
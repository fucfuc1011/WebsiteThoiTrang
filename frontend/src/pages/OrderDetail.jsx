import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getOrderById, cancelOrder } from '../services/api';
import { CartContext } from '../context/CartContext';
import { CheckCircle, Package, Truck, XCircle, Clock, ChevronLeft, Calendar, DollarSign, User, MapPin, Tag } from 'lucide-react';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { clearCart } = useContext(CartContext);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await getOrderById(id);
        console.log('[OrderDetail] Dữ liệu đơn hàng:', response.data);
        if (!response.data || !response.data.items) {
          throw new Error('Dữ liệu đơn hàng không hợp lệ hoặc không có sản phẩm');
        }
        setOrder(response.data);
        setLoading(false);
      } catch (error) {
        console.error('[OrderDetail] Lỗi khi tải đơn hàng:', error);
        setError(error.response?.data?.message || error.message || 'Lỗi không xác định');
        toast.error('Lỗi khi tải đơn hàng: ' + (error.response?.data?.message || error.message));
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) return;
    try {
      await cancelOrder(id);
      toast.success('Hủy đơn hàng thành công');
      setOrder((prev) => ({ ...prev, status: 'cancelled' }));
      clearCart();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi hủy đơn hàng');
    }
  };

  // Ánh xạ trạng thái từ API sang nhãn hiển thị và xác định các bước trong timeline
  const getStatusSteps = () => {
    const status = order.status.toLowerCase(); // Chuẩn hóa trạng thái từ API
    const steps = [
      { status: 'pending', label: 'Đang xử lý', icon: Clock },
      { status: 'processing', label: 'Đang chuẩn bị', icon: Package },
      { status: 'shipped', label: 'Đang giao', icon: Truck },
      { status: 'delivered', label: 'Đã giao', icon: CheckCircle },
    ];

    if (status === 'cancelled') {
      return [{ status: 'cancelled', label: 'Đã hủy', icon: XCircle }];
    }

    return steps.map((step, index) => ({
      ...step,
      isActive: status === step.status,
      isCompleted:
        steps.findIndex(s => s.status === status) >= index || status === 'delivered',
    }));
  };

  // Ánh xạ trạng thái để hiển thị trong thông tin đơn hàng
  const displayStatus = () => {
    const status = order.status.toLowerCase();
    switch (status) {
      case 'pending':
        return 'Đang xử lý';
      case 'processing':
        return 'Đang chuẩn bị';
      case 'shipped':
        return 'Đang giao';
      case 'delivered':
        return 'Đã giao';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-black border-t-[#D4AF37] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-bold uppercase tracking-widest text-black">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 bg-white">
        <p className="text-xl text-red-600 mb-6 font-light uppercase tracking-wide">Lỗi: {error}</p>
        <Link to="/don-hang" className="inline-block border-b-2 border-black text-black font-bold uppercase tracking-widest hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all pb-1">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20 bg-white">
        <p className="text-xl text-red-600 mb-6 font-light uppercase tracking-wide">Đơn hàng không tồn tại</p>
        <Link to="/don-hang" className="inline-block border-b-2 border-black text-black font-bold uppercase tracking-widest hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all pb-1">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const statusSteps = getStatusSteps();

  return (
    <div className="container mx-auto py-16 px-4 max-w-6xl bg-white font-sans">
      <div className="mb-10 text-center relative">
        <Link to="/don-hang" className="absolute left-0 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-black transition-colors">
            <ChevronLeft size={32} strokeWidth={1} />
        </Link>
        <h1 className="text-3xl md:text-4xl font-light text-black uppercase tracking-[6px] mb-2">
          Đơn Hàng #{id}
        </h1>
        <div className="w-20 h-0.5 bg-[#D4AF37] mx-auto"></div>
      </div>

      {/* Card chứa thông tin đơn hàng */}
      <div className="bg-white border border-gray-200 shadow-sm p-8 md:p-12 relative overflow-hidden">
        {/* Decorative Element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-bl-full -mr-10 -mt-10"></div>

        {/* Thông tin cơ bản */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12 relative z-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <Calendar className="text-[#D4AF37]" size={20} />
                <p className="text-gray-600 text-sm uppercase tracking-wide">
                <strong className="text-black font-bold mr-2">Ngày đặt:</strong>
                {new Date(order.createdAt).toLocaleString('vi-VN')}
                </p>
            </div>
            
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <DollarSign className="text-[#D4AF37]" size={20} />
                <div>
                    <p className="text-gray-600 text-sm uppercase tracking-wide mb-1">
                        <strong className="text-black font-bold mr-2">Tổng tiền:</strong>
                        <span className="text-[#D4AF37] font-bold text-lg">
                            {order.total?.toLocaleString() || 0} VNĐ
                        </span>
                    </p>
                    {order.discount_amount > 0 && (
                    <p className="text-green-600 text-xs italic">
                        (Đã giảm: {order.discount_amount?.toLocaleString() || 0} VNĐ)
                    </p>
                    )}
                </div>
            </div>

            <div className="flex items-start gap-3 pb-4 border-b border-gray-100">
                <MapPin className="text-[#D4AF37] mt-1" size={20} />
                <div>
                    <p className="text-gray-600 text-sm leading-relaxed">
                        <strong className="text-black font-bold uppercase tracking-wide block mb-1">Địa chỉ giao hàng:</strong>
                        {order.address}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">
                        {order.phone || 'SĐT: --'} • {order.email || 'Email: --'}
                    </p>
                </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className={`p-2 rounded-full ${
                  order.status.toLowerCase() === 'cancelled' ? 'bg-red-50 text-red-600' :
                  order.status.toLowerCase() === 'delivered' ? 'bg-green-50 text-green-600' :
                  'bg-blue-50 text-blue-600'
                }`}>
                    {order.status.toLowerCase() === 'cancelled' ? <XCircle size={20}/> : 
                     order.status.toLowerCase() === 'delivered' ? <CheckCircle size={20}/> : <Clock size={20}/>}
                </div>
                <p className="text-gray-600 text-sm uppercase tracking-wide">
                <strong className="text-black font-bold mr-2">Trạng thái:</strong>
                <span
                    className={`font-bold ${
                    order.status.toLowerCase() === 'cancelled'
                        ? 'text-red-600'
                        : order.status.toLowerCase() === 'delivered'
                        ? 'text-green-600'
                        : 'text-blue-600'
                    }`}
                >
                    {displayStatus()}
                </span>
                </p>
            </div>

            {order.coupon_code && (
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <Tag className="text-[#D4AF37]" size={20} />
                <p className="text-gray-600 text-sm uppercase tracking-wide">
                    <strong className="text-black font-bold mr-2">Mã giảm giá:</strong>
                    <span className="bg-black text-white px-2 py-1 text-xs font-mono">{order.coupon_code}</span>
                </p>
              </div>
            )}

            {order.status.toLowerCase() !== 'cancelled' &&
              order.status.toLowerCase() !== 'delivered' && (
                <div className="bg-gray-50 p-4 border-l-4 border-[#D4AF37]">
                    <p className="text-gray-600 text-sm">
                    <strong className="text-black font-bold uppercase tracking-wide block mb-1">Dự kiến giao hàng:</strong>
                    {new Date(
                        new Date(order.createdAt).getTime() + 3 * 24 * 60 * 60 * 1000
                    ).toLocaleDateString('vi-VN')}{' '}
                    <span className="text-xs text-gray-400 italic">(ước tính 3 ngày)</span>
                    </p>
                </div>
              )}
          </div>
        </div>

        {/* Timeline trạng thái đơn hàng */}
        <div className="mb-16">
          <h2 className="text-lg font-bold text-black uppercase tracking-widest mb-8 border-b border-black pb-2 inline-block">
            Tiến Trình Đơn Hàng
          </h2>
          <div className="relative px-4">
            {/* Thanh ngang của timeline */}
            <div className="absolute top-6 left-0 w-full h-0.5 bg-gray-200">
              <div
                className={`h-full transition-all duration-1000 ease-out ${
                    order.status.toLowerCase() === 'cancelled' ? 'bg-red-500' : 'bg-[#D4AF37]'
                }`}
                style={{
                  width:
                    order.status.toLowerCase() === 'cancelled'
                      ? '100%'
                      : order.status.toLowerCase() === 'pending'
                      ? '15%'
                      : order.status.toLowerCase() === 'processing'
                      ? '40%'
                      : order.status.toLowerCase() === 'shipped'
                      ? '70%'
                      : '100%',
                }}
              ></div>
            </div>

            {/* Các bước trong timeline */}
            <div className="flex justify-between relative z-10">
              {statusSteps.map((step, index) => {
                const Icon = step.icon;
                const isCancelled = order.status.toLowerCase() === 'cancelled';
                const isActiveOrCompleted = step.isActive || step.isCompleted;
                
                return (
                  <div key={index} className="flex flex-col items-center group">
                    <div
                      className={`w-12 h-12 flex items-center justify-center rounded-full mb-3 transition-all duration-500 border-4 ${
                        isCancelled 
                            ? 'bg-red-600 border-red-100 text-white' 
                            : isActiveOrCompleted
                                ? 'bg-[#D4AF37] border-[#D4AF37]/20 text-white shadow-lg shadow-[#D4AF37]/30'
                                : 'bg-white border-gray-200 text-gray-300'
                      }`}
                    >
                      <Icon size={20} strokeWidth={isActiveOrCompleted ? 2 : 1.5} />
                    </div>
                    <p
                      className={`text-xs font-bold uppercase tracking-wider text-center transition-colors ${
                        isCancelled 
                            ? 'text-red-600' 
                            : isActiveOrCompleted
                                ? 'text-black'
                                : 'text-gray-300'
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.isActive && (
                      <p className="text-[10px] text-gray-400 mt-1 font-mono">
                        {new Date(order.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Danh sách sản phẩm */}
        <div className="mb-12">
          <h2 className="text-lg font-bold text-black uppercase tracking-widest mb-6 border-b border-black pb-2 inline-block">
            Sản Phẩm ({order.items?.length || 0})
          </h2>
          <div className="space-y-6">
            {order.items && order.items.length > 0 ? (
                order.items.map((item) => (
                <div
                    key={item.id}
                    className="flex items-start md:items-center gap-6 pb-6 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors p-4 -mx-4 rounded-lg"
                >
                    <div className="w-20 h-24 md:w-24 md:h-32 bg-gray-100 flex-shrink-0 overflow-hidden border border-gray-200">
                        <img
                        src={item.image || 'https://via.placeholder.com/100'}
                        alt={item.name || 'Sản phẩm không xác định'}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                        />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-base font-bold text-black uppercase tracking-wide mb-2 truncate">
                            {item.name || 'Sản phẩm không xác định'}
                        </p>
                        <div className="flex flex-wrap gap-4 text-xs text-gray-500 uppercase tracking-wider mb-2">
                            <span className="border-r border-gray-300 pr-4">Size: <strong className="text-black">{item.size || '-'}</strong></span>
                            <span>Màu: <strong className="text-black">{item.color || '-'}</strong></span>
                        </div>
                        <div className="flex justify-between items-end mt-2">
                            <p className="text-sm text-gray-500">
                                <span className="font-mono">x</span> <span className="font-bold text-black">{item.quantity || 0}</span>
                            </p>
                            <p className="text-lg font-bold text-[#D4AF37]">
                                {item.price?.toLocaleString() || 0} VNĐ
                            </p>
                        </div>
                    </div>
                </div>
                ))
            ) : (
                <p className="text-gray-500 italic text-center py-8">Không có sản phẩm nào trong đơn hàng này.</p>
            )}
          </div>
        </div>

        {/* Nút thao tác */}
        <div className="flex flex-wrap gap-4 justify-end border-t border-gray-200 pt-8">
          {order.status.toLowerCase() === 'pending' && (
            <button
              onClick={handleCancelOrder}
              className="flex items-center space-x-2 px-8 py-3 bg-white border border-red-600 text-red-600 font-bold uppercase text-xs tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-sm hover:shadow-red-200"
            >
              <XCircle size={16} />
              <span>Hủy Đơn Hàng</span>
            </button>
          )}
          {order.status.toLowerCase() === 'delivered' && (
            <Link
              to={`/danh-gia/${id}`}
              className="flex items-center space-x-2 px-8 py-3 bg-black text-white font-bold uppercase text-xs tracking-widest hover:bg-[#D4AF37] hover:text-black transition-all shadow-lg"
            >
              <span>Đánh Giá Sản Phẩm</span>
            </Link>
          )}
          {order.status.toLowerCase() !== 'delivered' &&
            order.status.toLowerCase() !== 'cancelled' && (
              <a
                href="mailto:support@thoitrangxyz.com?subject=Hỗ trợ đơn hàng"
                className="flex items-center space-x-2 px-8 py-3 bg-white border border-black text-black font-bold uppercase text-xs tracking-widest hover:bg-black hover:text-white transition-all shadow-sm"
              >
                <span>Liên Hệ Hỗ Trợ</span>
              </a>
            )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
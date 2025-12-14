import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { createOrder, createMoMoPayment, createVNPayPayment, calculateShippingGHTK } from '../services/api';
import { toast } from 'react-toastify';
import { Helmet } from 'react-helmet-async';
import { Brush, PackageCheck, Zap } from 'lucide-react'; 
  
const Checkout = () => {
  const { user } = useContext(AuthContext);
  const { cart, clearCart, couponCode, discountAmount, applyCoupon, removeCoupon } = useContext(CartContext);
  const navigate = useNavigate();
  const location = useLocation();
  const { orderId } = useParams();

  const [formData, setFormData] = useState({
    fullName: user?.username || '',
    phoneNumber: '',
    email: user?.email || '',
    address: '',
    city: '',
    district: '',
    ward: '',
    notes: '',
  });

  const [inputCouponCode, setInputCouponCode] = useState(couponCode || '');
  const [couponMessage, setCouponMessage] = useState('');
  const [couponMessageType, setCouponMessageType] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [shippingFee, setShippingFee] = useState(30000);
  const [isShippingCalculated, setIsShippingCalculated] = useState(false);
  
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const finalTotal = subtotal + shippingFee - discountAmount;
  
  // THÊM MỚI: Kiểm tra có sản phẩm tùy chỉnh hay không
  const hasCustomDesign = cart.some(item => item.design_data);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const status = query.get('status');
    const message = query.get('message');

    if (status === 'error') {
      toast.error(message || 'Thanh toán thất bại');
    } else if (status === 'success' && orderId) {
      toast.success('Thanh toán thành công!');
      clearCart();
      navigate(`/don-hang/${orderId}`);
    }

    if (cart.length === 0) {
      navigate('/gio-hang');
      toast.info('Giỏ hàng trống, vui lòng thêm sản phẩm trước khi thanh toán');
    }
    console.log('[Checkout] Cart state:', cart);
  }, [cart, navigate, location, orderId]);

  const calculateShippingFee = async () => {
    console.log('[Checkout] Bắt đầu tính phí vận chuyển');
    if (!formData.city || !formData.address) {
      setShippingFee(30000);
      setIsShippingCalculated(true);
      toast.error('Vui lòng nhập tỉnh/thành phố và địa chỉ để tính phí vận chuyển chính xác');
      return;
    }
    
    try {
      const shippingData = {
        city: formData.city,
        district: formData.district,
        ward: formData.ward,
        address: formData.address,
        orderValue: subtotal,
      };

      console.log('[Checkout] Dữ liệu gửi đi:', shippingData);
      const response = await calculateShippingGHTK(shippingData);
      console.log('[Checkout] Phản hồi từ API:', response);

      if (response.success === false) {
        throw new Error(response.message || 'Không thể tính phí vận chuyển');
      }
      const fee = response.total || 30000;
      setShippingFee(Number(fee));
      setIsShippingCalculated(true);
      toast.success(`Phí vận chuyển: ${fee.toLocaleString()} VNĐ`);
    } catch (err) {
      console.error('[Checkout] Lỗi tính phí vận chuyển:', err.response?.data || err.message || err);
      setShippingFee(30000);
      setIsShippingCalculated(true);
      toast.error('Lỗi khi tính phí vận chuyển, sử dụng giá mặc định 30,000 VNĐ');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newFormData = {
        ...prev,
        [name]: value,
      };
      console.log('[Checkout] Form data updated:', newFormData);
      return newFormData;
    });
    if (name === 'city' && isShippingCalculated) {
      calculateShippingFee();
    }
  };
  
  const handleApplyCoupon = async () => {
    if (!inputCouponCode.trim()) {
      setCouponMessage('Vui lòng nhập mã giảm giá');
      setCouponMessageType('error');
      return;
    }

    try {
      console.log('[Checkout] Áp dụng mã giảm giá:', { code: inputCouponCode, cartTotal: subtotal });
      const response = await applyCoupon(inputCouponCode, subtotal);
      
      const responseData = response.data; // Lấy data từ response
      
      console.log('[Checkout] Kết quả áp mã:', responseData);
      if (responseData.valid) {
        setCouponMessage(`Mã giảm giá đã được áp dụng! Bạn tiết kiệm ${responseData.discountAmount.toLocaleString()} VNĐ`);
        setCouponMessageType('success');
      } else {
        setCouponMessage(responseData.message);
        setCouponMessageType('error');
        removeCoupon();
      }
    } catch (err) {
      console.error('[Checkout] Lỗi áp mã giảm giá:', err.response?.data || err.message);
      setCouponMessage(err.response?.data?.message || 'Lỗi khi kiểm tra mã giảm giá');
      setCouponMessageType('error');
      removeCoupon();
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponMessage('Mã giảm giá đã được xóa');
    setCouponMessageType('info');
    setInputCouponCode('');
  };

  const validateForm = () => {
    const requiredFields = ['fullName', 'phoneNumber', 'email', 'address', 'city'];
    
    for (const field of requiredFields) {
      if (!formData[field]?.trim()) {
        toast.error(`Vui lòng nhập ${getFieldLabel(field)}`);
        return false;
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Email không hợp lệ');
      return false;
    }

    const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
    if (!phoneRegex.test(formData.phoneNumber)) {
      toast.error('Số điện thoại không hợp lệ');
      return false;
    }

    return true;
  };
  
  const getFieldLabel = (field) => {
    const labels = {
      fullName: 'họ tên',
      phoneNumber: 'số điện thoại',
      email: 'email',
      address: 'địa chỉ',
      city: 'tỉnh/thành phố',
      district: 'quận/huyện',
      ward: 'phường/xã',
    };
    return labels[field] || field;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Vui lòng đăng nhập để đặt hàng');
      navigate('/dang-nhap');
      return;
    }
    
    if (!validateForm()) {
      return;
    }

    const fullAddress = `${formData.address}, ${formData.ward}, ${formData.district}, ${formData.city}`;
    
    // Cập nhật items để bao gồm design_data
    const items = cart.map((item) => ({
      productId: Number(item.productId || item.id),
      quantity: Number(item.quantity),
      size: item.size || '',
      color: item.color || '',
      design_data: item.design_data || null, // THÊM MỚI: design_data
    }));

    try {
      setIsProcessing(true);
      
      const orderData = {
        items,
        address: fullAddress,
        phone: formData.phoneNumber,
        email: formData.email,
        couponCode: couponCode || undefined,
        notes: formData.notes || undefined,
        paymentMethod: paymentMethod,
        shippingFee: shippingFee,
        isCustomDesignOrder: hasCustomDesign, // THÊM MỚI: Cờ cho BE biết đây là đơn POD
      };
      
      console.log('[Checkout] Gửi dữ liệu đặt hàng:', orderData);
      const response = await createOrder(orderData);
      console.log('[Checkout] Kết quả đặt hàng:', response.data);
      
      // Xử lý Printub order (THÊM MỚI)
      if (hasCustomDesign && response.data.printubOrderId) {
        toast.info('Đơn hàng tùy chỉnh đã được gửi đến xưởng in (Mô phỏng)! Mã đơn Printub: ' + response.data.printubOrderId, { autoClose: 5000 });
      }

      // Xử lý thanh toán
      if (paymentMethod === 'momo') {
        const momoResponse = await createMoMoPayment(response.data.orderId);
        console.log('[Checkout] MoMo payment response:', momoResponse);
        if (momoResponse.payUrl) {
          window.location.href = momoResponse.payUrl;
          return;
        } else {
          throw new Error('Không thể tạo yêu cầu thanh toán MoMo');
        }
      } else if (paymentMethod === 'vnpay') {
        try {
          console.log('[Checkout] Tạo thanh toán VNPay:', { finalTotal, orderId: response.data.orderId });
          
          const vnpayResponse = await createVNPayPayment(finalTotal, response.data.orderId);
          console.log('[Checkout] VNPay payment response:', vnpayResponse);
          
          const paymentUrl = vnpayResponse.paymentUrl;
          if (paymentUrl) {
            toast.info('Đang chuyển hướng đến trang thanh toán VNPay...');
            setTimeout(() => {
              window.location.href = paymentUrl;
            }, 1000);
            return;
          } else {
            throw new Error('Không thể tạo liên kết thanh toán VNPay');
          }
        } catch (vnpayError) {
          console.error('[Checkout] Lỗi VNPay:', vnpayError);
          toast.error(`Đặt hàng thành công nhưng không thể tạo liên kết thanh toán VNPay: ${vnpayError.message}`);
          toast.info('Bạn có thể thanh toán sau hoặc chọn phương thức thanh toán khác');
          clearCart();
          navigate(`/don-hang/${response.data.orderId}`);
          return;
        }
      } else {
        toast.success('Đặt hàng thành công!');
        clearCart();
        navigate(`/don-hang/${response.data.orderId}`);
        return;
      }
    } catch (err) {
      console.error('[Checkout] Lỗi đặt hàng:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Lỗi khi đặt hàng, vui lòng thử lại');
    } finally {
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    return <div className="container mx-auto py-12 text-center">Đang chuyển hướng...</div>;
  }

  return (
    <div className="container mx-auto py-12 px-4 bg-white font-sans min-h-screen">
      <Helmet>
        <title>Thanh Toán - Thời Trang XYZ</title>
        <meta name="description" content="Thanh toán đơn hàng của bạn" />
      </Helmet>
      
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-black uppercase tracking-[4px] mb-2">Thanh Toán</h1>
        <div className="w-20 h-1 bg-[#D4AF37] mx-auto"></div>
      </div>

      {/* THÔNG BÁO ĐƠN HÀNG TÙY CHỈNH (THÊM MỚI) */}
      {hasCustomDesign && (
        <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-r-lg shadow-sm">
                <div className="flex items-start">
                    <Brush className="h-6 w-6 text-purple-500 flex-shrink-0 mt-1" />
                    <div className="ml-3">
                        <h3 className="text-sm font-bold text-purple-800 uppercase tracking-wider">Đơn hàng có thiết kế tùy chỉnh (Print On Demand)</h3>
                        <p className="mt-1 text-xs text-purple-700 font-medium">Sản phẩm này sẽ được gửi thông tin đến xưởng in (Mô phỏng) để sản xuất theo yêu cầu của bạn. Thời gian xử lý có thể lâu hơn.</p>
                    </div>
                </div>
            </div>
        </div>
      )}
      {/* KẾT THÚC THÔNG BÁO TÙY CHỈNH */}
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="bg-white p-0">
            <h2 className="text-lg font-bold uppercase tracking-wide mb-6 pb-2 border-b border-gray-200 flex items-center">
                <span className="bg-black text-white w-6 h-6 flex items-center justify-center rounded-full text-xs mr-3">1</span>
                Thông tin giao hàng
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Họ tên <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                    placeholder="Nhập họ tên đầy đủ"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Số điện thoại <span className="text-red-500">*</span></label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                    placeholder="Nhập số điện thoại"
                    required
                  />
                </div>
              </div>
              
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Email <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                  placeholder="Nhập địa chỉ email"
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Tỉnh/Thành phố <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                    placeholder="Tỉnh/TP"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Quận/Huyện</label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                    placeholder="Quận/Huyện"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Phường/Xã</label>
                  <input
                    type="text"
                    name="ward"
                    value={formData.ward}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                    placeholder="Phường/Xã"
                  />
                </div>
              </div>
              
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Địa chỉ chi tiết <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                  placeholder="Số nhà, tên đường..."
                  required
                />
              </div>
              
              <div className="mb-8">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Ghi chú đơn hàng</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                  rows="3"
                  placeholder="Ghi chú về đơn hàng (tùy chọn)"
                ></textarea>
              </div>

              <button
                type="button"
                onClick={calculateShippingFee}
                className="w-full mb-8 bg-white border border-black text-black px-6 py-3 hover:bg-black hover:text-white transition-all uppercase text-xs font-bold tracking-widest"
              >
                Tính phí vận chuyển
              </button>

              <h2 className="text-lg font-bold uppercase tracking-wide mb-6 pb-2 border-b border-gray-200 flex items-center">
                <span className="bg-black text-white w-6 h-6 flex items-center justify-center rounded-full text-xs mr-3">2</span>
                Phương thức thanh toán
              </h2>
              
              <div className="space-y-4 mb-8">
                <div className="border border-gray-200 p-4 hover:border-[#D4AF37] transition-colors cursor-pointer" onClick={() => setPaymentMethod('cod')}>
                  <div className="flex items-center">
                    <input
                      id="cod"
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                    />
                    <label htmlFor="cod" className="ml-3 block font-bold text-gray-800 uppercase text-sm cursor-pointer">
                      Thanh toán khi nhận hàng (COD)
                    </label>
                  </div>
                  {paymentMethod === 'cod' && (
                      <p className="text-gray-500 text-xs ml-7 mt-2">Thanh toán bằng tiền mặt khi giao hàng tận nơi.</p>
                  )}
                </div>

                <div className="border border-gray-200 p-4 hover:border-[#D4AF37] transition-colors cursor-pointer" onClick={() => setPaymentMethod('momo')}>
                  <div className="flex items-center">
                    <input
                      id="momo"
                      type="radio"
                      name="paymentMethod"
                      value="momo"
                      checked={paymentMethod === 'momo'}
                      onChange={() => setPaymentMethod('momo')}
                      className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                    />
                    <label htmlFor="momo" className="ml-3 block font-bold text-gray-800 uppercase text-sm cursor-pointer">
                      Thanh toán qua MoMo
                    </label>
                  </div>
                   {paymentMethod === 'momo' && (
                      <p className="text-gray-500 text-xs ml-7 mt-2">Quét mã QR hoặc chuyển hướng đến ứng dụng MoMo.</p>
                  )}
                </div>

                <div className="border border-gray-200 p-4 hover:border-[#D4AF37] transition-colors cursor-pointer" onClick={() => setPaymentMethod('vnpay')}>
                  <div className="flex items-center">
                    <input
                      id="vnpay"
                      type="radio"
                      name="paymentMethod"
                      value="vnpay"
                      checked={paymentMethod === 'vnpay'}
                      onChange={() => setPaymentMethod('vnpay')}
                      className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                    />
                    <label htmlFor="vnpay" className="ml-3 block font-bold text-gray-800 uppercase text-sm cursor-pointer">
                      Thanh toán qua VNPay
                    </label>
                  </div>
                   {paymentMethod === 'vnpay' && (
                      <p className="text-gray-500 text-xs ml-7 mt-2">Thanh toán qua thẻ ATM/Visa/MasterCard hoặc ứng dụng ngân hàng.</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className={`w-full ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#D4AF37] hover:bg-[#b5952f]'} text-white px-6 py-4 font-bold uppercase tracking-[2px] transition-all duration-300 shadow-lg`}
              >
                {isProcessing ? 'Đang xử lý...' : paymentMethod === 'momo' ? 'Thanh toán MoMo' : paymentMethod === 'vnpay' ? 'Thanh toán VNPay' : 'HOÀN TẤT ĐẶT HÀNG'}
              </button>
            </form>
          </div>
        </div>
        
        <div className="lg:col-span-1">
          <div className="bg-gray-50 p-8 border border-gray-200 sticky top-10">
            <h2 className="text-lg font-bold uppercase tracking-wide mb-6 pb-2 border-b border-black">Đơn hàng của bạn</h2>
            
            <div className="space-y-6 mb-8">
              {cart.map((item) => (
                <div key={`${item.productId}-${item.size}-${item.color}-${item.design_data ? 'custom' : 'std'}`} className="flex items-start space-x-4">
                  <div className="w-16 h-20 bg-white border border-gray-200 flex-shrink-0 relative">
                    {item.image && (
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                      />
                    )}
                    {/* Icon cho sản phẩm tùy chỉnh */}
                    {item.design_data && (
                        <Brush size={16} className="absolute -top-1 -right-1 text-white bg-purple-600 rounded-full p-0.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-black text-sm uppercase tracking-wide truncate">{item.name}</h3>
                    <p className="text-xs text-gray-500 mt-1 uppercase">
                        Size: {item.size} | Màu: {item.color}
                        {item.design_data && <span className="ml-2 text-xs text-purple-600 font-bold">(POD)</span>}
                    </p>
                    <div className="flex justify-between mt-2 items-end">
                      <span className="text-xs text-gray-600 font-medium">x {item.quantity}</span>
                      <span className="font-bold text-sm">{(item.price * item.quantity).toLocaleString()} VNĐ</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mb-8 pt-6 border-t border-gray-200">
              <h3 className="font-bold text-xs uppercase tracking-wide mb-3 text-gray-500">Mã giảm giá</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputCouponCode}
                  onChange={(e) => setInputCouponCode(e.target.value)}
                  className="flex-1 p-2 border border-gray-300 focus:outline-none focus:border-black text-sm uppercase"
                  placeholder="NHẬP MÃ"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="bg-black text-white px-4 py-2 hover:bg-[#333] transition uppercase text-xs font-bold"
                >
                  Áp dụng
                </button>
              </div>
              {couponCode && (
                <div className="mt-3 flex justify-between items-center bg-[#D4AF37]/10 p-2 border border-[#D4AF37]/20">
                  <span className="text-[#D4AF37] text-xs font-bold">ĐANG DÙNG: {couponCode}</span>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-gray-400 hover:text-red-600 transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                      <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
                    </svg>
                  </button>
                </div>
              )}
              {couponMessage && (
                <p className={`mt-2 text-xs italic ${couponMessageType === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                  {couponMessage}
                </p>
              )}
            </div>
            
            <div className="space-y-3 pt-6 border-t border-gray-200">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tạm tính:</span>
                <span className="font-medium">{subtotal.toLocaleString()} VNĐ</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Phí vận chuyển:</span>
                <span className="font-medium">{shippingFee.toLocaleString()} VNĐ</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-[#D4AF37]">
                  <span>Giảm giá:</span>
                  <span>-{discountAmount.toLocaleString()} VNĐ</span>
                </div>
              )}
              <div className="flex justify-between py-4 text-xl font-bold border-t border-black mt-4 items-end">
                <span className="uppercase tracking-wide text-base">Tổng cộng:</span>
                <span className="text-[#D4AF37]">{finalTotal.toLocaleString()} VNĐ</span>
              </div>
            </div>
            
            <div className="mt-6 text-[10px] text-gray-400 text-center leading-relaxed">
              Bằng cách đặt hàng, bạn đồng ý với <a href="#" className="underline hover:text-black">điều khoản dịch vụ</a> và <a href="#" className="underline hover:text-black">chính sách bảo mật</a> của XYZ Fashion.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
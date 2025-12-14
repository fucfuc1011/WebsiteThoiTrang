import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { getPublicCoupons, claimCoupon } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Tag, Copy, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const DiscountPage = () => {
  const { user } = useContext(AuthContext);
  const [coupons, setCoupons] = useState([]);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claimedCoupons, setClaimedCoupons] = useState({});
  const [hasClaimedAny, setHasClaimedAny] = useState(false); 

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        setLoading(true);
        const res = await getPublicCoupons();
        if (res.data && res.data.coupons) {
          setCoupons(res.data.coupons);
          if (user && user.id) {
            const userClaims = await fetchUserClaims();
            const claimedMap = Object.fromEntries(userClaims.map(id => [id, true]));
            setClaimedCoupons(claimedMap);
          }
        } else {
          // toast.error('Không có mã giảm giá hợp lệ'); // Optional: hide to avoid annoyance
          setCoupons([]);
        }
      } catch (err) {
        toast.error('Lỗi khi lấy mã giảm giá: ' + err.message);
        setCoupons([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, [user]);

  const fetchUserClaims = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/coupons/user-claims', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      return data.claimedCoupons || [];
    } catch (err) {
      console.error('[DiscountPage] Lỗi khi lấy danh sách mã đã lấy:', err);
      return [];
    }
  };

  const handleClaimCoupon = async (couponId, code, usageLimit, timesUsed) => {
    if (!user) {
      toast.info('Vui lòng đăng nhập để lấy mã giảm giá');
      return;
    }

    try {
      const remainingUses = usageLimit - (timesUsed || 0);
      if (remainingUses <= 0) {
        toast.error('Mã giảm giá đã hết lượt sử dụng!');
        return;
      }

      const response = await claimCoupon(couponId, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      console.log('[DiscountPage] Phản hồi từ claimCoupon:', response);

      setCoupons(coupons.map(coupon =>
        coupon.id === couponId ? { ...coupon, times_used: (coupon.times_used || 0) + 1 } : coupon
      ));

      await navigator.clipboard.writeText(code);
      toast.success(`Đã copy mã giảm giá: ${code}`);

      setClaimedCoupons(prev => ({ ...prev, [couponId]: true }));
      setHasClaimedAny(true);
      setSelectedCoupon(code);
    } catch (err) {
      console.error('[DiscountPage] Lỗi khi lấy mã:', err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || 'Lỗi khi lấy mã: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm uppercase tracking-wide">Đang tải ưu đãi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 bg-gray-50 min-h-screen">
      <div className="text-center mb-16">
        <h1 className="text-3xl md:text-4xl font-bold text-black mb-4 uppercase tracking-[4px]">
          Ưu Đãi Đặc Biệt
        </h1>
        <div className="w-24 h-1 bg-[#D4AF37] mx-auto mb-6"></div>
        <p className="text-gray-500 font-light max-w-2xl mx-auto">
          Khám phá các mã giảm giá độc quyền dành riêng cho bạn. Hãy nhanh tay, số lượng có hạn!
        </p>
      </div>

      {coupons.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-200">
          <Tag className="mx-auto mb-6 text-gray-300" size={64} />
          <p className="text-gray-500 text-lg uppercase tracking-wide">Hiện tại không có mã giảm giá nào.</p>
          <p className="text-gray-400 text-sm mt-2">Vui lòng quay lại sau.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {coupons.map(coupon => {
            const remainingUses = coupon.usage_limit - (coupon.times_used || 0);
            const isExpired = new Date(coupon.expiry_date) < new Date();
            const isClaimed = claimedCoupons[coupon.id] || false;
            const disableButton = isClaimed;

            return (
              <div
                key={coupon.id}
                className="bg-white border border-gray-200 hover:border-[#D4AF37] transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col group relative overflow-hidden"
              >
                {/* Decorative Elements */}
                <div className="absolute top-0 left-0 w-1 h-full bg-[#D4AF37]"></div>
                <div className="absolute -right-6 -top-6 w-16 h-16 bg-gray-100 rounded-full group-hover:bg-[#D4AF37]/10 transition-colors"></div>

                <div className="p-8 pb-4 flex-grow">
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-black text-white px-4 py-2 text-lg font-bold font-mono tracking-wider border border-dashed border-gray-600">
                      {coupon.code}
                    </div>
                    {remainingUses <= 5 && remainingUses > 0 && (
                        <span className="text-red-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 border border-red-200 px-2 py-1 bg-red-50">
                            <AlertTriangle size={12}/> Sắp hết
                        </span>
                    )}
                  </div>

                  <div className="mb-6">
                    <p className="text-3xl font-bold text-[#D4AF37] mb-2">
                        {coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `${coupon.discount_value.toLocaleString()}₫`}
                        <span className="text-sm font-normal text-black ml-1 uppercase tracking-wide">OFF</span>
                    </p>
                    <p className="text-gray-600 text-sm font-light">
                        Cho đơn hàng từ <span className="font-medium text-black">{coupon.min_purchase_amount ? coupon.min_purchase_amount.toLocaleString() : 0} VNĐ</span>
                    </p>
                    
                    {coupon.discount_type === 'percentage' && coupon.max_discount_amount && (
                    <p className="text-gray-400 text-xs mt-1 italic">
                        *Giảm tối đa: {coupon.max_discount_amount.toLocaleString()} VNĐ
                    </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-2 border-t border-gray-100 pt-4">
                    <Clock size={14} />
                    <span>Hết hạn: {new Date(coupon.expiry_date).toLocaleDateString('vi-VN')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Tag size={14} />
                    <span>Còn lại: {remainingUses}/{coupon.usage_limit} lượt</span>
                  </div>
                </div>

                <div className="p-6 pt-0 mt-auto">
                  <button
                    onClick={() => handleClaimCoupon(coupon.id, coupon.code, coupon.usage_limit, coupon.times_used)}
                    disabled={remainingUses <= 0 || isExpired || !coupon.is_active || disableButton}
                    className={`w-full py-4 text-center font-bold text-xs uppercase tracking-[2px] transition-all duration-300 flex items-center justify-center gap-2 border ${
                      remainingUses <= 0 || isExpired || !coupon.is_active || disableButton
                        ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                        : isClaimed
                        ? 'bg-green-600 text-white border-green-600 cursor-default'
                        : 'bg-white text-black border-black hover:bg-black hover:text-white'
                    }`}
                  >
                    {remainingUses <= 0
                      ? 'Hết lượt sử dụng'
                      : isExpired
                      ? 'Đã hết hạn'
                      : isClaimed
                      ? <><CheckCircle size={16} /> Đã lưu mã</>              
                      : <><Copy size={16} /> Lưu mã ngay</>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {selectedCoupon && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-black text-white px-8 py-4 shadow-2xl flex items-center gap-4 z-50 animate-bounce-subtle">
          <CheckCircle className="text-[#D4AF37]" size={24} />
          <div>
            <p className="text-sm font-light uppercase tracking-wide text-gray-300">Đã copy mã</p>
            <p className="text-lg font-bold text-white tracking-wider">{selectedCoupon}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscountPage;
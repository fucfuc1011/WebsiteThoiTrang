import React, { createContext, useState, useContext, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import { toast } from 'react-toastify';
import {
  getCart,
  addToCart as addToCartApi,
  updateCartItem,
  removeFromCart as removeFromCartApi,
  clearCart as clearCartApi,
  validateCoupon,
} from '../services/api';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState([]);
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponId, setCouponId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedCoupon = localStorage.getItem('coupon');
    if (savedCoupon) {
      try {
        const couponData = JSON.parse(savedCoupon);
        setCouponCode(couponData.code);
        setDiscountAmount(couponData.discount);
        setCouponId(couponData.id);
      } catch (err) {
        console.error('[CartContext] Error parsing saved coupon:', err);
        localStorage.removeItem('coupon');
      }
    }
  }, []);

  // Hàm tải giỏ hàng từ API
  const fetchCart = async () => {
    // Chỉ fetch khi có user và token
    if (!user || !localStorage.getItem('token')) {
        setCart([]);
        return;
    }

    setIsLoading(true);
    console.log('[CartContext] Fetching cart...');
    try {
      const response = await getCart();
      const cartData = response.data.cart || [];
      console.log('[CartContext] Raw cart data from API:', cartData);

      const normalizedCart = cartData
        .map(item => {
          if (!item.id && !item.productId) {
            return null;
          }

          // Normalize size
          let normalizedSize = [];
          if (item.size) {
            if (Array.isArray(item.size)) {
              normalizedSize = item.size;
            } else if (typeof item.size === 'string') {
              try {
                normalizedSize = item.size.startsWith('[') && item.size.endsWith(']')
                  ? JSON.parse(item.size)
                  : [item.size];
              } catch (err) {
                normalizedSize = [item.size];
              }
            }
          }

          // Normalize color
          let normalizedColor = [];
          if (item.color) {
            if (Array.isArray(item.color)) {
              normalizedColor = item.color;
            } else if (typeof item.color === 'string') {
              try {
                normalizedColor = item.color.startsWith('[') && item.color.endsWith(']')
                  ? JSON.parse(item.color)
                  : [item.color];
              } catch (err) {
                normalizedColor = [item.color];
              }
            }
          }

          return {
            ...item,
            id: item.id || item.productId,
            productId: item.productId || item.id,
            size: normalizedSize[0] || normalizedSize, // Lấy phần tử đầu tiên nếu là mảng
            color: normalizedColor[0] || normalizedColor, // Lấy phần tử đầu tiên nếu là mảng
            design_data: item.design_data || null // Thêm design_data
          };
        })
        .filter(item => item !== null);

      if (normalizedCart.length !== cartData.length) {
        console.warn('Một số sản phẩm không hợp lệ đã bị loại bỏ');
      }

      setCart(normalizedCart);

      if (couponCode) {
        const subtotal = normalizedCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        validateCouponSilently(couponCode, subtotal);
      }
    } catch (err) {
      console.error('[CartContext] Error fetching cart:', err.response?.data || err.message);
      setCart([]);
    } finally {
      setIsLoading(false);
    }
  };

  // --- QUAN TRỌNG: Lắng nghe sự kiện cập nhật từ VirtualTryOn ---
  useEffect(() => {
    const handleCartUpdate = () => {
      console.log('⚡ [CartContext] Nhận tín hiệu cart-updated -> Đang tải lại giỏ hàng...');
      fetchCart();
    };

    window.addEventListener('cart-updated', handleCartUpdate);
    // Lắng nghe cả storage event để đồng bộ giữa các tab
    window.addEventListener('storage', handleCartUpdate);

    return () => {
      window.removeEventListener('cart-updated', handleCartUpdate);
      window.removeEventListener('storage', handleCartUpdate);
    };
  }, [user]); // Re-bind khi user thay đổi để đảm bảo fetchCart dùng đúng user hiện tại

  // Fetch cart khi user đăng nhập
  useEffect(() => {
    if (user && localStorage.getItem('token')) {
      fetchCart();
    } else {
      setCart([]);
      removeCoupon();
    }
  }, [user]);

  const validateCouponSilently = async (code, subtotal) => {
    try {
      const response = await validateCoupon(code, subtotal);
      if (response.data.valid) {
        setCouponCode(code);
        setDiscountAmount(response.data.discount_amount);
        setCouponId(response.data.coupon_id);
      } else {
        removeCoupon();
      }
    } catch (err) {
      removeCoupon();
    }
  };

  // SỬA LẠI HÀM NÀY ĐỂ NHẬN ĐÚNG THAM SỐ
  const addToCart = async (productId, quantity = 1, size, color, design_data = null) => { 
    if (!user || !localStorage.getItem('token')) {
      toast.error('Vui lòng đăng nhập để thêm vào giỏ hàng');
      return;
    }
    
    // Log để debug
    console.log('[CartContext] addToCart called with:', { productId, quantity, size, color, design_data });
    
    try {
      await addToCartApi(productId, quantity, size, color, design_data);
      await fetchCart(); 
      
      // Dispatch event để các component khác biết giỏ hàng đã được cập nhật
      window.dispatchEvent(new Event('cart-updated'));
      
      if (design_data) {
        toast.success('Đã thêm sản phẩm tùy chỉnh vào giỏ hàng!');
      } else {
        toast.success('Đã thêm sản phẩm vào giỏ hàng!');
      }
    } catch (err) {
      console.error('[CartContext] Error adding to cart:', err);
      toast.error(err.response?.data?.message || 'Lỗi thêm vào giỏ hàng');
    }
  };

  const updateQuantity = async (productId, quantity, size, color, design_data = null) => { 
    if (quantity < 1) return;
    try {
      await updateCartItem(productId, quantity, size, color, design_data);
      await fetchCart();
      toast.success('Đã cập nhật số lượng!');
    } catch (err) {
      toast.error('Lỗi cập nhật giỏ hàng');
    }
  };

  const removeFromCart = async (productId, size, color, design_data = null) => {
    try {
      await removeFromCartApi(productId, size, color, design_data);
      await fetchCart();
      toast.success('Đã xóa sản phẩm!');
    } catch (err) {
      toast.error('Lỗi xóa sản phẩm');
    }
  };

  const clearCart = async () => { 
    try {
      await clearCartApi();
      setCart([]);
      removeCoupon();
      toast.success('Đã xóa toàn bộ giỏ hàng!');
    } catch (err) {
      toast.error('Lỗi xóa giỏ hàng');
    }
  };

  const applyCoupon = async (code, cartTotal) => { 
    try {
      const response = await validateCoupon(code, cartTotal);
      if (response.data.valid) {
        setCouponCode(code);
        setDiscountAmount(response.data.discount_amount);
        setCouponId(response.data.coupon_id);
        localStorage.setItem('coupon', JSON.stringify({
          code,
          discount: response.data.discount_amount,
          id: response.data.coupon_id
        }));
        toast.success('Áp dụng mã giảm giá thành công!');
        return { data: { valid: true, discountAmount: response.data.discount_amount } };
      } else {
        removeCoupon();
        toast.error(response.data.message || 'Mã giảm giá không hợp lệ');
        return { data: { valid: false, message: response.data.message } };
      }
    } catch (err) {
      removeCoupon();
      toast.error(err.response?.data?.message || 'Lỗi áp dụng mã giảm giá');
      throw err;
    }
  };

  const removeCoupon = () => {
    setCouponCode('');
    setDiscountAmount(0);
    setCouponId(null);
    localStorage.removeItem('coupon');
  };

  return ( 
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        fetchCart, // Export thêm hàm này nếu cần gọi thủ công
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        couponCode,
        discountAmount,
        couponId,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
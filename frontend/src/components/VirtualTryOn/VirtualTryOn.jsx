import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
// ĐƯỜNG DẪN IMPORT CHUẨN XÁC DỰA TRÊN CẤU TRÚC FILE CỦA BẠN
import { addToCart } from '../../services/api'; 
import './VirtualTryOn.css';

const VirtualTryOn = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // 1. Lấy dữ liệu sản phẩm từ navigation state
  const productData = location.state?.product;
  
  // 2. Các State quản lý hình ảnh
  const [personImage, setPersonImage] = useState(null);
  const [personPreview, setPersonPreview] = useState(null);
  const [garmentImageUrl, setGarmentImageUrl] = useState(null);
  const [garmentPreview, setGarmentPreview] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  
  // 3. Các State quản lý tiến trình (Loading, Error, Success)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // 4. Các State quản lý mua sắm (Size, Màu, Số lượng)
  const availableSizes = productData?.sizes || [];
  const availableColors = productData?.colors || [];
  
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  
  // State quản lý hiển thị nút "Xem giỏ hàng" sau khi thêm thành công
  const [showGoToCart, setShowGoToCart] = useState(false);
  
  const personInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // ==========================================
  // INITIALIZATION (KHỞI TẠO DỮ LIỆU)
  // ==========================================
  useEffect(() => {
    console.log('=== VIRTUALTRY-ON INITIALIZATION ===');
    
    // Kiểm tra nếu không có productData (ví dụ: reload trang)
    if (!productData) {
      console.error('[VirtualTryOn] ❌ Mất dữ liệu sản phẩm (do refresh trang)');
      return;
    }

    console.log('[VirtualTryOn] Product Data:', productData);
    
    if (productData) {
      // Logic tìm ảnh sản phẩm (Ưu tiên image -> images[0] -> imageUrl)
      const imageUrl = productData.image || 
                      (productData.images && productData.images[0]) || 
                      productData.imageUrl || 
                      null;
      
      if (imageUrl) {
        setGarmentImageUrl(imageUrl);
        setGarmentPreview(imageUrl);
        console.log('[VirtualTryOn] ✅ Đã set ảnh sản phẩm:', imageUrl);
      } else {
        console.error('[VirtualTryOn] ❌ Không tìm thấy ảnh sản phẩm!');
      }
      
      // Tự động chọn Size đầu tiên
      if (availableSizes && availableSizes.length > 0) {
        setSelectedSize(availableSizes[0]);
      }
      
      // Tự động chọn Màu đầu tiên
      if (availableColors && availableColors.length > 0) {
        setSelectedColor(availableColors[0]);
      }
    }
  }, [productData, availableSizes, availableColors]);

  // ==========================================
  // HELPER FUNCTIONS (XỬ LÝ GIÁ & ĐỊNH DẠNG)
  // ==========================================
  
  // Hàm chuyển đổi giá từ chuỗi/số sang số nguyên an toàn
  const parsePrice = (val) => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    // Loại bỏ dấu chấm hoặc phẩy trong chuỗi (ví dụ: "100.000" -> 100000)
    return parseFloat(val.toString().replace(/\./g, '').replace(/,/g, ''));
  };

  // Tính giá hiển thị (ưu tiên giá khuyến mãi)
  const getDisplayPrice = () => {
    if (!productData) return 0;
    const discountPrice = parsePrice(productData.discount_price);
    const originalPrice = parsePrice(productData.price);
    
    // Nếu có giá giảm hợp lệ thì dùng, không thì dùng giá gốc
    return (discountPrice > 0 && discountPrice < originalPrice) ? discountPrice : originalPrice;
  };

  // Tính tổng tiền
  const getTotalPrice = () => {
    return getDisplayPrice() * quantity;
  };

  // Định dạng tiền tệ Việt Nam
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price) + '₫';
  };

  // ==========================================
  // EVENT HANDLERS (XỬ LÝ TƯƠNG TÁC)
  // ==========================================

  const handleSizeChange = (size) => {
    console.log('[Selection] Size changed:', size);
    setSelectedSize(size);
    setSuccess(null);
    setShowGoToCart(false);
  };

  const handleColorChange = (color) => {
    console.log('[Selection] Color changed:', color);
    setSelectedColor(color);
    setSuccess(null);
    setShowGoToCart(false);
  };

  const handleQuantityChange = (newQty) => {
    const qty = Math.max(1, newQty); // Không cho phép nhỏ hơn 1
    setQuantity(qty);
  };

  // Xử lý khi chọn file ảnh người dùng
  const handlePersonImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate kích thước
      if (file.size > 10 * 1024 * 1024) {
        setError('❌ Ảnh quá lớn! Vui lòng chọn ảnh dưới 10MB');
        return;
      }
      // Validate định dạng
      if (!file.type.match('image/(jpeg|jpg|png|webp)')) {
        setError('❌ Chỉ chấp nhận file JPG, PNG hoặc WEBP');
        return;
      }
      
      setPersonImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPersonPreview(reader.result);
      reader.readAsDataURL(file);
      setError(null);
      console.log('[Upload] Person image selected:', file.name);
    }
  };

  // Drag & Drop Handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.match('image.*')) {
        handlePersonImageChange({ target: { files: [file] } });
      }
    }
  };

  // Reset form về trạng thái ban đầu
  const handleReset = () => {
    setPersonImage(null);
    setPersonPreview(null);
    setResultImage(null);
    setError(null);
    setSuccess(null);
    setShowGoToCart(false);
    setUploadProgress(0);
    if (personInputRef.current) personInputRef.current.value = '';
  };

  // Điều hướng quay lại
  const handleBack = () => navigate(-1);

  // Kích hoạt input file ẩn
  const triggerFileInput = () => personInputRef.current?.click();

  // ==========================================
  // CORE FUNCTION 1: SUBMIT TRY-ON (AI PROCESSING)
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation trước khi gửi
    if (!personImage) {
      setError('❌ Vui lòng upload ảnh của bạn');
      return;
    }
    if (!garmentImageUrl) {
      setError('❌ Không tìm thấy ảnh sản phẩm');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    setResultImage(null);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('personImage', personImage);
      formData.append('garmentImageUrl', garmentImageUrl);

      console.log('[TryOn] Sending request to AI Server...');

      // Giả lập thanh progress để tăng trải nghiệm UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => prev >= 90 ? 90 : prev + 10);
      }, 500);

      // GỌI API BACKEND (Đảm bảo URL này đúng với server python/node của bạn)
      const response = await fetch('http://localhost:5000/api/virtual-tryon/try-on', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      const data = await response.json();
      console.log('[TryOn] Response:', data);

      if (data.success) {
        // Xử lý URL ảnh trả về (đảm bảo đường dẫn tuyệt đối)
        const resultUrl = data.resultImage.startsWith('http') 
            ? data.resultImage 
            : `http://localhost:5000${data.resultImage}`;
            
        setResultImage(resultUrl);
        setSuccess('✅ Thử đồ thành công! Kéo xuống để xem kết quả.');
        
        // Tự động cuộn xuống phần kết quả
        setTimeout(() => {
          document.querySelector('.result-section')?.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }, 300);
      } else {
        setError(data.message || '❌ Có lỗi xảy ra khi xử lý ảnh');
      }
    } catch (err) {
      console.error('[TryOn] Error:', err);
      setError('❌ Lỗi kết nối server AI. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
      // Reset progress bar về 0 sau 1 giây
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  // ==========================================
  // CORE FUNCTION 2: ADD TO CART (ĐÃ FIX: DUAL WRITE)
  // ==========================================
  const handleAddToCart = async () => {
    if (!productData) return;

    // 1. Validate options
    if (availableSizes.length > 0 && !selectedSize) {
      setError('❌ Vui lòng chọn kích cỡ trước khi thêm vào giỏ');
      return;
    }
    if (availableColors.length > 0 && !selectedColor) {
      setError('❌ Vui lòng chọn màu sắc trước khi thêm vào giỏ');
      return;
    }

    const token = localStorage.getItem('token');
    setError(null);

    // ============================================================
    // QUAN TRỌNG: LUÔN LƯU VÀO LOCALSTORAGE ĐỂ UI CẬP NHẬT NGAY
    // ============================================================
    try {
        console.log('[Cart] Syncing to LocalStorage for immediate UI update...');
        
        // Tạo object sản phẩm chuẩn cho Giỏ hàng
        const cartItem = {
            productId: productData.id, 
            id: productData.id,        // ID cho tương thích ngược
            name: productData.name,
            price: getDisplayPrice(),  
            originalPrice: productData.price,
            image: garmentImageUrl,    // Dùng ảnh sản phẩm gốc để hiển thị trong giỏ
            size: selectedSize,
            color: selectedColor,
            quantity: quantity,
            tryOnResult: resultImage   // Lưu kèm ảnh kết quả thử đồ (nếu cần)
        };

        // Lấy giỏ hàng hiện tại
        const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        // Kiểm tra trùng lặp
        const existingIndex = currentCart.findIndex(item => 
            item.productId === cartItem.productId && 
            item.size === cartItem.size && 
            item.color === cartItem.color
        );

        if (existingIndex > -1) {
            currentCart[existingIndex].quantity += quantity;
        } else {
            currentCart.push(cartItem);
        }

        // Lưu
        localStorage.setItem('cart', JSON.stringify(currentCart));
        
    } catch (localErr) {
        console.error('[Cart] LocalStorage Error:', localErr);
    }

    // ============================================================
    // SAU ĐÓ: GỌI API ĐỂ ĐỒNG BỘ DB NẾU ĐÃ ĐĂNG NHẬP
    // ============================================================
    if (token) {
        try {
            console.log('[Cart] User Logged In - Syncing to Server DB...');
            await addToCart(productData.id, quantity, selectedSize, selectedColor);
            console.log('[Cart] Server Sync Success');
        } catch (apiErr) {
            console.error('[Cart] Server Sync Error:', apiErr);
            // Không chặn luồng nếu API lỗi, vì LocalStorage đã lưu được rồi
        }
    }

    // ============================================================
    // CUỐI CÙNG: CẬP NHẬT UI & THÔNG BÁO
    // ============================================================
    setSuccess(`✅ Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
    setShowGoToCart(true);

    // Bắn sự kiện mạnh để Header/Cart cập nhật số lượng
    window.dispatchEvent(new Event('storage')); 
    window.dispatchEvent(new CustomEvent('cart-updated'));
  };

  // ==========================================
  // CORE FUNCTION 3: BUY NOW (MUA NGAY)
  // ==========================================
  const handleBuyNow = () => {
    if (!productData) return;

    // Validate options
    if (availableSizes.length > 0 && !selectedSize) {
      setError('❌ Vui lòng chọn kích cỡ');
      return;
    }
    if (availableColors.length > 0 && !selectedColor) {
      setError('❌ Vui lòng chọn màu sắc');
      return;
    }

    // Chuẩn bị dữ liệu để chuyển sang trang Thanh toán
    const orderItem = {
      productId: productData.id,
      name: productData.name,
      price: getDisplayPrice(),
      image: garmentImageUrl, // Dùng ảnh gốc sản phẩm
      size: selectedSize,
      color: selectedColor,
      quantity: quantity,
      tryOnResult: resultImage 
    };

    console.log('[BuyNow] Navigating to checkout...', orderItem);

    // Chuyển hướng sang trang thanh toán
    navigate('/thanh-toan', { 
      state: { 
        items: [orderItem], 
        totalAmount: getDisplayPrice() * quantity,
        isQuickBuy: true, 
        fromTryOn: true
      } 
    });
  };

  // ==========================================
  // STYLES OBJECT
  // ==========================================
  const styles = {
    container: {
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '40px 20px',
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      background: '#FAFAFA',
      minHeight: '100vh'
    },
    header: {
      textAlign: 'center',
      marginBottom: '60px',
      position: 'relative'
    },
    backBtn: {
      position: 'absolute',
      left: '0',
      top: '0',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 24px',
      background: '#FFFFFF',
      border: '1px solid #E8E8E8',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '0.95rem',
      fontWeight: '500',
      color: '#2C2C2C',
      transition: 'all 0.2s ease',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: '300',
      color: '#000000',
      marginBottom: '12px',
      marginTop: '20px',
      letterSpacing: '2px',
      textTransform: 'uppercase'
    },
    subtitle: {
      fontSize: '1rem',
      color: '#666666',
      fontWeight: '400',
      letterSpacing: '0.5px'
    },
    badge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '12px',
      marginTop: '24px',
      padding: '14px 28px',
      background: '#FFFFFF',
      border: '1px solid #D4AF37',
      borderRadius: '4px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '24px',
      marginBottom: '32px'
    },
    card: {
      background: '#FFFFFF',
      borderRadius: '4px',
      padding: '32px',
      border: '1px solid #E8E8E8',
      boxShadow: '0 4px 6px rgba(0,0,0,0.02)'
    },
    uploadZone: {
      border: '2px dashed #D4AF37',
      borderRadius: '4px',
      padding: '48px',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      minHeight: '320px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      background: '#FCFCFC'
    },
    imagePreview: {
      width: '100%',
      maxHeight: '400px',
      objectFit: 'contain',
      borderRadius: '4px'
    },
    btnPrimary: {
      padding: '16px 48px',
      background: '#000000',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '4px',
      fontSize: '0.95rem',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      letterSpacing: '1px',
      textTransform: 'uppercase',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
    },
    btnSecondary: {
      padding: '16px 48px',
      background: '#FFFFFF',
      color: '#000000',
      border: '1px solid #000000',
      borderRadius: '4px',
      fontSize: '0.95rem',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      letterSpacing: '1px',
      textTransform: 'uppercase'
    },
    btnSuccess: { 
      padding: '14px 20px',
      background: '#166534',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '4px',
      fontSize: '0.9rem',
      fontWeight: '500',
      cursor: 'pointer',
      width: '100%',
      textTransform: 'uppercase',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      boxShadow: '0 2px 4px rgba(22, 101, 52, 0.2)'
    },
    actions: {
      display: 'flex',
      gap: '16px',
      justifyContent: 'center',
      marginTop: '24px'
    },
    alert: {
      padding: '14px 20px',
      borderRadius: '4px',
      marginTop: '16px',
      fontWeight: '400',
      textAlign: 'center',
      fontSize: '0.95rem'
    },
    alertError: {
      background: '#FFF5F5',
      color: '#C53030',
      border: '1px solid #FC8181'
    },
    alertSuccess: {
      background: '#F0FDF4',
      color: '#166534',
      border: '1px solid #86EFAC'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: '1.2fr 420px',
      gap: '32px',
      marginTop: '40px'
    },
    shoppingPanel: {
      background: '#FFFFFF',
      borderRadius: '4px',
      padding: '32px',
      border: '1px solid #E8E8E8',
      height: 'fit-content',
      position: 'sticky',
      top: '20px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
    },
    productCard: {
      background: '#000000',
      padding: '24px',
      borderRadius: '4px',
      color: '#FFFFFF',
      marginBottom: '32px'
    },
    optionBtn: {
      padding: '12px 20px',
      background: '#FFFFFF',
      border: '1px solid #E8E8E8',
      borderRadius: '4px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      fontSize: '0.9rem',
      letterSpacing: '0.3px',
      color: '#2C2C2C',
      minWidth: '40px'
    },
    optionBtnActive: {
      background: '#000000',
      color: '#FFFFFF',
      border: '1px solid #000000'
    },
    qtyBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    qtyBtn: {
      width: '44px',
      height: '44px',
      background: '#FFFFFF',
      border: '1px solid #E8E8E8',
      borderRadius: '4px',
      fontSize: '1.2rem',
      fontWeight: '400',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#2C2C2C'
    },
    loadingOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.95)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }
  };

  // ==========================================
  // RENDER: ERROR BOUNDARY (KHI KHÔNG CÓ DATA)
  // ==========================================
  if (!productData) {
    return (
        <div style={styles.container}>
            <div style={{ textAlign: 'center', paddingTop: '100px' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '20px', color: '#333' }}>⚠️ Không tìm thấy thông tin sản phẩm</h2>
                <p style={{ marginBottom: '30px', color: '#666' }}>
                  Có thể bạn đã tải lại trang hoặc truy cập trực tiếp link này.
                  <br/>Vui lòng chọn sản phẩm từ danh sách để thử đồ.
                </p>
                <button onClick={() => navigate('/san-pham')} style={styles.btnPrimary}>
                    VỀ TRANG SẢN PHẨM
                </button>
            </div>
        </div>
    );
  }

  // ==========================================
  // RENDER: MAIN COMPONENT
  // ==========================================
  return (
    <div style={styles.container}>
      {/* Header Section */}
      <div style={styles.header}>
        <button onClick={handleBack} style={styles.backBtn}>
          <span>←</span>
          <span>Trở lại</span>
        </button>
        
        <h1 style={styles.title}>VIRTUAL TRY-ON</h1>
        <p style={styles.subtitle}>Trải Nghiệm Thời Trang Với Công Nghệ AI Tiên Tiến</p>

        {productData && (
          <div style={styles.badge}>
            <span style={{ fontSize: '1.8rem' }}>✨</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.75rem', color: '#999999', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '4px' }}>Now Trying</div>
              <div style={{ fontSize: '1.05rem', fontWeight: '500', color: '#000000' }}>{productData.name}</div>
            </div>
          </div>
        )}
      </div>

      {/* Main Form: Upload & Preview */}
      <form onSubmit={handleSubmit}>
        <div style={styles.grid}>
          {/* Cột 1: Ảnh người dùng */}
          <div style={styles.card}>
            <h3 style={{ marginBottom: '20px', fontSize: '1.1rem', fontWeight: '400', letterSpacing: '1px', textTransform: 'uppercase' }}>YOUR PHOTO</h3>
            <div 
              style={styles.uploadZone}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={triggerFileInput}
            >
              {!personPreview ? (
                <div>
                  <div style={{ fontSize: '3rem', marginBottom: '16px', opacity: 0.3 }}>📸</div>
                  <p style={{ fontSize: '1rem', fontWeight: '400', color: '#2C2C2C', marginBottom: '8px' }}>Click or drag to upload</p>
                  <p style={{ color: '#999999', fontSize: '0.875rem' }}>JPG, PNG or WEBP (max 10MB)</p>
                </div>
              ) : (
                <img src={personPreview} alt="Preview" style={styles.imagePreview} />
              )}
              {/* Input file ẩn */}
              <input
                ref={personInputRef}
                type="file"
                accept="image/*"
                onChange={handlePersonImageChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Cột 2: Ảnh sản phẩm */}
          <div style={styles.card}>
            <h3 style={{ marginBottom: '20px', fontSize: '1.1rem', fontWeight: '400', letterSpacing: '1px', textTransform: 'uppercase' }}>SELECTED ITEM</h3>
            <div style={{ ...styles.uploadZone, cursor: 'default', borderColor: '#E8E8E8' }}>
              {garmentPreview ? (
                <img src={garmentPreview} alt="Product" style={styles.imagePreview} />
              ) : (
                <div>
                  <div style={{ fontSize: '3rem', marginBottom: '16px', opacity: 0.2 }}>👔</div>
                  <p style={{ color: '#999999' }}>No product selected</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Nút hành động chính: Submit & Reset */}
        <div style={styles.actions}>
          <button
            type="submit"
            style={{
              ...styles.btnPrimary,
              opacity: (loading || !personImage || !garmentImageUrl) ? 0.4 : 1,
              cursor: (loading || !personImage || !garmentImageUrl) ? 'not-allowed' : 'pointer'
            }}
            disabled={loading || !personImage || !garmentImageUrl}
          >
            {loading ? `PROCESSING... ${uploadProgress}%` : 'THỬ ĐỒ NGAY'}
          </button>
          
          <button
            type="button"
            onClick={handleReset}
            style={styles.btnSecondary}
            disabled={loading}
          >
            LÀM MỚI
          </button>
        </div>

        {/* Khu vực thông báo lỗi/thành công */}
        {error && <div style={{ ...styles.alert, ...styles.alertError }}>{error}</div>}
        {success && <div style={{ ...styles.alert, ...styles.alertSuccess }}>{success}</div>}
      </form>

      {/* Result & Shopping Section (Chỉ hiện khi có kết quả) */}
      {resultImage && (
        <div className="result-section" style={{ marginTop: '80px', paddingBottom: '60px' }}>
          <div style={{ width: '100%', height: '1px', background: '#E8E8E8', marginBottom: '60px' }}></div>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: '300', marginBottom: '40px', letterSpacing: '2px', textTransform: 'uppercase' }}>
            YOUR RESULT
          </h2>

          <div style={styles.resultGrid}>
            {/* Cột trái: Ảnh kết quả */}
            <div>
              <div style={{ padding: '20px', background: '#FFFFFF', borderRadius: '4px', border: '1px solid #E8E8E8' }}>
                <img 
                  src={resultImage} 
                  alt="Result" 
                  style={{ 
                    width: '100%', 
                    maxHeight: '700px',
                    objectFit: 'contain',
                    borderRadius: '4px'
                  }} 
                />
              </div>
              <div style={{ ...styles.actions, marginTop: '24px' }}>
                <a href={resultImage} download="tryon-result.png" style={{ ...styles.btnPrimary, textDecoration: 'none', display: 'inline-block' }}>
                  Tải ảnh xuống
                </a>
              </div>
            </div>

            {/* Cột phải: Panel mua sắm */}
            <div style={styles.shoppingPanel}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '24px', fontWeight: '400', letterSpacing: '1px', textTransform: 'uppercase' }}>
                🛍️ SHOPPING OPTIONS
              </h3>

              {/* Thông tin giá */}
              <div style={styles.productCard}>
                <div style={{ fontWeight: '500', marginBottom: '12px', fontSize: '1.05rem', letterSpacing: '0.5px' }}>
                  {productData.name}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '300', letterSpacing: '1px' }}>
                  {formatPrice(getDisplayPrice())}
                </div>
                {productData.discount_price && parsePrice(productData.price) > parsePrice(productData.discount_price) && (
                  <div style={{ fontSize: '1rem', textDecoration: 'line-through', opacity: 0.5, marginTop: '6px' }}>
                    {formatPrice(productData.price)}
                  </div>
                )}
              </div>

              {/* Chọn Size */}
              {availableSizes.length > 0 && (
                <div style={{ marginBottom: '28px' }}>
                  <label style={{ display: 'block', fontWeight: '500', marginBottom: '12px', fontSize: '0.85rem', letterSpacing: '1px', textTransform: 'uppercase', color: '#666666' }}>
                    🏷️ Chọn Size
                  </label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {availableSizes.map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handleSizeChange(size)}
                        style={selectedSize === size ? { ...styles.optionBtn, ...styles.optionBtnActive } : styles.optionBtn}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chọn Màu */}
              {availableColors.length > 0 && (
                <div style={{ marginBottom: '28px' }}>
                  <label style={{ display: 'block', fontWeight: '500', marginBottom: '12px', fontSize: '0.85rem', letterSpacing: '1px', textTransform: 'uppercase', color: '#666666' }}>
                    🎨 Chọn Màu
                  </label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {availableColors.map(color => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => handleColorChange(color)}
                        style={selectedColor === color ? { ...styles.optionBtn, ...styles.optionBtnActive } : styles.optionBtn}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chọn Số lượng */}
              <div style={{ marginBottom: '28px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '12px', fontSize: '0.85rem', letterSpacing: '1px', textTransform: 'uppercase', color: '#666666' }}>
                  🔢 Số Lượng
                </label>
                <div style={styles.qtyBox}>
                  <button type="button" onClick={() => handleQuantityChange(quantity - 1)} style={styles.qtyBtn}>−</button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                    style={{ width: '70px', height: '44px', textAlign: 'center', border: '1px solid #E8E8E8', borderRadius: '4px', fontWeight: '500', fontSize: '1rem' }}
                    min="1"
                  />
                  <button type="button" onClick={() => handleQuantityChange(quantity + 1)} style={styles.qtyBtn}>+</button>
                </div>
              </div>

              {/* Nút Mua/Thêm giỏ */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
                
                {showGoToCart ? (
                  <button 
                    type="button" 
                    onClick={() => navigate('/gio-hang')} 
                    style={styles.btnSuccess}
                  >
                    <span>✔</span> Đã thêm vào giỏ - Xem ngay
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={handleAddToCart} 
                    style={{ ...styles.btnSecondary, padding: '14px 20px', fontSize: '0.9rem', width: '100%' }}
                  >
                    🛒 Thêm Vào Giỏ Hàng
                  </button>
                )}
                
                <button 
                  type="button" 
                  onClick={handleBuyNow} 
                  style={{ ...styles.btnPrimary, padding: '14px 20px', fontSize: '0.9rem', width: '100%' }}
                >
                  ⚡ Mua Ngay
                </button>
              </div>

              {/* Tóm tắt đơn hàng */}
              <div style={{ background: '#F5F5F5', padding: '20px', borderRadius: '4px' }}>
                <div style={{ fontWeight: '500', marginBottom: '16px', fontSize: '0.85rem', letterSpacing: '1px', textTransform: 'uppercase' }}>ORDER SUMMARY</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem' }}>
                  <span style={{ color: '#666666' }}>Sản phẩm:</span>
                  <strong>{productData.name}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem' }}>
                  <span style={{ color: '#666666' }}>Size:</span>
                  <strong>{selectedSize || 'Chưa chọn'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem' }}>
                  <span style={{ color: '#666666' }}>Màu:</span>
                  <strong>{selectedColor || 'Chưa chọn'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '0.9rem' }}>
                  <span style={{ color: '#666666' }}>Số lượng:</span>
                  <strong>{quantity}</strong>
                </div>
                <div style={{ height: '1px', background: '#D4AF37', margin: '16px 0' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: '500' }}>
                  <span>TẠM TÍNH:</span>
                  <span style={{ color: '#D4AF37', letterSpacing: '0.5px' }}>
                    {formatPrice(getTotalPrice())}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div style={styles.loadingOverlay}>
          <div style={{ fontSize: '3rem', marginBottom: '24px', opacity: 0.8 }}>⏳</div>
          <h3 style={{ color: '#FFFFFF', marginBottom: '12px', fontWeight: '300', fontSize: '1.5rem', letterSpacing: '2px' }}>PROCESSING</h3>
          <p style={{ color: '#CCCCCC', fontSize: '0.95rem' }}>AI đang xử lý hình ảnh (30-60 giây)...</p>
          {uploadProgress > 0 && (
            <p style={{ color: '#D4AF37', fontSize: '2rem', marginTop: '24px', fontWeight: '300' }}>{uploadProgress}%</p>
          )}
        </div>
      )}
    </div>
  );
};

export default VirtualTryOn;
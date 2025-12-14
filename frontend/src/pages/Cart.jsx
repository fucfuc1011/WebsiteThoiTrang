import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { Minus, Plus, X, ArrowLeft, ShoppingBag, Sparkles, Palette, Eye, Download, Edit3 } from 'lucide-react';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  // Đếm số sản phẩm custom
  const customItemsCount = cart.filter(item => item.design_data).length;

  const handleUpdateQuantity = (productId, quantity, size, color, design_data) => {
    if (quantity < 1) {
      toast.error('Số lượng phải lớn hơn 0');
      return;
    }
    updateQuantity(productId, quantity, size, color, design_data);
  };

  const handleRemove = (productId, size, color, design_data) => {
    console.log('[Cart] handleRemove called:', { productId, size, color, hasDesign: !!design_data });
    if (window.confirm('Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?')) {
      removeFromCart(productId, size, color, design_data);
    }
  };

  const handleClearCart = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) {
      clearCart();
    }
  };

  const handleExportDesign = (item) => {
    if (!item.design_data || !item.design_data.layers || item.design_data.layers.length === 0) {
      toast.error('Không có thiết kế để xuất');
      return;
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 400, 400);
    
    let loadedImages = 0;
    const imageLayers = item.design_data.layers.filter(l => l.type === 'image');
    const totalImages = 1 + imageLayers.length; // 1 = background + image layers
    
    const checkAllLoaded = () => {
      loadedImages++;
      if (loadedImages === totalImages) {
        try {
          canvas.toBlob((blob) => {
            if (!blob) {
              toast.error('Lỗi tạo file');
              return;
            }
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `custom-design-${item.name}-${Date.now()}.png`;
            link.href = url;
            link.click();
            URL.revokeObjectURL(url);
            toast.success('Đã xuất thiết kế thành công!');
          }, 'image/png');
        } catch (err) {
          console.error('[Export] Error:', err);
          toast.error('Lỗi xuất thiết kế: ' + err.message);
        }
      }
    };
    
    const img = new window.Image(); // FIX: Sử dụng window.Image
    img.crossOrigin = "anonymous"; // FIX CORS
    
    img.onload = () => {
      try {
        ctx.drawImage(img, 0, 0, 400, 400);
        
        // Vẽ text layers
        item.design_data.layers.forEach(layer => {
          if (layer.type !== 'text') return;
          
          ctx.save();
          ctx.globalAlpha = layer.opacity || 1;
          
          if (layer.rotation) {
            ctx.translate(layer.x, layer.y);
            ctx.rotate(layer.rotation * Math.PI / 180);
          }
          
          ctx.font = `${layer.bold ? 'bold' : ''} ${layer.italic ? 'italic' : ''} ${layer.fontSize}px ${layer.font}`;
          ctx.fillStyle = layer.color;
          ctx.textAlign = layer.align || 'center';
          ctx.textBaseline = 'middle';
          
          if (layer.rotation) {
            ctx.fillText(layer.content, 0, 0);
          } else {
            ctx.fillText(layer.content, layer.x, layer.y);
          }
          
          ctx.restore();
        });
        
        checkAllLoaded();
      } catch (err) {
        console.error('[Export] Error drawing background:', err);
        toast.error('Lỗi vẽ hình nền');
      }
    };
    
    img.onerror = (err) => {
      console.error('[Export] Error loading background:', err);
      toast.error('Lỗi tải hình nền');
      checkAllLoaded();
    };
    
    img.src = item.image;
    
    // Load image layers
    imageLayers.forEach((layer, index) => {
      const layerImg = new window.Image(); // FIX: Sử dụng window.Image
      layerImg.crossOrigin = "anonymous"; // FIX CORS
      
      layerImg.onload = () => {
        try {
          ctx.save();
          ctx.globalAlpha = layer.opacity || 1;
          
          if (layer.rotation) {
            ctx.translate(layer.x, layer.y);
            ctx.rotate(layer.rotation * Math.PI / 180);
            ctx.drawImage(layerImg, -layer.width/2, -layer.height/2, layer.width, layer.height);
          } else {
            ctx.drawImage(layerImg, layer.x - layer.width/2, layer.y - layer.height/2, layer.width, layer.height);
          }
          
          ctx.restore();
          checkAllLoaded();
        } catch (err) {
          console.error('[Export] Error drawing image layer:', err);
          checkAllLoaded();
        }
      };
      
      layerImg.onerror = (err) => {
        console.error('[Export] Error loading image layer:', err);
        toast.error(`Lỗi tải ảnh layer ${index + 1}`);
        checkAllLoaded();
      };
      
      layerImg.src = layer.imageUrl;
    });
    
    toast.info('Đang xuất thiết kế...');
  };

  const renderDesignPreview = (item) => {
    if (!item.design_data || !item.design_data.layers) return null;
    
    return (
      <div className="absolute inset-0 pointer-events-none">
        {item.design_data.layers.map((layer, index) => (
          <div
            key={index}
            className="absolute"
            style={{
              left: `${(layer.x / 400) * 100}%`,
              top: `${(layer.y / 400) * 100}%`,
              transform: `translate(-50%, -50%) rotate(${layer.rotation || 0}deg)`,
              opacity: layer.opacity || 1
            }}
          >
            {layer.type === 'text' ? (
              <div
                style={{
                  color: layer.color,
                  fontSize: `${layer.fontSize * 0.3}px`,
                  fontFamily: layer.font,
                  fontWeight: layer.bold ? 'bold' : 'normal',
                  fontStyle: layer.italic ? 'italic' : 'normal',
                  textDecoration: layer.underline ? 'underline' : 'none',
                  whiteSpace: 'nowrap'
                }}
              >
                {layer.content}
              </div>
            ) : (
              layer.imageUrl && (
                <img
                  src={layer.imageUrl}
                  alt="Design"
                  style={{
                    width: `${layer.width * 0.3}px`,
                    height: `${layer.height * 0.3}px`
                  }}
                />
              )
            )}
          </div>
        ))}
      </div>
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-white py-12">
        <div className="container mx-auto px-4">
          <Helmet>
            <title>Giỏ Hàng - Thời Trang XYZ</title>
          </Helmet>
          <div className="max-w-md mx-auto bg-white rounded-none border border-gray-200 p-10 text-center">
            <ShoppingBag className="mx-auto mb-6 text-[#D4AF37]" size={64} strokeWidth={1} />
            <h1 className="text-2xl font-bold text-black mb-4 uppercase tracking-widest">Giỏ Hàng</h1>
            <p className="text-gray-500 mb-8 font-light text-sm">
              Vui lòng đăng nhập để xem giỏ hàng của bạn
            </p>
            <Link
              to="/dang-nhap"
              className="inline-block bg-black text-white px-8 py-3 hover:bg-[#333] transition-all font-bold uppercase tracking-widest text-xs"
            >
              Đăng Nhập
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-white py-12">
        <div className="container mx-auto px-4">
          <Helmet>
            <title>Giỏ Hàng - Thời Trang XYZ</title>
          </Helmet>
          <div className="max-w-md mx-auto bg-white rounded-none border border-gray-200 p-10 text-center">
            <ShoppingBag className="mx-auto mb-6 text-gray-300" size={64} strokeWidth={1} />
            <h1 className="text-2xl font-bold text-black mb-4 uppercase tracking-widest">Giỏ Hàng Trống</h1>
            <p className="text-gray-500 mb-8 font-light text-sm">
              Bạn chưa có sản phẩm nào trong giỏ hàng
            </p>
            <Link
              to="/san-pham"
              className="inline-block bg-black text-white px-8 py-3 hover:bg-[#333] transition-all font-bold uppercase tracking-widest text-xs"
            >
              Khám Phá Sản Phẩm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="container mx-auto px-4">
        <Helmet>
          <title>{`Giỏ Hàng (${cart.length}) - Thời Trang XYZ`}</title>
        </Helmet>

        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-200">
          <div>
            <h1 className="text-3xl font-bold text-black mb-2 uppercase tracking-widest">
              Giỏ Hàng
            </h1>
            <p className="text-sm text-gray-500">
              {cart.length} sản phẩm ({cart.reduce((sum, item) => sum + item.quantity, 0)} món)
              {customItemsCount > 0 && (
                <span className="ml-2 text-[#D4AF37]">
                  • {customItemsCount} sản phẩm tùy chỉnh
                </span>
              )}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link
              to="/san-pham"
              className="flex items-center space-x-2 text-sm text-gray-600 hover:text-black transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Tiếp tục mua sắm</span>
            </Link>
            
            {cart.length > 0 && (
              <button
                onClick={handleClearCart}
                className="text-sm text-red-500 hover:text-red-700 transition-colors font-medium"
              >
                Xóa tất cả
              </button>
            )}
          </div>
        </div>

        {/* Cart Content */}
        {cart.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="space-y-4">
                <div className="space-y-4">
                  {cart.map((item, index) => (
                    <div
                      key={`${item.productId}-${item.size}-${item.color}-${item.design_data ? 'custom' : 'normal'}`}
                      className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden border border-gray-100"
                    >
                      <div className="p-4">
                        <div className="flex space-x-4">
                          {/* Product Image */}
                          <div className="relative w-32 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                            {renderDesignPreview(item)}
                            
                            {/* Custom Badge */}
                            {item.design_data && (
                              <div className="absolute top-2 left-2 bg-gradient-to-r from-[#D4AF37] to-[#C19F2C] text-white px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider shadow-md flex items-center space-x-1">
                                <Sparkles size={10} />
                                <span>Custom</span>
                              </div>
                            )}
                          </div>

                          {/* Product Info */}
                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h3 className="font-bold text-base text-black uppercase tracking-wide">
                                    {item.name}
                                  </h3>
                                  <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
                                    <span className="flex items-center space-x-1">
                                      <span className="font-medium text-gray-700">Size:</span>
                                      <span className="bg-gray-100 px-2 py-0.5 rounded font-bold text-black">
                                        {item.size}
                                      </span>
                                    </span>
                                    <span className="flex items-center space-x-1">
                                      <span className="font-medium text-gray-700">Màu:</span>
                                      <span className="bg-gray-100 px-2 py-0.5 rounded font-bold text-black">
                                        {item.color}
                                      </span>
                                    </span>
                                  </div>
                                </div>
                                
                                {/* Remove Button */}
                                <button
                                  onClick={() => handleRemove(item.productId, item.size, item.color, item.design_data)}
                                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                  title="Xóa sản phẩm"
                                >
                                  <X size={20} />
                                </button>
                              </div>
                            </div>

                            {/* Custom Design Actions */}
                            {item.design_data && (
                              <div className="flex items-center space-x-2 mb-3">
                                <button
                                  onClick={() => handleExportDesign(item)}
                                  className="flex items-center space-x-1 text-xs text-[#D4AF37] hover:text-[#C19F2C] transition-colors font-medium"
                                  title="Tải xuất thiết kế"
                                >
                                  <Download size={14} />
                                  <span>Tải xuống</span>
                                </button>
                                <Link
                                  to={`/san-pham/${item.productId}`}
                                  className="flex items-center space-x-1 text-xs text-gray-500 hover:text-black transition-colors font-medium"
                                  title="Chỉnh sửa thiết kế"
                                >
                                  <Edit3 size={14} />
                                  <span>Chỉnh sửa</span>
                                </Link>
                              </div>
                            )}

                            <div className="flex items-end justify-between">
                              {/* Quantity Controls */}
                              <div className="flex items-center border border-gray-300 rounded-lg">
                                <button
                                  onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1, item.size, item.color, item.design_data)}
                                  className="p-2 hover:bg-gray-100 transition-colors"
                                  disabled={item.quantity <= 1}
                                >
                                  <Minus size={14} className={item.quantity <= 1 ? 'text-gray-300' : 'text-black'} />
                                </button>
                                <span className="px-4 py-1 min-w-[2.5rem] text-center font-bold text-sm">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1, item.size, item.color, item.design_data)}
                                  className="p-2 hover:bg-gray-100 transition-colors"
                                >
                                  <Plus size={14} className="text-black" />
                                </button>
                              </div>

                              {/* Price */}
                              <div className="text-right">
                                <p className="text-xl font-bold text-[#D4AF37]">
                                  {(item.price * item.quantity).toLocaleString()} VNĐ
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {item.price.toLocaleString()} VNĐ/sp
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cart Summary & Actions */}
            <div className="lg:col-span-1 space-y-6">
              {/* Order Summary */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-bold text-black mb-6 uppercase tracking-widest border-b border-gray-200 pb-3">
                  Tóm tắt đơn hàng
                </h2>
                
                <div className="space-y-4 mb-8 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Số lượng sản phẩm</span>
                    <span className="font-medium text-black">{cart.length} sản phẩm</span>
                  </div>
                  
                  {customItemsCount > 0 && (
                    <div className="flex justify-between text-[#D4AF37]">
                      <span className="flex items-center space-x-1">
                        <Sparkles size={14} />
                        <span>Sản phẩm tùy chỉnh</span>
                      </span>
                      <span className="font-medium">{customItemsCount} sản phẩm</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-gray-600">
                    <span>Tổng số lượng</span>
                    <span className="font-medium text-black">{cart.reduce((sum, item) => sum + item.quantity, 0)} món</span>
                  </div>
                  
                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <div className="flex justify-between items-end">
                      <span className="text-base font-bold text-black uppercase tracking-wide">Tạm tính</span>
                      <span className="text-2xl font-bold text-[#D4AF37]">{subtotal.toLocaleString()} VNĐ</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2 text-right italic">
                      (Chưa bao gồm phí vận chuyển)
                    </p>
                  </div>
                </div>

                {/* Checkout Button */}
                <Link
                  to="/thanh-toan"
                  className="block w-full bg-gradient-to-r from-[#D4AF37] to-[#C19F2C] text-white text-center py-4 rounded-lg hover:shadow-lg transition-all font-bold uppercase tracking-widest text-xs shadow-md transform hover:scale-105 duration-200"
                >
                  {customItemsCount > 0 ? (
                    <span className="flex items-center justify-center space-x-2">
                      <Sparkles size={16} />
                      <span>Thanh toán đơn hàng tùy chỉnh</span>
                    </span>
                  ) : (
                    'Tiến hành thanh toán'
                  )}
                </Link>
                
                <Link 
                  to="/san-pham"
                  className="block w-full border-2 border-black text-black text-center py-4 rounded-lg hover:bg-black hover:text-white transition-all font-bold uppercase tracking-widest text-xs mt-4"
                >
                  Tiếp tục mua sắm
                </Link>
              </div>

              {/* Shopping Benefits */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="font-bold text-sm uppercase tracking-wide mb-4 text-gray-700">
                  Ưu đãi mua sắm
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-4 group">
                    <div className="w-8 h-8 border-2 border-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:border-[#D4AF37] transition-colors">
                      <svg className="w-4 h-4 text-gray-400 group-hover:text-[#D4AF37]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-black uppercase tracking-wide mb-1">Miễn phí vận chuyển</p>
                      <p className="text-[10px] text-gray-500">Cho đơn hàng từ 500,000 VNĐ</p>
                    </div>
                  </div>
                  
                  {customItemsCount > 0 && (
                    <div className="flex items-start space-x-4 group">
                      <div className="w-8 h-8 border-2 border-[#D4AF37] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-yellow-50">
                        <Palette className="w-4 h-4 text-[#D4AF37]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-black uppercase tracking-wide mb-1">Sản phẩm độc quyền</p>
                        <p className="text-[10px] text-gray-500">Thiết kế riêng chỉ dành cho bạn</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-start space-x-4 group">
                    <div className="w-8 h-8 border-2 border-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:border-[#D4AF37] transition-colors">
                      <svg className="w-4 h-4 text-gray-400 group-hover:text-[#D4AF37]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-black uppercase tracking-wide mb-1">Đổi trả trong 30 ngày</p>
                      <p className="text-[10px] text-gray-500">Thủ tục đơn giản, nhanh chóng</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-4 group">
                    <div className="w-8 h-8 border-2 border-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:border-[#D4AF37] transition-colors">
                      <svg className="w-4 h-4 text-gray-400 group-hover:text-[#D4AF37]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-black uppercase tracking-wide mb-1">Thanh toán an toàn</p>
                      <p className="text-[10px] text-gray-500">Bảo mật thông tin tuyệt đối</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
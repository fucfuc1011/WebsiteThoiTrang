import React from 'react';
import { useNavigate } from 'react-router-dom';
import './TryOnButton.css';

const TryOnButton = ({ 
  product, 
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  icon = '👕',
  label = 'Thử đồ Online',
  disabled = false,
  className = '' 
}) => {
  const navigate = useNavigate();

  const handleTryOn = () => {
    // Validation
    if (!product) {
      alert('❌ Không tìm thấy thông tin sản phẩm');
      return;
    }

    if (!product.image && !product.imageUrl && (!product.images || product.images.length === 0)) {
      alert('❌ Sản phẩm không có ảnh để thử đồ');
      return;
    }

    // Get image URL - handle multiple formats
    const imageUrl = product.image || 
                     product.imageUrl || 
                     (product.images && product.images[0]);
    
    // Ensure full URL
    const fullImageUrl = imageUrl?.startsWith('http') 
      ? imageUrl 
      : `http://localhost:5000${imageUrl}`;

    console.log('=== TRYONBUTTON DEBUG ===');
    console.log('[TryOnButton] Full product object:', product);
    console.log('[TryOnButton] Sizes (raw):', product.sizes);
    console.log('[TryOnButton] Colors (raw):', product.colors);
    console.log('[TryOnButton] Price:', product.price);
    console.log('[TryOnButton] Discount Price:', product.discount_price);
    console.log('[TryOnButton] Image URL:', fullImageUrl);

    // CRITICAL FIX: Pass ALL product data to VirtualTryOn
    const productData = {
      // Basic info
      id: product.id || product._id,
      name: product.name,
      category: product.category || product.categoryName,
      description: product.description,
      
      // Images - Multiple formats support
      image: fullImageUrl,
      imageUrl: fullImageUrl,
      images: product.images || [fullImageUrl],
      
      // CRITICAL: Sizes & Colors - Must be arrays!
      sizes: Array.isArray(product.sizes) 
        ? product.sizes 
        : (typeof product.sizes === 'string' 
          ? product.sizes.split(',').filter(Boolean) 
          : []),
      
      colors: Array.isArray(product.colors) 
        ? product.colors 
        : (typeof product.colors === 'string' 
          ? product.colors.split(',').filter(Boolean) 
          : []),
      
      // CRITICAL: Pricing
      price: product.price || 0,
      discount_price: product.discount_price || null,
      
      // Additional data
      stock: product.stock || 0,
      variants: product.variants || [],
      model3d: product.model3d || product.model3d_url || null
    };

    console.log('[TryOnButton] ✅ Complete product data prepared:');
    console.log('  - ID:', productData.id);
    console.log('  - Name:', productData.name);
    console.log('  - Sizes array:', productData.sizes);
    console.log('  - Colors array:', productData.colors);
    console.log('  - Price:', productData.price);
    console.log('  - Discount:', productData.discount_price);
    console.log('  - Image:', productData.image);
    console.log('=== END DEBUG ===');

    // Navigate with complete data
    navigate('/virtual-tryon', {
      state: {
        product: productData
      }
    });
  };

  const buttonClasses = [
    'try-on-button',
    `try-on-button-${variant}`,
    `try-on-button-${size}`,
    fullWidth ? 'try-on-button-full' : '',
    disabled ? 'disabled' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <button 
      className={buttonClasses}
      onClick={handleTryOn}
      disabled={disabled}
      type="button"
      aria-label={label}
      style={{
        // Inline style overrides if needed for specific luxury adjustments not in CSS
        // but mainly relying on the updated CSS classes for consistency
      }}
    >
      <span className="try-on-button-icon">{icon}</span>
      <span className="try-on-button-text">{label}</span>
      <span className="try-on-button-arrow">→</span>
    </button>
  );
};

export default TryOnButton;
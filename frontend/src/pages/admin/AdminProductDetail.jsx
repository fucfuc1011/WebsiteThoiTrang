import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProductById, updateInventory, deleteProduct, getReviews, getAverageRating } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { 
  Edit, 
  Trash2, 
  Package, 
  DollarSign, 
  Star, 
  BarChart3,
  ChevronLeft, 
  ChevronRight,
  Eye,
  EyeOff,
  Save,
  X,
  ArrowLeft
} from 'lucide-react';

const AdminProductDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState({ averageRating: 0, totalReviews: 0 });
  
  // States cho chỉnh sửa nhanh
  const [isEditingStock, setIsEditingStock] = useState(false);
  const [tempStock, setTempStock] = useState(0);
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [tempPrice, setTempPrice] = useState(0);
  const [tempDiscountPrice, setTempDiscountPrice] = useState(0);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchProduct();
    }
  }, [id, user]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await getProductById(id);
      setProduct(response.data);
      setTempStock(response.data.stock || 0);
      setTempPrice(response.data.price || 0);
      setTempDiscountPrice(response.data.discount_price || 0);
      
      // Fetch reviews và rating
      await fetchReviews();
      await fetchAverageRating();
    } catch (error) {
      console.error('Lỗi khi lấy sản phẩm:', error);
      toast.error('Lỗi khi tải sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await getReviews(id);
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error('Lỗi khi lấy đánh giá:', error);
    }
  };

  const fetchAverageRating = async () => {
    try {
      const response = await getAverageRating(id);
      setAverageRating(response.data);
    } catch (error) {
      console.error('Lỗi khi lấy trung bình đánh giá:', error);
    }
  };

  const handleUpdateStock = async () => {
    try {
      await updateInventory(product.id, { stock: tempStock });
      setProduct(prev => ({ ...prev, stock: tempStock }));
      setIsEditingStock(false);
      toast.success('Cập nhật tồn kho thành công');
    } catch (error) {
      console.error('Lỗi khi cập nhật tồn kho:', error);
      toast.error('Lỗi khi cập nhật tồn kho');
    }
  };

  const handleDeleteProduct = async () => {
    if (window.confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}"?`)) {
      try {
        await deleteProduct(product.id);
        toast.success('Xóa sản phẩm thành công');
        navigate('/admin');
      } catch (error) {
        console.error('Lỗi khi xóa sản phẩm:', error);
        toast.error('Lỗi khi xóa sản phẩm');
      }
    }
  };

  const handlePrevImage = () => {
    setCurrentImageIndex(prev => 
      prev === 0 ? (product.images?.length || 1) - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex(prev => 
      prev === (product.images?.length || 1) - 1 ? 0 : prev + 1
    );
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { text: 'Hết hàng', color: 'text-red-600 bg-red-50 border border-red-100' };
    if (stock < 10) return { text: 'Sắp hết', color: 'text-yellow-700 bg-yellow-50 border border-yellow-100' };
    return { text: 'Còn hàng', color: 'text-green-700 bg-green-50 border border-green-100' };
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="text-center text-red-600 py-12 bg-white rounded-xl shadow-lg p-6">
        Bạn không có quyền truy cập.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto py-12 px-4">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gray-200 h-96 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12 text-gray-600">
        Sản phẩm không tồn tại
      </div>
    );
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : [product.image || 'https://via.placeholder.com/400x600'];

  const stockStatus = getStockStatus(product.stock);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="container mx-auto py-8 px-4 sm:px-6 lg:px-8"
    >
      <Helmet>
        <title>Admin - {product.name} - Thời Trang XYZ</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      {/* Header với actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
            <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide">Chi Tiết Sản Phẩm</h1>
            <p className="text-gray-500 text-sm mt-1">Quản lý thông tin và tồn kho</p>
        </div>
        <div className="flex gap-3">
            <Link
                to="/admin"
                className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:border-black hover:text-black transition-colors shadow-sm font-medium text-sm"
            >
                <ArrowLeft size={16} />
                Quay Lại
            </Link>
          <Link
            to={`/admin/sua-san-pham/${product.id}`}
            className="flex items-center gap-2 bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition-colors shadow-md font-bold text-sm uppercase tracking-wide"
          >
            <Edit size={16} />
            Chỉnh Sửa
          </Link>
          <button
            onClick={handleDeleteProduct}
            className="flex items-center gap-2 bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50 hover:border-red-300 transition-colors shadow-sm font-medium text-sm"
          >
            <Trash2 size={16} />
            Xóa
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Image Gallery */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-6">
            <div className="relative">
              <img
                src={images[currentImageIndex]}
                alt={product.name}
                className="w-full h-96 object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-black hover:text-white transition-colors shadow-md backdrop-blur-sm"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-black hover:text-white transition-colors shadow-md backdrop-blur-sm"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
              {product.discount_price && (
                <span className="absolute top-4 left-4 bg-black text-[#D4AF37] text-xs font-bold px-3 py-1 rounded-sm uppercase tracking-wider shadow-md">
                  -{Math.round(((product.price - product.discount_price) / product.price) * 100)}%
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="p-4 bg-gray-50 border-t border-gray-100">
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition-all ${
                        currentImageIndex === index ? 'border-[#D4AF37] opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 uppercase tracking-wide">{product.name}</h2>
            
            {/* Price Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Giá gốc</p>
                    <p className="text-xl font-bold text-gray-900">
                      {product.price?.toLocaleString()} đ
                    </p>
                  </div>
                  <div className="p-2 bg-white rounded-full text-black shadow-sm">
                     <DollarSign size={20} />
                  </div>
                </div>
              </div>
              
              {product.discount_price && (
                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Giá khuyến mãi</p>
                      <p className="text-xl font-bold text-[#D4AF37]">
                        {product.discount_price.toLocaleString()} đ
                      </p>
                    </div>
                    <div className="p-2 bg-white rounded-full text-[#D4AF37] shadow-sm">
                        <DollarSign size={20} />
                    </div>
                  </div>
                </div>
              )}
              
              <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Tồn kho</p>
                    <div className="flex items-center gap-2">
                      {isEditingStock ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={tempStock}
                            onChange={(e) => setTempStock(parseInt(e.target.value) || 0)}
                            className="w-20 px-2 py-1 border border-black rounded text-sm focus:outline-none"
                            min="0"
                          />
                          <button
                            onClick={handleUpdateStock}
                            className="text-green-600 hover:text-green-800"
                          >
                            <Save size={18} />
                          </button>
                          <button
                            onClick={() => {
                              setIsEditingStock(false);
                              setTempStock(product.stock || 0);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <p className="text-xl font-bold text-black">{product.stock || 0}</p>
                          <button
                            onClick={() => setIsEditingStock(true)}
                            className="text-gray-400 hover:text-[#D4AF37] transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${stockStatus.color}`}>
                      {stockStatus.text}
                    </span>
                  </div>
                   <div className="p-2 bg-white rounded-full text-black shadow-sm">
                        <Package size={20} />
                   </div>
                </div>
              </div>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={20}
                    fill={i < Math.floor(averageRating.averageRating) ? '#D4AF37' : 'none'} // Vàng kim
                    className={i < Math.floor(averageRating.averageRating) ? 'text-[#D4AF37]' : 'text-gray-300'}
                  />
                ))}
                <span className="text-sm font-medium text-gray-900 ml-2">
                  {averageRating.averageRating.toFixed(1)}/5 ({averageRating.totalReviews} đánh giá)
                </span>
              </div>
            </div>

            {/* Product Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
              <div className="space-y-3">
                <p className="flex justify-between border-b border-gray-50 pb-2"><span className="text-gray-500 font-medium">Thương hiệu:</span> <span className="font-semibold text-gray-900">{product.brand || 'N/A'}</span></p>
                <p className="flex justify-between border-b border-gray-50 pb-2"><span className="text-gray-500 font-medium">Danh mục:</span> <span className="font-semibold text-gray-900">{product.categoryName || 'N/A'}</span></p>
                <p className="flex justify-between border-b border-gray-50 pb-2"><span className="text-gray-500 font-medium">Kích thước:</span> <span className="font-semibold text-gray-900">{product.sizes?.join(', ') || 'N/A'}</span></p>
              </div>
              <div className="space-y-3">
                <p className="flex justify-between border-b border-gray-50 pb-2"><span className="text-gray-500 font-medium">Màu sắc:</span> <span className="font-semibold text-gray-900">{product.colors?.join(', ') || 'N/A'}</span></p>
                <p className="flex justify-between border-b border-gray-50 pb-2"><span className="text-gray-500 font-medium">Ngày tạo:</span> <span className="font-semibold text-gray-900">{new Date(product.createdAt).toLocaleDateString('vi-VN')}</span></p>
                <p className="flex justify-between border-b border-gray-50 pb-2"><span className="text-gray-500 font-medium">Cập nhật:</span> <span className="font-semibold text-gray-900">{new Date(product.updatedAt).toLocaleDateString('vi-VN')}</span></p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[400px]">
            <div className="border-b border-gray-200">
              <div className="flex overflow-x-auto">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-8 py-4 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                    activeTab === 'overview'
                      ? 'text-black border-b-2 border-[#D4AF37] bg-gray-50'
                      : 'text-gray-500 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  Tổng quan
                </button>
                <button
                  onClick={() => setActiveTab('description')}
                  className={`px-8 py-4 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                    activeTab === 'description'
                      ? 'text-black border-b-2 border-[#D4AF37] bg-gray-50'
                      : 'text-gray-500 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  Mô tả
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`px-8 py-4 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                    activeTab === 'reviews'
                      ? 'text-black border-b-2 border-[#D4AF37] bg-gray-50'
                      : 'text-gray-500 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  Đánh giá ({reviews.length})
                </button>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={`px-8 py-4 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                    activeTab === 'analytics'
                      ? 'text-black border-b-2 border-[#D4AF37] bg-gray-50'
                      : 'text-gray-500 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  Thống kê
                </button>
              </div>
            </div>

            <div className="p-8">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-4">Thông tin tổng quan</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-gray-50 p-6 rounded-lg border border-gray-100">
                      <h4 className="font-bold text-sm uppercase tracking-wide mb-4 text-gray-500">Trạng thái sản phẩm</h4>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                          <span className="text-gray-600">Tồn kho:</span>
                          <span className={`font-bold ${product.stock > 0 ? 'text-black' : 'text-red-600'}`}>
                            {product.stock || 0} sản phẩm
                          </span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                          <span className="text-gray-600">Trạng thái:</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${stockStatus.color}`}>
                            {stockStatus.text}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 p-6 rounded-lg border border-gray-100">
                      <h4 className="font-bold text-sm uppercase tracking-wide mb-4 text-gray-500">Thông tin bán hàng</h4>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                          <span className="text-gray-600">Đánh giá trung bình:</span>
                          <span className="font-bold text-[#D4AF37]">{averageRating.averageRating.toFixed(1)}/5</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                          <span className="text-gray-600">Số lượng đánh giá:</span>
                          <span className="font-bold text-black">{averageRating.totalReviews}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'description' && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-4">Mô tả sản phẩm</h3>
                  <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                    <p>{product.description || 'Chưa có mô tả cho sản phẩm này.'}</p>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-6">Đánh giá từ khách hàng</h3>
                  {reviews.length > 0 ? (
                    <div className="space-y-6">
                      {reviews.map((review) => (
                        <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-black text-[#D4AF37] flex items-center justify-center font-bold text-xs">
                                {review.userName?.charAt(0) || 'U'}
                              </div>
                              <span className="font-bold text-gray-900">{review.userName}</span>
                            </div>
                            <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">
                              {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                            </span>
                          </div>
                          <div className="flex items-center mb-3">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    size={14}
                                    fill={i < review.rating ? '#D4AF37' : 'none'}
                                    className={i < review.rating ? 'text-[#D4AF37]' : 'text-gray-300'}
                                  />
                                ))}
                           </div>
                          <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-4 rounded-lg">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                        <p className="text-gray-500">Chưa có đánh giá nào cho sản phẩm này.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'analytics' && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-6">Thống kê sản phẩm</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white border border-gray-200 p-6 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <BarChart3 className="text-black" size={24} />
                      </div>
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Lượt xem</p>
                      <p className="text-2xl font-bold text-gray-900">N/A</p>
                    </div>
                    <div className="bg-white border border-gray-200 p-6 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow">
                       <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Package className="text-black" size={24} />
                      </div>
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Đã bán</p>
                      <p className="text-2xl font-bold text-gray-900">N/A</p>
                    </div>
                    <div className="bg-white border border-gray-200 p-6 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow">
                       <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Star className="text-[#D4AF37]" size={24} />
                      </div>
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Đánh giá</p>
                      <p className="text-2xl font-bold text-gray-900">{averageRating.totalReviews}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-6 text-center italic">
                    * Dữ liệu thống kê được cập nhật định kỳ
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminProductDetail;
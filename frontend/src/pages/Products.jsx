import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, getCategories, checkWishlist } from '../services/api';
import { toast } from 'react-toastify';
import { Helmet } from 'react-helmet-async';
import { Filter, ShoppingCart, Search, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const Products = () => {
  const { addToCart } = useContext(CartContext);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [onSale, setOnSale] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [availableColors, setAvailableColors] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [availableBrands, setAvailableBrands] = useState([]);
  const [wishlistStatus, setWishlistStatus] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [sort, setSort] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(12);
  const [totalProducts, setTotalProducts] = useState(0);
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [quickAddProduct, setQuickAddProduct] = useState(null);
  const [quickAddSize, setQuickAddSize] = useState('');
  const [quickAddColor, setQuickAddColor] = useState('');
  const [quickAddQuantity, setQuickAddQuantity] = useState(1);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);

    const fetchData = async () => {
      try {
        setLoading(true);
        
        const params = {
          page: currentPage,
          limit: productsPerPage,
        };

        if (search) params.q = search;
        if (categoryId) params.categoryId = categoryId;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (minRating) params.minRating = minRating;
        if (onSale) params.onSale = 'true';
        if (selectedColor) params.color = selectedColor;
        if (selectedSize) params.size = selectedSize;
        if (selectedBrand) params.brand = selectedBrand;
        if (sort) params.sort = sort;

        const [productRes, categoryRes] = await Promise.all([
          getProducts(params),
          getCategories(),
        ]);
        
        const fetchedProducts = productRes.data.products;
        setProducts(fetchedProducts);
        setTotalProducts(productRes.data.total);
        setCategories(categoryRes.data.categories);

        const colors = [...new Set(fetchedProducts.flatMap(p => p.colors || []))].filter(Boolean);
        const sizes = [...new Set(fetchedProducts.flatMap(p => p.sizes || []))].filter(Boolean);
        const brands = [...new Set(fetchedProducts.map(p => p.brand).filter(Boolean))];
        setAvailableColors(colors);
        setAvailableSizes(sizes);
        setAvailableBrands(brands);

        if (token) {
          checkWishlistStatus(fetchedProducts);
        }
      } catch (err) {
        toast.error('Lỗi tải sản phẩm: ' + (err.response?.data?.message || err.message));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [search, categoryId, minPrice, maxPrice, minRating, onSale, selectedColor, selectedSize, selectedBrand, sort, currentPage]);

  const checkWishlistStatus = async (products) => {
    try {
      const productIds = products.map((p) => p.id);
      const results = {};

      await Promise.all(
        productIds.map(async (id) => {
          try {
            const res = await checkWishlist(id);
            results[id] = res.data.isInWishlist;
          } catch (err) {
            console.error(`Lỗi kiểm tra wishlist cho sản phẩm ${id}:`, err);
            results[id] = false;
          }
        })
      );

      setWishlistStatus(results);
    } catch (err) {
      console.error('Lỗi kiểm tra wishlist:', err);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(e.target.search.value);
    setSuggestions([]);
    setCurrentPage(1);
  };

  const handleSearchInput = async (e) => {
    const value = e.target.value;
    setSearch(value);
    if (value.length > 2) {
      try {
        const res = await fetch(`http://localhost:5000/api/products/autocomplete?q=${value}`);
        const data = await res.json();
        setSuggestions(data.products.slice(0, 5));
      } catch (err) {
        console.error('Lỗi lấy gợi ý tìm kiếm:', err);
      }
    } else {
      setSuggestions([]);
    }
  };

  const handleResetFilters = () => {
    setCategoryId('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setOnSale(false);
    setSelectedColor('');
    setSelectedSize('');
    setSelectedBrand('');
    setShowFilterModal(false);
    setCurrentPage(1);
  };

  const handleApplyFilters = () => {
    setShowFilterModal(false);
    setCurrentPage(1);
  };

  const handleQuickAddToCart = (product) => {
    if (product.stock === 0) {
      toast.error('Sản phẩm hiện tại đã hết hàng!');
      return;
    }
    setQuickAddProduct(product);
    setQuickAddSize('');
    setQuickAddColor('');
    setQuickAddQuantity(1);
    setShowQuickAddModal(true);
  };

  const handleConfirmQuickAdd = async () => {
    if (!quickAddSize) {
      toast.error('Vui lòng chọn kích thước');
      return;
    }
    if (!quickAddColor) {
      toast.error('Vui lòng chọn màu sắc');
      return;
    }
    if (quickAddQuantity < 1 || !Number.isInteger(quickAddQuantity)) {
      toast.error('Số lượng phải là số nguyên lớn hơn 0');
      return;
    }
    if (quickAddQuantity > quickAddProduct.stock) {
      toast.error(`Số lượng vượt quá tồn kho (${quickAddProduct.stock})`);
      return;
    }

    try {
      await addToCart(quickAddProduct, quickAddQuantity, { size: quickAddSize, color: quickAddColor });
      toast.success(`Bạn đã thêm sản phẩm ${quickAddProduct.name} vào giỏ hàng!`);
      setShowQuickAddModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi thêm vào giỏ hàng');
    }
  };

  const SkeletonCard = () => (
    <div className="bg-white rounded-none shadow-sm overflow-hidden animate-pulse border border-gray-100">
      <div className="w-full h-80 bg-gray-200"></div>
      <div className="p-6 space-y-4">
        <div className="h-4 bg-gray-200 w-3/4"></div>
        <div className="h-3 bg-gray-200 w-1/2"></div>
      </div>
    </div>
  );

  const totalPages = Math.ceil(totalProducts / productsPerPage);

  return (
    <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8 bg-white min-h-screen">
      <Helmet>
        <title>Sản Phẩm - Thời Trang XYZ</title>
      </Helmet>
      
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-light text-black uppercase tracking-[6px] mb-4">
          Bộ Sưu Tập
        </h1>
        <div className="w-20 h-0.5 bg-[#D4AF37] mx-auto"></div>
      </div>

      {/* Thanh tìm kiếm, sắp xếp và nút lọc */}
      <div className="mb-10 flex flex-col md:flex-row gap-6 items-center justify-between border-b border-gray-100 pb-8">
        <form onSubmit={handleSearch} className="flex w-full md:w-1/3 gap-0 relative border-b border-black">
          <input
            type="text"
            name="search"
            placeholder="TÌM KIẾM SẢN PHẨM..."
            value={search}
            onChange={handleSearchInput}
            className="flex-1 py-3 px-2 border-none focus:outline-none focus:ring-0 bg-transparent text-sm placeholder-gray-400 font-light uppercase tracking-wide"
          />
          <button type="submit" className="text-black p-2 hover:text-[#D4AF37] transition-colors">
            <Search size={20} strokeWidth={1.5} />
          </button>
          
          {suggestions.length > 0 && (
            <ul className="absolute z-10 bg-white border border-gray-200 w-full mt-12 shadow-xl rounded-none">
              {suggestions.map((suggestion) => (
                <li
                  key={suggestion.id}
                  className="p-3 hover:bg-gray-50 cursor-pointer text-sm font-light text-gray-700 uppercase tracking-wide border-b border-gray-100 last:border-0"
                  onClick={() => {
                    setSearch(suggestion.name);
                    setSuggestions([]);
                  }}
                >
                  {suggestion.name}
                </li>
              ))}
            </ul>
          )}
        </form>

        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative group flex-1 md:flex-none">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full md:w-48 p-3 border border-gray-200 bg-white text-sm font-light uppercase tracking-wide focus:outline-none focus:border-black cursor-pointer appearance-none"
            >
              <option value="">Sắp xếp mặc định</option>
              <option value="price_asc">Giá: Thấp đến cao</option>
              <option value="price_desc">Giá: Cao đến thấp</option>
              <option value="newest">Mới nhất</option>
              <option value="rating_desc">Đánh giá cao nhất</option>
            </select>
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <ChevronRight size={14} className="rotate-90 text-gray-400"/>
            </div>
          </div>
          
          <button
            onClick={() => setShowFilterModal(true)}
            className="flex items-center justify-center gap-2 bg-black text-white px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-[#333] transition-colors"
          >
            <Filter size={16} />
            Bộ Lọc
          </button>
        </div>
      </div>

      {/* Modal bộ lọc */}
      {showFilterModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg shadow-2xl border-t-4 border-[#D4AF37]">
            <div className="p-8">
              <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
                <h2 className="text-xl font-bold text-black uppercase tracking-widest">Bộ Lọc</h2>
                <button onClick={() => setShowFilterModal(false)} className="text-gray-400 hover:text-black transition-colors">
                    <X size={24} strokeWidth={1} />
                </button>
              </div>
              
              <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                <div>
                  <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Danh mục</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-3 border border-gray-200 text-sm font-light focus:outline-none focus:border-black"
                  >
                    <option value="">Tất cả danh mục</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Giá từ</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full p-3 border border-gray-200 text-sm font-light focus:outline-none focus:border-black"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Đến</label>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full p-3 border border-gray-200 text-sm font-light focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Đánh giá</label>
                  <select
                    value={minRating}
                    onChange={(e) => setMinRating(e.target.value)}
                    className="w-full p-3 border border-gray-200 text-sm font-light focus:outline-none focus:border-black"
                  >
                    <option value="">Tất cả</option>
                    <option value="5">5 sao</option>
                    <option value="4">4 sao trở lên</option>
                    <option value="3">3 sao trở lên</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 py-2 border-t border-b border-gray-100">
                  <input
                    type="checkbox"
                    id="onSale"
                    checked={onSale}
                    onChange={(e) => setOnSale(e.target.checked)}
                    className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black accent-black"
                  />
                  <label htmlFor="onSale" className="text-sm font-medium text-black uppercase tracking-wide cursor-pointer">Sản phẩm giảm giá</label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                    <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Màu sắc</label>
                    <select
                        value={selectedColor}
                        onChange={(e) => setSelectedColor(e.target.value)}
                        className="w-full p-3 border border-gray-200 text-sm font-light focus:outline-none focus:border-black"
                    >
                        <option value="">Tất cả</option>
                        {availableColors.map((color) => (
                        <option key={color} value={color}>{color}</option>
                        ))}
                    </select>
                    </div>
                    <div>
                    <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Kích thước</label>
                    <select
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value)}
                        className="w-full p-3 border border-gray-200 text-sm font-light focus:outline-none focus:border-black"
                    >
                        <option value="">Tất cả</option>
                        {availableSizes.map((size) => (
                        <option key={size} value={size}>{size}</option>
                        ))}
                    </select>
                    </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-gray-100">
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-3 border border-gray-300 text-gray-600 text-xs font-bold uppercase tracking-widest hover:border-black hover:text-black transition-all"
                >
                  Xóa Lọc
                </button>
                <button
                  onClick={handleApplyFilters}
                  className="bg-black text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-[#333] transition-all shadow-lg"
                >
                  Áp Dụng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal thêm nhanh vào giỏ hàng */}
      {showQuickAddModal && quickAddProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md shadow-2xl border-t-4 border-black p-8">
            <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                <div>
                    <h2 className="text-lg font-bold text-black uppercase tracking-wide mb-1">Thêm vào giỏ</h2>
                    <p className="text-gray-500 font-light text-sm line-clamp-1">{quickAddProduct.name}</p>
                </div>
                <button onClick={() => setShowQuickAddModal(false)} className="text-gray-400 hover:text-black transition-colors">
                    <X size={24} />
                </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Kích cỡ</label>
                <div className="flex flex-wrap gap-2">
                    {quickAddProduct.sizes.map((size) => (
                        <button
                            key={size}
                            onClick={() => setQuickAddSize(size)}
                            className={`px-4 py-2 border text-sm transition-all ${
                                quickAddSize === size 
                                ? 'border-black bg-black text-white' 
                                : 'border-gray-200 text-gray-600 hover:border-black'
                            }`}
                        >
                            {size}
                        </button>
                    ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Màu sắc</label>
                <div className="flex flex-wrap gap-2">
                    {quickAddProduct.colors.map((color) => (
                        <button
                            key={color}
                            onClick={() => setQuickAddColor(color)}
                            className={`px-4 py-2 border text-sm transition-all ${
                                quickAddColor === color 
                                ? 'border-black bg-black text-white' 
                                : 'border-gray-200 text-gray-600 hover:border-black'
                            }`}
                        >
                            {color}
                        </button>
                    ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Số lượng</label>
                <input
                  type="number"
                  value={quickAddQuantity}
                  onChange={(e) => setQuickAddQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 p-2 border border-gray-300 text-center focus:outline-none focus:border-black"
                  min="1"
                  max={quickAddProduct.stock}
                  disabled={quickAddProduct.stock === 0}
                />
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex gap-3">
              <button
                onClick={() => setShowQuickAddModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-600 text-xs font-bold uppercase tracking-widest hover:border-black hover:text-black transition-all"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmQuickAdd}
                className="flex-1 bg-black text-white px-4 py-3 text-xs font-bold uppercase tracking-widest hover:bg-[#333] transition-all shadow-lg"
                disabled={quickAddProduct.stock === 0}
              >
                Thêm Ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Danh sách sản phẩm */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {Array(productsPerPage)
            .fill()
            .map((_, index) => (
              <SkeletonCard key={index} />
            ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 bg-gray-50 border border-gray-100">
            <p className="text-xl font-light text-gray-500 uppercase tracking-widest">Không tìm thấy sản phẩm nào.</p>
            <button onClick={handleResetFilters} className="mt-6 text-xs font-bold uppercase tracking-widest border-b border-black pb-1 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all">
                Xóa bộ lọc và thử lại
            </button>
        </div>
      ) : (
        <>
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-6 text-right">Hiển thị {products.length} / {totalProducts} sản phẩm</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
            {products.map((product) => (
              <div
                key={product.id}
                className="group"
              >
                <div className="relative overflow-hidden mb-4 bg-gray-100 aspect-[3/4]">
                    <Link to={`/san-pham/${product.id}`}>
                        <img
                            src={product.image || 'https://via.placeholder.com/300x400'}
                            alt={product.name}
                            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
                            loading="lazy"
                        />
                    </Link>
                    
                    {/* Action Overlay */}
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-500 pointer-events-auto">
                            <button
                                onClick={() => handleQuickAddToCart(product)}
                                className={`w-full bg-white text-black py-3 uppercase text-[10px] font-bold tracking-widest hover:bg-black hover:text-white transition-all shadow-lg flex items-center justify-center gap-2 ${
                                    product.stock === 0 ? 'cursor-not-allowed opacity-50' : ''
                                }`}
                                disabled={product.stock === 0}
                            >
                                <ShoppingCart size={14} />
                                {product.stock === 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
                            </button>
                        </div>
                    </div>

                    {product.discount_price && (
                        <span className="absolute top-3 left-3 bg-black text-white text-[10px] font-bold px-3 py-1 uppercase tracking-widest">
                        Sale
                        </span>
                    )}
                    {product.stock === 0 && (
                        <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                            <span className="bg-gray-800 text-white px-4 py-2 text-xs font-bold uppercase tracking-widest">Hết hàng</span>
                        </div>
                    )}
                </div>

                <div className="text-center">
                  <h3 className="text-sm font-bold text-black uppercase tracking-wide mb-1 truncate group-hover:text-[#D4AF37] transition-colors">
                    <Link to={`/san-pham/${product.id}`}>{product.name}</Link>
                  </h3>
                  {product.brand && (
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-2">{product.brand}</p>
                  )}
                  <div className="flex items-center justify-center gap-3 text-sm">
                    {product.discount_price ? (
                      <>
                        <span className="text-gray-400 line-through font-light">{product.price.toLocaleString()} VNĐ</span>
                        <span className="text-[#D4AF37] font-bold">{product.discount_price.toLocaleString()} VNĐ</span>
                      </>
                    ) : (
                      <span className="text-black font-medium">{product.price.toLocaleString()} VNĐ</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Phân trang */}
          {totalPages > 1 && (
            <div className="mt-16 flex justify-center items-center gap-2 border-t border-gray-100 pt-8">
              <button 
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-3 border border-gray-200 hover:border-black hover:bg-black hover:text-white transition-all disabled:opacity-30"
              >
                <ChevronLeft size={16}/>
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 flex items-center justify-center text-sm font-bold transition-all border ${
                    currentPage === page 
                        ? 'bg-black text-white border-black' 
                        : 'bg-white text-gray-500 border-transparent hover:border-gray-300 hover:text-black'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button 
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-3 border border-gray-200 hover:border-black hover:bg-black hover:text-white transition-all disabled:opacity-30"
              >
                <ChevronRight size={16}/>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Products;
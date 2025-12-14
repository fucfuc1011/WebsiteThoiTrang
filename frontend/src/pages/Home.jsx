import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getPosts, getProducts, getCategories, getReviews } from '../services/api';
import { Helmet } from 'react-helmet-async';
import { ChevronLeft, ChevronRight, Star, ShoppingBag, ArrowRight, Instagram, Heart } from 'lucide-react';

// Định nghĩa base URL của backend
const BACKEND_BASE_URL = 'http://localhost:5000';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState({
    products: true,
    categories: true,
    blogPosts: true,
    reviews: true,
  });
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);
  const sliderInterval = useRef(null);

  // Slide mẫu 
  const heroSlides = [
    {
      id: 1,
      image: "https://mensfolio.vn/wp-content/uploads/2024/06/LVVVTHUMB2.jpg",
      title: "Bộ Sưu Tập Hè 2025",
      subtitle: "Khám phá những xu hướng mới nhất",
      cta: "Mua Sắm Ngay"
    },
    {
      id: 2,
      image: "https://www.louisvuitton.com/images/is/image/lv/M_BC_SHOWSS25_DL2_02_DI3.jpg?wid=2400",
      title: "Phong Cách Thanh Lịch",
      subtitle: "Thời trang công sở hàng đầu",
      cta: "Khám Phá"
    },
    {
      id: 3,
      image: "https://vn.louisvuitton.com/images/is/image//content/dam/lv/editorial-content/brand-content-coremedia/women/2025/collection/prefall2025/WOMEN_PRE-FALL_25_IMG%2004_LVCOM_2048x1152_DI3.jpg?wid=2400",
      title: "Thời Trang Dạo Phố",
      subtitle: "Thoải mái & phong cách mỗi ngày",
      cta: "Xem Ngay"
    }
  ];

  // Lookbook mẫumẫu
  const lookbookItems = [
    {
      id: 1,
      image: "https://bazaarvietnam.vn/wp-content/uploads/2023/02/6-cap-doi-thoi-trang-noi-tieng-tren-duong-pho-thoi-trang-2023-bia.jpg",
      title: "Street Style",
      description: "Phong cách đường phố cá tính"
    },
    {
      id: 2,
      image: "https://cdn.santino.com.vn/storage/upload/news/2023/12/thoi-trang-nam-lich-lam-12.jpg",
      title: "Office Chic",
      description: "Thanh lịch nơi công sở"
    },
    {
      id: 3,
      image: "https://cdn.shopify.com/s/files/1/0681/2821/1221/files/6.3_480x480.png?v=1697013825",
      title: "Casual Weekend",
      description: "Cuối tuần thoải mái"
    }
  ];

 // Data mẫu cho đánh giágiá
  const testimonials = [
    {
      id: 1,
      name: "Nguyễn Văn Nam",
      avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=1887&auto=format&fit=crop&ixlib=rb-4.0.3",
      rating: 5,
      comment: "Tôi rất hài lòng với chất lượng sản phẩm và dịch vụ. Đây là lần thứ 3 tôi mua hàng tại đây và chắc chắn sẽ quay lại."
    },
    {
      id: 2,
      name: "Trần Thị Linh",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1887&auto=format&fit=crop&ixlib=rb-4.0.3",
      rating: 4,
      comment: "Sản phẩm chất lượng, giao hàng nhanh. Đôi khi size hơi khác so với mô tả nhưng nhìn chung rất tốt."
    },
    {
      id: 3,
      name: "Lê Văn Cường",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1887&auto=format&fit=crop&ixlib=rb-4.0.3",
      rating: 5,
      comment: "Đồ đẹp, chất lượng, đúng với mô tả. Nhân viên tư vấn nhiệt tình, giao hàng nhanh."
    }
  ];

  const instagramPosts = [
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1920&auto=format&fit=crop&ixlib=rb-4.0.3",
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1920&auto=format&fit=crop&ixlib=rb-4.0.3",
    "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1887&auto=format&fit=crop&ixlib=rb-4.0.3",
    "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?q=80&w=1920&auto=format&fit=crop&ixlib=rb-4.0.3",
    "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?q=80&w=1886&auto=format&fit=crop&ixlib=rb-4.0.3",
    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=2073&auto=format&fit=crop&ixlib=rb-4.0.3"
  ];

  // Hàm định nghĩa ngày kết thúc chương trình khuyến mãi
  const saleEndDate = new Date("2025-06-30T23:59:59");
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  // Hàm gọi API để lấy dữ liệu
  useEffect(() => { 
    const fetchData = async () => {
      try {
        // Hàm lấy sản phẩm
        const productsResponse = await getProducts({
          limit: 8,
          onSale: 'true',
          sort: 'newest'
        });
        let fetchedProducts = productsResponse.data.products;
        setProducts(fetchedProducts.slice(0, 8));
        setLoading(prev => ({ ...prev, products: false }));

        // Hàm lấy danh mục sản phẩm
        const categoriesResponse = await getCategories();
        let fetchedCategories = categoriesResponse.data.categories;
     fetchedCategories = fetchedCategories.map(cat => {
  switch (cat.name.toLowerCase()) {
    case 'quần':
      return { ...cat, image: 'https://cdn-i.vtcnews.vn/resize/th/upload/2021/03/14/009-vie-6330-1615434222-07044944.jpg' };
    case 'áo':
      return { ...cat, image: 'https://kenh14cdn.com/203336854389633024/2024/12/18/thiet-ke-chua-co-ten-74-17345306742201444577796-1734535450913-1734535451012379683628.png' };
    case 'phụ kiện':
      return { ...cat, image: 'https://file.hstatic.net/200000456445/file/tui-lv-hop-vuong_bfa2e3d348f04e55bbbf5a1001b8645a_2048x2048.jpg' };
    case 'giày dép':
      return { ...cat, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ80TFIM2xj7ELjBsk3yydLVDR8RT1fff41bQ&s' };
    default:
      return { ...cat, image: 'https://media.vneconomy.vn/images/upload/2022/07/19/lv-trainer-01-1200x633-1920x860-0.jpg' };
  }
});
        setCategories(fetchedCategories);
        setLoading(prev => ({ ...prev, categories: false }));

        // Hàm lấy bài viết blog
        const blogResponse = await getPosts();
        setBlogPosts(blogResponse.data.posts);
        setLoading(prev => ({ ...prev, blogPosts: false }));

        // Hàm lấy đánh giá sản phẩm
        const productIds = fetchedProducts.map(p => p.id);
        let allReviews = [];
        for (const productId of productIds) {
          const reviewResponse = await getReviews(productId);
          const productReviews = reviewResponse.data.reviews || [];
          allReviews = [...allReviews, ...productReviews.map(review => ({
            ...review,
            productId
          }))];
        }
        allReviews.sort((a, b) => b.rating - a.rating);
        setReviews(allReviews.slice(0, 3));
        setLoading(prev => ({ ...prev, reviews: false }));
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();

    sliderInterval.current = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);

    // Hàm cập nhật thời gian còn lại cho sale
    const timerInterval = setInterval(() => {
      const now = new Date();
      const difference = saleEndDate - now;
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      }
    }, 1000);

    return () => {
      clearInterval(sliderInterval.current);
      clearInterval(timerInterval);
    };
  }, []);
  
  const nextSlide = () => {
    clearInterval(sliderInterval.current);
    setCurrentSlide((currentSlide + 1) % heroSlides.length);
    sliderInterval.current = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
  };
  // Hàm chuyển đến slide trước
  const prevSlide = () => {
    clearInterval(sliderInterval.current);
    setCurrentSlide((currentSlide - 1 + heroSlides.length) % heroSlides.length);
    sliderInterval.current = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
  };
  // Hàm định dạng ngày tháng
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };
  // Hàm tạo khung xương sống cho sản phẩm
  const SkeletonCard = () => (
    <div className="bg-white rounded-none shadow-sm overflow-hidden animate-pulse border border-gray-100">
      <div className="w-full h-80 bg-gray-200"></div>
      <div className="p-4 space-y-3">
        <div className="h-6 bg-gray-200 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
    </div>
  );

  // Hàm xử lý URL ảnh
  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/600x400?text=No+Image';
    return imagePath.startsWith('http') || imagePath.startsWith('https')
      ? imagePath
      : `${BACKEND_BASE_URL}${imagePath}`;
  };
  // trả về giao diện chính của trang chủ
  return ( 
    <div className="bg-white font-sans">
      <Helmet>
        <title>Thời Trang XYZ - Phong Cách Thời Thượng</title>
        <meta name="description" content="Khám phá xu hướng thời trang mới nhất tại Thời Trang XYZ. Sản phẩm chất lượng, thiết kế độc đáo, giao hàng nhanh chóng." />
      </Helmet>

      {/* Hero Slider */}
      <section className="relative h-screen overflow-hidden">
        <div 
          ref={sliderRef}
          className="relative h-full w-full transition-all duration-700 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          <div className="absolute top-0 left-0 w-full h-full flex">
            {heroSlides.map((slide, index) => (
              <div 
                key={slide.id} 
                className="h-full w-full flex-shrink-0"
                style={{ left: `${index * 100}%` }}
              >
                <div className="relative h-full">
                  <img 
                    src={slide.image} 
                    alt={slide.title} 
                    className="w-full h-full object-cover object-center"
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="text-center px-4 max-w-4xl mx-auto">
                      <h1 className="text-5xl md:text-7xl font-bold text-white drop-shadow-xl mb-6 uppercase tracking-[6px] opacity-0 animate-fadeIn">
                        {slide.title}
                      </h1>
                      <p className="text-xl md:text-2xl text-gray-200 font-light tracking-widest mb-10 opacity-0 animate-fadeIn animation-delay-300 drop-shadow-md">
                        {slide.subtitle}
                      </p>
                      <Link 
                        to="/san-pham" 
                        className="inline-block bg-transparent border-2 border-white text-white px-10 py-4 text-sm font-bold uppercase tracking-[3px] hover:bg-white hover:text-black transition-all duration-300 opacity-0 animate-fadeIn animation-delay-600"
                      >
                        {slide.cta}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Slider Controls */}
        <button 
          className="absolute top-1/2 left-4 transform -translate-y-1/2 text-white/70 p-2 hover:text-white hover:scale-110 transition-all z-10"
          onClick={prevSlide}
        >
          <ChevronLeft className="w-12 h-12" strokeWidth={1} />
        </button>
        <button 
          className="absolute top-1/2 right-4 transform -translate-y-1/2 text-white/70 p-2 hover:text-white hover:scale-110 transition-all z-10"
          onClick={nextSlide}
        >
          <ChevronRight className="w-12 h-12" strokeWidth={1} />
        </button>

        {/* Slider Indicators */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex space-x-3 z-10">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              className={`h-0.5 transition-all duration-300 ${
                currentSlide === index ? 'w-12 bg-[#D4AF37]' : 'w-6 bg-white/60 hover:bg-white'
              }`}
              onClick={() => {
                clearInterval(sliderInterval.current);
                setCurrentSlide(index);
                sliderInterval.current = setInterval(() => {
                  setCurrentSlide(prev => (prev + 1) % heroSlides.length);
                }, 5000);
              }}
            />
          ))}
        </div>
      </section>

      {/* Featured Categories */}
      <section className="container mx-auto py-24 px-4">
        <div className="flex items-end justify-between mb-16 border-b border-black pb-4">
          <h2 className="text-3xl font-bold text-black uppercase tracking-[4px]">Danh Mục</h2>
          <Link to="/danh-muc" className="flex items-center text-sm font-bold uppercase tracking-widest hover:text-[#D4AF37] transition-colors group">
            <span className="mr-2">Xem tất cả</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading.categories ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array(4).fill().map((_, index) => (
              <div key={index} className="aspect-[3/4] bg-gray-100 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category.id}
                to={`/danh-muc/${category.id}`}
                className="group relative overflow-hidden aspect-[3/4] block"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300"></div>
                <div className="absolute bottom-8 left-0 right-0 text-center">
                  <h3 className="text-xl md:text-2xl font-bold text-white uppercase tracking-widest mb-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">{category.name}</h3>
                  <span className="text-[10px] text-[#D4AF37] uppercase tracking-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 border-b border-[#D4AF37] pb-1">Khám phá</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Sale Countdown */}
      <section className="bg-black py-24 text-white border-t border-[#D4AF37]/20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="text-center md:text-left max-w-xl">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 uppercase tracking-[4px]">
                Ưu Đãi <span className="text-[#D4AF37]">Mùa Hè</span>
              </h2>
              <p className="text-lg text-gray-400 mb-8 font-light tracking-wide leading-relaxed">
                Tận hưởng mức giảm giá lên đến 50% cho các thiết kế độc quyền. Thời gian có hạn, đừng bỏ lỡ cơ hội nâng tầm phong cách.
              </p>
              <Link 
                to="/khuyen-mai" 
                className="inline-block bg-[#D4AF37] text-black px-12 py-4 text-xs font-bold uppercase tracking-[3px] hover:bg-white transition-colors"
              >
                Mua Ngay
              </Link>
            </div>
            <div className="grid grid-cols-4 gap-6">
              {[
                { label: 'Ngày', value: timeLeft.days },
                { label: 'Giờ', value: timeLeft.hours },
                { label: 'Phút', value: timeLeft.minutes },
                { label: 'Giây', value: timeLeft.seconds }
              ].map((item, idx) => (
                <div key={idx} className="text-center">
                  <div className="bg-[#111] border border-gray-800 w-20 h-24 md:w-24 md:h-32 flex items-center justify-center mb-4">
                    <span className="text-3xl md:text-5xl font-light text-white font-mono">{String(item.value).padStart(2, '0')}</span>
                  </div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-[2px]">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto py-24 px-4">
        <div className="flex items-end justify-between mb-16 border-b border-black pb-4">
          <h2 className="text-3xl font-bold text-black uppercase tracking-[4px]">Sản Phẩm Mới</h2>
          <Link to="/san-pham" className="flex items-center text-sm font-bold uppercase tracking-widest hover:text-[#D4AF37] transition-colors group">
            <span className="mr-2">Xem tất cả</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading.products ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {Array(4).fill().map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="text-center text-gray-500 italic">Chưa có sản phẩm nào.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-16">
            {products.slice(0, 4).map((product) => (
              <div
                key={product.id}
                className="group"
              >
                <div className="relative overflow-hidden mb-6 bg-gray-100 aspect-[3/4]">
                  <img
                    src={product.image || 'https://via.placeholder.com/300x400?text=No+Image'}
                    alt={product.name}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  
                  {/* Action Overlay */}
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                     <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                        <button className="bg-white text-black p-3 hover:bg-black hover:text-white transition-colors shadow-lg">
                            <ShoppingBag size={18} strokeWidth={1.5} />
                        </button>
                        <button className="bg-white text-black p-3 hover:bg-black hover:text-white transition-colors shadow-lg">
                            <Heart size={18} strokeWidth={1.5} />
                        </button>
                     </div>
                  </div>

                  {product.discount_price && (
                    <span className="absolute top-0 left-0 bg-black text-white text-[10px] font-bold px-3 py-1.5 uppercase tracking-wider">
                      Sale
                    </span>
                  )}
                </div>
                
                <div className="text-center px-2">
                  <h3 className="text-sm font-bold text-black uppercase tracking-wide mb-2 truncate group-hover:text-[#D4AF37] transition-colors">{product.name}</h3>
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
                  <Link
                    to={`/san-pham/${product.id}`}
                    className="mt-4 inline-block text-[10px] font-bold uppercase tracking-[2px] border-b border-black pb-1 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all"
                  >
                    Chi tiết
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lookbook/Outfit Ideas */}
      <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-black uppercase tracking-[6px] mb-4">Lookbook 2025</h2>
            <div className="w-20 h-0.5 bg-black mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {lookbookItems.map((item) => (
              <div 
                key={item.id}
                className="group relative overflow-hidden h-[600px]"
              >
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 grayscale group-hover:grayscale-0"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500"></div>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                  <h3 className="text-3xl font-bold text-white uppercase tracking-widest mb-4 translate-y-8 group-hover:translate-y-0 transition-transform duration-500">{item.title}</h3>
                  <p className="text-gray-200 font-light tracking-wide mb-8 opacity-0 group-hover:opacity-100 translate-y-8 group-hover:translate-y-0 transition-all duration-500 delay-100">{item.description}</p>
                  <Link 
                    to="/lookbook" 
                    className="border border-white text-white px-8 py-3 uppercase text-xs font-bold tracking-[3px] hover:bg-white hover:text-black transition-all opacity-0 group-hover:opacity-100 translate-y-8 group-hover:translate-y-0 duration-500 delay-200"
                  >
                    Khám Phá
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container mx-auto py-24 px-4 border-b border-gray-100">
        <h2 className="text-3xl font-bold text-center text-black mb-16 uppercase tracking-[4px]">Khách Hàng Nói Gì</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {testimonials.map((testimonial) => (
            <div 
              key={testimonial.id}
              className="text-center px-4 group"
            >
              <div className="mb-6 relative inline-block">
                <img 
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-24 h-24 rounded-full object-cover mx-auto border-4 border-gray-100 group-hover:border-[#D4AF37] transition-colors duration-300"
                  loading="lazy"
                />
                <div className="absolute -bottom-3 -right-3 bg-black text-white p-2 rounded-full border-4 border-white">
                  <Star size={12} fill="white" />
                </div>
              </div>
              <p className="text-gray-600 italic mb-6 font-light leading-relaxed">"{testimonial.comment}"</p>
              <h4 className="font-bold text-black uppercase text-sm tracking-widest mb-2">{testimonial.name}</h4>
              <div className="flex justify-center gap-1">
                {Array(5).fill().map((_, i) => (
                  <Star 
                    key={i}
                    size={14}
                    className={i < testimonial.rating ? 'text-[#D4AF37]' : 'text-gray-200'}
                    fill={i < testimonial.rating ? 'currentColor' : 'none'}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Blog Posts */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-16 border-b border-black pb-4">
            <h2 className="text-3xl font-bold text-black uppercase tracking-[4px]">Tạp Chí</h2>
            <Link to="/bai-viet" className="flex items-center text-sm font-bold uppercase tracking-widest hover:text-[#D4AF37] transition-colors group">
              <span className="mr-2">Xem tất cả</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading.blogPosts ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {Array(3).fill().map((_, index) => (
                <div key={index} className="h-96 bg-gray-100 animate-pulse"></div>
              ))}
            </div>
          ) : blogPosts.length === 0 ? (
            <p className="text-center text-gray-500">Chưa có bài viết nào.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {blogPosts.slice(0, 3).map((post) => (
                <Link 
                  key={post.id}
                  to={`/bai-viet/${post.id}`}
                  className="group block"
                >
                  <div className="relative overflow-hidden mb-6 aspect-[3/2]">
                    <img 
                      src={getImageUrl(post.image)}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-4 left-4 bg-white text-black px-3 py-1 text-xs font-bold uppercase tracking-wider">
                        {formatDate(post.createdAt)}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-black mb-3 leading-snug uppercase tracking-wide group-hover:text-[#D4AF37] transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-gray-500 font-light line-clamp-2 mb-4 text-sm leading-relaxed">
                    {post.content}
                  </p>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[2px] border-b border-black pb-1 group-hover:text-[#D4AF37] group-hover:border-[#D4AF37] transition-all">
                    Đọc Tiếp
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Instagram Feed */}
      <section className="container mx-auto py-24 px-4 border-t border-gray-100">
        <div className="text-center mb-12">
          <Instagram className="w-8 h-8 mx-auto mb-4 text-black" strokeWidth={1.5} />
          <h2 className="text-2xl font-bold text-black uppercase tracking-[4px]">@XYZ.Fashion</h2>
          <p className="text-gray-500 mt-2 font-light text-sm tracking-wide">Theo dõi chúng tôi để cập nhật phong cách mới nhất</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {instagramPosts.map((post, index) => (
            <a 
              key={index}
              href="https://l.instagram.com/?u=http%3A%2F%2Fon.louisvuitton.com%2F60092VAeN%3Ffbclid%3DPAZXh0bgNhZW0CMTEAAafK1EPKPuddZWCEVmjFvtQjX3nANwvnPKMucwL1suTcA544OkWUSsxn3fOviw_aem_uQNoa3RLk78ZSQb5yBV5Mg&e=AT2bd2J3uyo7xWSEgdfltLXCzpR3u0f_wLAOf19RW7L_6MPOjGcBxn6qzhPt0NUP2TyZpG7Gkul9-8z08TO2YMwn6wQeC8zXxSOqCsI"
              target="_blank"
              rel="noopener noreferrer"
              className="block relative aspect-square overflow-hidden group"
            >
              <img 
                src={post}
                alt="Instagram post"
                className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white">
                <Heart className="w-6 h-6 fill-white" />
              </div>
            </a>
          ))}
        </div>
        <div className="text-center mt-10">
          <a 
            href="https://www.instagram.com/louisvuitton/"
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center text-sm font-bold uppercase tracking-widest text-black hover:text-[#D4AF37] transition-colors"
          >
            Theo dõi ngay
            <ArrowRight className="w-4 h-4 ml-2" />
          </a>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="bg-black py-24 border-t border-[#333]">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center text-white">
            <h2 className="text-3xl font-light uppercase tracking-[6px] mb-6">
              Đăng Ký Nhận Tin
            </h2>
            <p className="text-gray-400 mb-10 font-light text-sm tracking-wide leading-relaxed">
              Đăng ký để nhận thông tin về bộ sưu tập mới, sự kiện độc quyền và ưu đãi đặc biệt từ XYZ Fashion.
            </p>
            
            <form className="flex flex-col sm:flex-row gap-0 border border-gray-700">
              <input
                type="email"
                placeholder="NHẬP EMAIL CỦA BẠN"
                className="flex-1 px-6 py-4 bg-transparent text-white rounded-none placeholder-gray-500 focus:outline-none focus:bg-[#111] transition-colors text-xs uppercase tracking-wide"
                required
              />
              <button
                type="submit"
                className="px-10 py-4 bg-white text-black font-bold uppercase tracking-[2px] text-xs hover:bg-[#D4AF37] hover:text-white transition-all duration-300"
              >
                Đăng Ký
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.8s forwards;
        }
        
        .animation-delay-300 {
          animation-delay: 0.3s;
        }
        
        .animation-delay-600 {
          animation-delay: 0.6s;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default Home;
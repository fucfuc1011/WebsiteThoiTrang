import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FaEnvelope, FaMapMarkerAlt, FaPhone, FaFacebookF, FaInstagram, FaTiktok, FaPaperPlane } from 'react-icons/fa';
import api from '../services/api';

// Import ảnh banner từ assets
import contactBanner from '../assets/images/banner/contact-banner.jpg';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState('');
  const [newsletterError, setNewsletterError] = useState('');

  // Thông tin liên hệ
  const contactInfo = [
    {
      icon: <FaMapMarkerAlt className="text-[#D4AF37] text-2xl" />,
      title: 'Địa Chỉ',
      details: [
        '123 Đường Lê Lợi, Quận 1',
        'TP. Hồ Chí Minh, Việt Nam'
      ]
    },
    {
      icon: <FaPhone className="text-[#D4AF37] text-2xl" />,
      title: 'Điện Thoại',
      details: [
        '+84 (0) 28 1234 5678',
        '+84 (0) 901 234 567'
      ]
    },
    {
      icon: <FaEnvelope className="text-[#D4AF37] text-2xl" />,
      title: 'Email',
      details: [
        'info@thoitrangxyz.com',
        'support@thoitrangxyz.com'
      ]
    }
  ];

  // Cửa hàng
  const storeLocations = [
    {
      name: 'Cửa hàng Quận 1',
      address: '123 Đường Lê Lợi, Quận 1, TP.HCM',
      phone: '028 1234 5678',
      hours: 'T2-CN: 9:00 - 21:00'
    },
    {
      name: 'Cửa hàng Quận 3',
      address: '456 Đường Nam Kỳ Khởi Nghĩa, Quận 3, TP.HCM',
      phone: '028 8765 4321',
      hours: 'T2-CN: 9:00 - 21:00'
    },
    {
      name: 'Cửa hàng Hà Nội',
      address: '789 Đường Trần Hưng Đạo, Hoàn Kiếm, Hà Nội',
      phone: '024 9876 5432',
      hours: 'T2-CN: 9:00 - 21:00'
    }
  ];

  // FAQ nhanh
  const faqs = [
    {
      question: 'Thời gian giao hàng là bao lâu?',
      answer: 'Thời gian giao hàng từ 2-5 ngày làm việc tùy thuộc vào khu vực của bạn.'
    },
    {
      question: 'Chính sách đổi trả như thế nào?',
      answer: 'Bạn có thể đổi trả sản phẩm trong vòng 7 ngày kể từ ngày nhận hàng nếu sản phẩm còn nguyên tem mác.'
    },
    {
      question: 'Có phí vận chuyển không?',
      answer: 'Đơn hàng từ 500.000đ sẽ được miễn phí vận chuyển toàn quốc.'
    }
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await api.post('/contact', formData);
      setSuccess('Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong thời gian sớm nhất.');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setError('Đã xảy ra lỗi khi gửi liên hệ. Vui lòng thử lại hoặc liên hệ trực tiếp qua số điện thoại của chúng tôi.');
      console.error('Lỗi:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    
    if (!newsletterEmail) {
      setNewsletterError('Vui lòng nhập địa chỉ email của bạn');
      return;
    }
    
    try {
      await api.post('/newsletter-signup', { email: newsletterEmail });
      setNewsletterSuccess('Cảm ơn bạn đã đăng ký! Bạn sẽ nhận được những thông tin mới nhất từ chúng tôi.');
      setNewsletterEmail('');
      setNewsletterError('');
    } catch (err) {
      setNewsletterError('Không thể đăng ký vào lúc này. Vui lòng thử lại sau.');
      console.error('Lỗi đăng ký bản tin:', err);
    }
  };

  return (
    <div className="font-sans bg-white">
      <Helmet>
        <title>Liên Hệ - Thời Trang XYZ</title>
        <meta name="description" content="Liên hệ với Thời Trang XYZ để được hỗ trợ, tư vấn và giải đáp thắc mắc về sản phẩm và dịch vụ của chúng tôi." />
      </Helmet>

      {/* Hero Section */}
      <div className="relative mb-16">
        <div className="h-[400px]">
          <img
            src={contactBanner}
            alt="Contact Banner"
            className="w-full h-full object-cover grayscale"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/50"></div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 uppercase tracking-[4px]">
            Liên Hệ Với Chúng Tôi
          </h1>
          <div className="w-20 h-1 bg-[#D4AF37] mb-6"></div>
          <p className="text-lg text-gray-200 max-w-2xl font-light">
            Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Hãy để lại thông tin, và chúng tôi sẽ liên hệ lại trong thời gian sớm nhất.
          </p>
        </div>
      </div>

      {/* Contact Info Section */}
      <section className="container mx-auto px-4 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {contactInfo.map((info, index) => (
            <div key={index} className="bg-white p-8 border border-gray-200 text-center hover:border-[#D4AF37] transition-all duration-300 group">
              <div className="flex justify-center mb-6 transform group-hover:scale-110 transition-transform duration-300">{info.icon}</div>
              <h3 className="text-lg font-bold mb-4 uppercase tracking-wide text-black">{info.title}</h3>
              {info.details.map((detail, i) => (
                <p key={i} className="text-gray-500 text-sm mb-1 font-light">{detail}</p>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Contact Form & Map Section */}
      <section className="container mx-auto px-4 mb-20">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Contact Form */}
          <div className="lg:w-1/2">
            <h2 className="text-2xl font-bold text-black mb-8 uppercase tracking-wide border-l-4 border-[#D4AF37] pl-4">Gửi Tin Nhắn</h2>
            <form onSubmit={handleSubmit} className="bg-gray-50 p-8 border border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block mb-2 text-xs font-bold text-gray-500 uppercase tracking-wide">Họ Tên</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full p-3 border-b border-gray-300 bg-transparent focus:outline-none focus:border-black transition-colors"
                    placeholder="Nhập họ tên"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-2 text-xs font-bold text-gray-500 uppercase tracking-wide">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-3 border-b border-gray-300 bg-transparent focus:outline-none focus:border-black transition-colors"
                    placeholder="Nhập email"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block mb-2 text-xs font-bold text-gray-500 uppercase tracking-wide">Số điện thoại</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full p-3 border-b border-gray-300 bg-transparent focus:outline-none focus:border-black transition-colors"
                    placeholder="Nhập số điện thoại"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-xs font-bold text-gray-500 uppercase tracking-wide">Chủ đề</label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full p-3 border-b border-gray-300 bg-transparent focus:outline-none focus:border-black transition-colors text-gray-600"
                    required
                  >
                    <option value="">Chọn chủ đề</option>
                    <option value="customer-support">Hỗ trợ khách hàng</option>
                    <option value="product-inquiry">Thắc mắc về sản phẩm</option>
                    <option value="order-status">Tình trạng đơn hàng</option>
                    <option value="returns">Đổi/Trả hàng</option>
                    <option value="feedback">Góp ý/Phản hồi</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
              </div>
              <div className="mb-8">
                <label className="block mb-2 text-xs font-bold text-gray-500 uppercase tracking-wide">Tin nhắn</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full p-3 border-b border-gray-300 bg-transparent focus:outline-none focus:border-black transition-colors"
                  rows="4"
                  placeholder="Nội dung tin nhắn..."
                  required
                />
              </div>
              {error && <p className="text-red-600 mb-6 text-sm italic">{error}</p>}
              {success && <p className="text-green-600 mb-6 text-sm italic">{success}</p>}
              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-black text-white px-8 py-4 font-bold uppercase tracking-[2px] text-xs transition-all duration-300 hover:bg-[#333] ${
                  loading ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {loading ? 'Đang gửi...' : 'Gửi Tin Nhắn'}
              </button>
            </form>
          </div>

          {/* Map & Store Locations */}
          <div className="lg:w-1/2">
            <h2 className="text-2xl font-bold text-black mb-8 uppercase tracking-wide border-l-4 border-[#D4AF37] pl-4">Vị Trí Cửa Hàng</h2>
            <div className="mb-8 overflow-hidden bg-gray-200 border border-gray-300 h-64 grayscale hover:grayscale-0 transition-all duration-500">
              {/* Placeholder for map - in a real application, you'd embed Google Maps or similar */}
              <img 
                src="https://cdn2.fptshop.com.vn/unsafe/Uploads/images/tin-tuc/155102/Originals/ve-ban-do-tren-google-maps-11.jpg" 
                alt="Store Map" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-6">
              {storeLocations.map((location, index) => (
                <div key={index} className="bg-white p-6 border-l-2 border-gray-200 hover:border-[#D4AF37] transition-all duration-300">
                  <h3 className="font-bold text-black text-sm uppercase tracking-wide mb-3">{location.name}</h3>
                  <div className="text-sm text-gray-500 font-light space-y-2">
                    <p><strong className="text-black font-medium">Địa chỉ:</strong> {location.address}</p>
                    <p><strong className="text-black font-medium">Điện thoại:</strong> {location.phone}</p>
                    <p><strong className="text-black font-medium">Giờ mở cửa:</strong> {location.hours}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-black py-20 text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-white mb-16 uppercase tracking-widest">
            Câu Hỏi Thường Gặp
          </h2>
          <div className="max-w-4xl mx-auto">
            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-[#111] p-8 border border-gray-800 hover:border-[#D4AF37] transition-all duration-300">
                  <h3 className="text-lg font-bold mb-3 uppercase tracking-wide text-white">{faq.question}</h3>
                  <p className="text-gray-400 font-light leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-12">
              <a 
                href="/faq" 
                className="text-[#D4AF37] text-sm font-bold uppercase tracking-widest border-b border-[#D4AF37] pb-1 hover:text-white hover:border-white transition-all"
              >
                Xem tất cả câu hỏi thường gặp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Social Media Section */}
      <section className="container mx-auto px-4 py-20 text-center bg-white">
        <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-wide">
          Kết Nối Với Chúng Tôi
        </h2>
        <div className="w-16 h-1 bg-black mx-auto mb-8"></div>
        <p className="text-gray-500 max-w-2xl mx-auto mb-10 font-light">
          Theo dõi chúng tôi trên các nền tảng mạng xã hội để cập nhật xu hướng mới nhất, khuyến mãi đặc biệt và các sự kiện sắp tới.
        </p>
        <div className="flex justify-center gap-6">
          <a 
            href="https://facebook.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-black border border-black p-4 rounded-full hover:bg-black hover:text-white transition-all duration-300"
          >
            <FaFacebookF size={20} />
          </a>
          <a 
            href="https://instagram.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-black border border-black p-4 rounded-full hover:bg-black hover:text-white transition-all duration-300"
          >
            <FaInstagram size={20} />
          </a>
          <a 
            href="https://tiktok.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-black border border-black p-4 rounded-full hover:bg-black hover:text-white transition-all duration-300"
          >
            <FaTiktok size={20} />
          </a>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="bg-gray-100 py-20 border-t border-gray-200">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6 text-black uppercase tracking-widest">
              Đăng Ký Nhận Bản Tin
            </h2>
            <p className="text-gray-600 mb-10 font-light">
              Đăng ký để nhận thông tin về các bộ sưu tập mới, khuyến mãi đặc biệt và các sự kiện độc quyền.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-0 max-w-lg mx-auto border border-black">
              <input 
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Email của bạn"
                className="flex-grow py-4 px-6 text-gray-800 bg-white focus:outline-none text-sm placeholder:text-gray-400 font-light"
                required
              />
              <button 
                type="submit"
                className="bg-black text-white py-4 px-8 font-bold uppercase text-xs tracking-widest hover:bg-[#333] transition-colors flex items-center justify-center gap-2"
              >
                <span>Đăng Ký</span>
                <FaPaperPlane size={12} />
              </button>
            </form>
            {newsletterError && <p className="text-red-500 mt-4 text-sm">{newsletterError}</p>}
            {newsletterSuccess && <p className="text-green-600 mt-4 text-sm">{newsletterSuccess}</p>}
            <p className="text-gray-400 text-xs mt-6 italic">
              Chúng tôi tôn trọng quyền riêng tư của bạn và cam kết không chia sẻ thông tin với bên thứ ba.
            </p>
          </div>
        </div>
      </section>

      {/* Support Channels */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-2xl font-bold text-center text-black mb-16 uppercase tracking-wide">
          Kênh Hỗ Trợ Khác
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="bg-white p-10 border border-gray-200 text-center hover:shadow-xl transition-all duration-300 group">
            <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#D4AF37] transition-colors">
              <FaPhone className="text-xl" />
            </div>
            <h3 className="text-lg font-bold mb-4 uppercase tracking-wide text-black">Hotline</h3>
            <p className="text-gray-500 mb-6 font-light text-sm">Gọi ngay để được tư vấn nhanh chóng</p>
            <a href="tel:1900123456" className="text-2xl font-bold text-black hover:text-[#D4AF37] transition-colors block mb-2">
              1900 123 456
            </a>
            <p className="text-gray-400 text-xs mt-2 uppercase tracking-wide">8:00 - 22:00 (Thứ 2 - Chủ nhật)</p>
          </div>
          
          <div className="bg-white p-10 border border-gray-200 text-center hover:shadow-xl transition-all duration-300 group">
            <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#D4AF37] transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold mb-4 uppercase tracking-wide text-black">Live Chat</h3>
            <p className="text-gray-500 mb-6 font-light text-sm">Chat trực tiếp với nhân viên tư vấn</p>
            <button className="bg-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-[#333] transition-colors">
              Bắt đầu Chat
            </button>
            <p className="text-gray-400 text-xs mt-4 italic">Phản hồi trong vòng 5 phút</p>
          </div>
          
          <div className="bg-white p-10 border border-gray-200 text-center hover:shadow-xl transition-all duration-300 group">
            <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#D4AF37] transition-colors">
              <FaEnvelope className="text-xl" />
            </div>
            <h3 className="text-lg font-bold mb-4 uppercase tracking-wide text-black">Email</h3>
            <p className="text-gray-500 mb-6 font-light text-sm">Gửi yêu cầu hỗ trợ qua email</p>
            <a href="mailto:support@thoitrangxyz.com" className="text-black font-medium hover:text-[#D4AF37] transition-colors border-b border-black hover:border-[#D4AF37] pb-1">
              support@thoitrangxyz.com
            </a>
            <p className="text-gray-400 text-xs mt-4 italic">Phản hồi trong vòng 24h</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
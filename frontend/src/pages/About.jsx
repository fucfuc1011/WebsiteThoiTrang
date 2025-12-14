import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { FaCheckCircle, FaHistory, FaMedal, FaUsers } from 'react-icons/fa';
import { getPosts } from '../services/api';
import { Link } from 'react-router-dom';

// Import ảnh banner từ assets
import aboutBanner from '../assets/images/banner/about-banner.jpg';
import teamMember1 from '../assets/images/team/member1.jpg';
import teamMember2 from '../assets/images/team/member2.jpg';
import teamMember3 from '../assets/images/team/member3.jpg';

// Định nghĩa base URL của backend
const BACKEND_BASE_URL = 'http://localhost:5000';

const About = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await getPosts();
        console.log('[About] Dữ liệu bài viết nhận được:', response.data.posts);
        setPosts(response.data.posts || []);
      } catch (error) {
        console.error('Lỗi khi lấy bài viết:', error);
      }
    };
    fetchPosts();
  }, []);

  // Dữ liệu cho các giá trị cốt lõi
  const coreValues = [  
    {
      icon: <FaCheckCircle className="text-[#D4AF37] text-3xl mb-4" />,
      title: 'Chất Lượng',
      description: 'Cam kết mang đến những sản phẩm chất lượng cao với vải và đường may tỉ mỉ.'
    },
    {
      icon: <FaUsers className="text-[#D4AF37] text-3xl mb-4" />,
      title: 'Khách Hàng',
      description: 'Lấy khách hàng làm trung tâm, mang đến trải nghiệm mua sắm tuyệt vời.'
    },
    {
      icon: <FaMedal className="text-[#D4AF37] text-3xl mb-4" />,
      title: 'Uy Tín',
      description: 'Xây dựng thương hiệu dựa trên sự minh bạch và tin cậy.'
    },
    {
      icon: <FaHistory className="text-[#D4AF37] text-3xl mb-4" />,
      title: 'Đổi Mới',
      description: 'Không ngừng cập nhật xu hướng và đổi mới sản phẩm.'
    }
  ];

  // Dữ liệu cho đội ngũ
  const teamMembers = [
    {
      image: teamMember1,
      name: 'Phan Mạnh Tân',
      position: 'Giám đốc Sáng tạo',
      bio: 'Với hơn 10 năm kinh nghiệm trong ngành thời trang.'
    },
    {
      image: teamMember2,
      name: 'Phạm Thành Phúc',
      position: 'Quản lý Sản phẩm',
      bio: 'Chuyên gia trong lĩnh vực chất liệu và thiết kế bền vững.'
    },
    {
      image: teamMember3,
      name: 'Lê Doãn Đạt',
      position: 'Giám đốc Marketing',
      bio: 'Sáng tạo chiến lược xây dựng thương hiệu hiệu quả.'
    }
  ];

  return (
    <div className="font-sans">
      <Helmet>
        <title>Giới Thiệu - Thời Trang XYZ</title>
        <meta name="description" content="Tìm hiểu thêm về Thời Trang XYZ - Thương hiệu thời trang hàng đầu tại Việt Nam với các sản phẩm chất lượng và thiết kế độc đáo." />
      </Helmet>

      {/* Hero Section */}
      <div className="relative mb-16">
        <div className="h-[500px]">
          <img
            src={aboutBanner}
            alt="About Banner"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/60"></div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-8 md:px-16 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-6 uppercase tracking-widest drop-shadow-lg">
            Về Chúng Tôi
          </h1>
          <p className="text-lg md:text-xl text-gray-200 max-w-2xl mb-10 font-light tracking-wide">
            Khám phá câu chuyện và sứ mệnh của <span className="text-[#D4AF37] font-semibold">Thời Trang XYZ</span> - Nơi phong cách gặp gỡ chất lượng
          </p>
          <a
            href="#story"
            className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-black transition-all duration-300 px-8 py-3 uppercase text-sm font-bold tracking-widest"
          >
            Khám Phá Ngay
          </a>
        </div>
      </div>

      {/* Our Story Section */}
      <section id="story" className="container mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row gap-16 items-center">
          <div className="md:w-1/2">
            <h2 className="text-3xl font-bold text-black mb-8 uppercase tracking-wide border-l-4 border-[#D4AF37] pl-4">
              Câu Chuyện Của Chúng Tôi
            </h2>
            <div className="space-y-6 text-gray-600 leading-relaxed text-lg font-light">
              <p>
                Thời Trang XYZ được thành lập vào năm 2023 bởi một nhóm những người đam mê thời trang với mong muốn mang đến những sản phẩm chất lượng cao nhưng vẫn có giá thành hợp lý cho người tiêu dùng Việt Nam.
              </p>
              <p>
                Từ một cửa hàng nhỏ tại Hà Nội, chúng tôi đã nhanh chóng phát triển và mở rộng hệ thống cửa hàng trên toàn quốc, trở thành điểm đến yêu thích của những tín đồ thời trang.
              </p>
              <p>
                Tại Thời Trang XYZ, chúng tôi không chỉ đơn thuần cung cấp quần áo mà còn mang đến phong cách sống, tự tin và sự thoải mái cho khách hàng. Mỗi thiết kế đều được chăm chút tỉ mỉ, từ khâu chọn chất liệu đến thiết kế và sản xuất.
              </p>
            </div>
            <div className="mt-12 flex gap-12 border-t border-gray-200 pt-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-black mb-2">5+</div>
                <div className="text-gray-500 uppercase text-xs tracking-wider">Cửa hàng</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-black mb-2">10K+</div>
                <div className="text-gray-500 uppercase text-xs tracking-wider">Khách hàng</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-black mb-2">500+</div>
                <div className="text-gray-500 uppercase text-xs tracking-wider">Sản phẩm</div>
              </div>
            </div>
          </div>
          <div className="md:w-1/2 grid grid-cols-2 gap-4">
            <div className="rounded-none overflow-hidden h-72">
              <img
                src="https://mensfolio.vn/wp-content/uploads/2025/02/lv-1.png"
                alt="Sản phẩm tiêu biểu"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 grayscale hover:grayscale-0"
              />
            </div>
            <div className="rounded-none overflow-hidden h-72 mt-12">
              <img
                src="https://mensfolio.vn/wp-content/uploads/2025/02/lv-1.png"
                alt="Sản phẩm tiêu biểu"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 grayscale hover:grayscale-0"
              />
            </div>
            <div className="rounded-none overflow-hidden h-72 -mt-12">
              <img
                src="https://azpos.vn/wp-content/uploads/2021/06/mo-cua-hang-quan-ao.png"
                alt="Quá trình sản xuất"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 grayscale hover:grayscale-0"
              />
            </div>
            <div className="rounded-none overflow-hidden h-72 mt-12">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/a/a6/Carolina_Herrera_AW14_12.jpg"
                alt="Đội ngũ thiết kế"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 grayscale hover:grayscale-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="bg-black py-20 text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-white mb-16 uppercase tracking-widest">
            Giá Trị Cốt Lõi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {coreValues.map((value, index) => (
              <div key={index} className="bg-[#111] p-8 rounded-none border border-gray-800 text-center hover:border-[#D4AF37] transition-all duration-300 group">
                <div className="flex justify-center transform group-hover:scale-110 transition-transform duration-300">{value.icon}</div>
                <h3 className="text-xl font-bold mb-4 uppercase tracking-wide text-white group-hover:text-[#D4AF37] transition-colors">{value.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-black mb-16 uppercase tracking-widest">
          Đội Ngũ Của Chúng Tôi
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {teamMembers.map((member, index) => (
            <div key={index} className="bg-white rounded-none overflow-hidden shadow-sm hover:shadow-xl transition-shadow group">
              <div className="h-80 overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                />
              </div>
              <div className="p-8 text-center border border-t-0 border-gray-100">
                <h3 className="text-xl font-bold mb-2 uppercase tracking-wide text-black">{member.name}</h3>
                <p className="text-[#D4AF37] font-medium mb-4 text-xs uppercase tracking-widest">{member.position}</p>
                <p className="text-gray-500 font-light text-sm italic">"{member.bio}"</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Blog Section */}
      <section className="container mx-auto px-4 py-16 bg-gray-50">
        <h2 className="text-3xl font-bold text-center text-black mb-16 uppercase tracking-widest">
          Blog Thời Trang
        </h2>
        {posts.length === 0 ? (
          <p className="text-center text-gray-500 italic">Chưa có bài viết nào.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <div key={post.id} className="bg-white rounded-none shadow-sm hover:shadow-md transition-all border border-gray-100 group">
                <div className="overflow-hidden h-56 relative">
                    {post.image ? (
                    <img
                        src={`${BACKEND_BASE_URL}${post.image}`}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/150'; // Fallback image
                        console.error(`[About] Lỗi tải hình ảnh: ${post.image}`);
                        }}
                    />
                    ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <p className="text-gray-500 uppercase text-xs tracking-widest">Không có hình ảnh</p>
                    </div>
                    )}
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
                </div>
                
                <div className="p-6">
                    <div className="text-xs text-gray-400 mb-3 flex justify-between uppercase tracking-wider">
                        <span>{post.author}</span>
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-lg font-bold mb-3 uppercase tracking-wide text-black group-hover:text-[#D4AF37] transition-colors line-clamp-2">{post.title}</h3>
                    <p className="text-gray-600 mb-6 line-clamp-3 text-sm font-light">{post.content}</p>
                    <Link
                    to={`/bai-viet/${post.id}`}
                    className="text-black text-sm font-bold uppercase tracking-widest border-b-2 border-transparent hover:border-[#D4AF37] pb-1 transition-all"
                    >
                    Đọc tiếp
                    </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Vision & Mission */}
      <section className="bg-black text-white py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-16">
            <div className="md:w-1/2">
              <h3 className="text-2xl font-bold mb-6 uppercase tracking-widest text-[#D4AF37]">Tầm Nhìn</h3>
              <p className="mb-4 text-gray-300 font-light leading-relaxed">
                Trở thành thương hiệu thời trang hàng đầu Việt Nam, đi đầu trong việc kết hợp giữa thời trang và tính bền vững.
              </p>
              <p className="text-gray-300 font-light leading-relaxed">
                Chúng tôi hướng tới việc mở rộng thị trường ra khu vực Đông Nam Á và tạo dựng hình ảnh thời trang Việt Nam chất lượng cao.
              </p>
            </div>
            <div className="md:w-1/2">
              <h3 className="text-2xl font-bold mb-6 uppercase tracking-widest text-[#D4AF37]">Sứ Mệnh</h3>
              <p className="mb-4 text-gray-300 font-light leading-relaxed">
                Cung cấp các sản phẩm thời trang chất lượng, phù hợp với văn hóa và thị hiếu người Việt Nam.
              </p>
              <p className="text-gray-300 font-light leading-relaxed">
                Xây dựng một cộng đồng thời trang có ý thức về môi trường và xã hội, đồng thời tạo cơ hội việc làm cho người lao động địa phương.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-black mb-6 uppercase tracking-widest">
          Sẵn Sàng Trải Nghiệm?
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10 font-light">
          Ghé thăm cửa hàng của chúng tôi hoặc khám phá bộ sưu tập trực tuyến để tìm kiếm phong cách riêng của bạn.
        </p>
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          <a
            href="/products"
            className="bg-black text-white hover:bg-[#333] transition-all px-10 py-4 font-bold uppercase tracking-widest text-sm shadow-lg hover:shadow-xl"
          >
            Khám Phá Bộ Sưu Tập
          </a>
          <a
            href="/contact"
            className="bg-white text-black border border-black hover:bg-black hover:text-white transition-all px-10 py-4 font-bold uppercase tracking-widest text-sm shadow-sm"
          >
            Liên Hệ Với Chúng Tôi
          </a>
        </div>
      </section>
    </div>
  );
};

export default About;
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';
import { Helmet } from 'react-helmet-async';
import { Mail, Lock, User, Shield, AlertCircle, ArrowRight } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu và xác nhận mật khẩu không khớp.');
      return;
    }

    try {
      await register(
        formData.username,
        formData.email,
        formData.password,
        formData.role
      );

      toast.success('Đăng ký thành công!', {
        position: 'top-center',
        autoClose: 2000,
        onClose: () => navigate('/dang-nhap'),
      });
    } catch (err) {
      setError('Lỗi khi đăng ký. Vui lòng thử lại.');
      console.error('Lỗi đăng ký:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white font-sans py-12">
      <Helmet>
        <title>Đăng Ký - Thời Trang XYZ</title>
      </Helmet>
      <ToastContainer />
      <div className="w-full max-w-md p-10 bg-white border border-gray-200 shadow-2xl relative">
        {/* Luxury Top Accent */}
        <div className="absolute top-0 left-0 w-full h-1 bg-black"></div>

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-black uppercase tracking-[4px] mb-2">Đăng Ký</h1>
          <p className="text-xs text-gray-400 uppercase tracking-widest">Tạo tài khoản thành viên mới</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username */}
          <div className="space-y-1">
            <label htmlFor="username" className="block text-xs font-bold text-gray-900 uppercase tracking-wide">
              Tên Người Dùng
            </label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none transition-colors group-focus-within:text-black">
                <User className="h-5 w-5 text-gray-400 group-focus-within:text-black" aria-hidden="true" strokeWidth={1.5} />
              </span>
              <input
                type="text"
                name="username"
                id="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border-b border-gray-300 focus:border-black bg-transparent outline-none transition-all placeholder:text-gray-300 text-sm"
                placeholder="Nguyễn Văn A"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label htmlFor="email" className="block text-xs font-bold text-gray-900 uppercase tracking-wide">
              Email
            </label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none transition-colors group-focus-within:text-black">
                <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-black" aria-hidden="true" strokeWidth={1.5} />
              </span>
              <input
                type="email"
                name="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border-b border-gray-300 focus:border-black bg-transparent outline-none transition-all placeholder:text-gray-300 text-sm"
                placeholder="name@example.com"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label htmlFor="password" class="block text-xs font-bold text-gray-900 uppercase tracking-wide">
              Mật Khẩu
            </label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none transition-colors group-focus-within:text-black">
                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-black" aria-hidden="true" strokeWidth={1.5} />
              </span>
              <input
                type="password"
                name="password"
                id="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border-b border-gray-300 focus:border-black bg-transparent outline-none transition-all placeholder:text-gray-300 text-sm"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <label htmlFor="confirmPassword" class="block text-xs font-bold text-gray-900 uppercase tracking-wide">
              Nhập Lại Mật Khẩu
            </label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none transition-colors group-focus-within:text-black">
                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-black" aria-hidden="true" strokeWidth={1.5} />
              </span>
              <input
                type="password"
                name="confirmPassword"
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border-b border-gray-300 focus:border-black bg-transparent outline-none transition-all placeholder:text-gray-300 text-sm"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {/* Role */}
          <div className="space-y-1">
            <label htmlFor="role" className="block text-xs font-bold text-gray-900 uppercase tracking-wide">
              Vai Trò
            </label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none transition-colors group-focus-within:text-black">
                <Shield className="h-5 w-5 text-gray-400 group-focus-within:text-black" aria-hidden="true" strokeWidth={1.5} />
              </span>
              <select
                name="role"
                id="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border-b border-gray-300 focus:border-black bg-transparent outline-none transition-all text-sm appearance-none cursor-pointer"
                required
              >
                <option value="user">Người Dùng</option>
                <option value="admin">Quản Trị Viên</option>
              </select>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center bg-red-50 text-red-600 px-4 py-3 text-xs font-medium border-l-2 border-red-600" role="alert">
              <AlertCircle className="h-4 w-4 mr-2" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-black text-white py-4 mt-6 font-bold uppercase text-xs tracking-[2px] hover:bg-[#333] transition-all flex items-center justify-center gap-2 group shadow-lg"
          >
            Đăng Ký <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        {/* Link to login */}
        <div className="mt-10 text-center border-t border-gray-100 pt-6">
          <p className="text-sm text-gray-500 font-light">
            Đã có tài khoản?{' '}
            <Link to="/dang-nhap" className="text-black font-bold hover:text-[#D4AF37] uppercase text-xs tracking-wide border-b border-black pb-0.5 hover:border-[#D4AF37] transition-all ml-1">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
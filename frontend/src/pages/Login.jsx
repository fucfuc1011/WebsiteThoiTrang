import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { login } from '../services/api';
import { Helmet } from 'react-helmet-async';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import TwoFactorAuth from './admin/TwoFactorAuth'; 

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login: loginUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [tempUserId, setTempUserId] = useState(null);
  const [tempUsername, setTempUsername] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login(formData.email, formData.password);
      
      // Kiểm tra xem có yêu cầu xác thực hai lớp không
      if (response.data.requireTwoFactor) {
        setTwoFactorRequired(true);
        setTempUserId(response.data.userId);
        setTempUsername(response.data.username);
        return;
      }
      
      loginUser(response.data);
      
      // Điều hướng dựa trên vai trò
      if (response.data.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      if (err.response?.data?.is_locked) {
        const lockedUntil = new Date(err.response.data.locked_until);
        const now = new Date();
        const diffTime = lockedUntil - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
        const lockedMessage = diffDays > 0 
          ? `Tài khoản của bạn đã bị khóa trong vòng ${diffDays} ngày.`
          : `Tài khoản của bạn đã bị khóa trong vòng ${diffHours} giờ.`;
        setError(lockedMessage);
      } else {
        setError('Email hoặc mật khẩu không đúng');
      }
      console.error('Lỗi đăng nhập:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const token = credentialResponse.credential;
      const response = await fetch('http://localhost:5000/api/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();
      if (response.ok) {
        // Kiểm tra xem có cần xác thực hai lớp cho tài khoản admin không
        if (data.requireTwoFactor) {
          setTwoFactorRequired(true);
          setTempUserId(data.userId);
          setTempUsername(data.username);
          return;
        }
        
        loginUser(data);
        
        // Điều hướng dựa trên vai trò
        if (data.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        throw new Error(data.message || 'Đăng nhập Google thất bại');
      }
    } catch (err) {
      setError(err.message);
      console.error('[Login] Lỗi đăng nhập Google:', err);
    }
  };

  const handleGoogleError = () => {
    setError('Đăng nhập bằng Google thất bại');
  };

  const triggerGoogleLogin = () => {
    const googleLoginButton = document.querySelector('.google-login-button div[role="button"]');
    if (googleLoginButton) {
      googleLoginButton.click();
    }
  };

  // Hiển thị màn hình xác thực hai lớp nếu cần
  if (twoFactorRequired) {
    return <TwoFactorAuth userId={tempUserId} username={tempUsername} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white font-sans">
      <Helmet>
        <title>Đăng Nhập - Thời Trang XYZ</title>
      </Helmet>
      
      <div className="w-full max-w-md p-10 bg-white border border-gray-200 shadow-2xl relative">
        {/* Luxury Top Accent */}
        <div className="absolute top-0 left-0 w-full h-1 bg-black"></div>
        
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-black uppercase tracking-[4px] mb-2">Đăng Nhập</h1>
          <p className="text-xs text-gray-400 uppercase tracking-widest">Chào mừng bạn quay lại</p>
        </div>
        
        <div className="mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                Email
              </label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none transition-colors group-focus-within:text-black">
                  <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-black" strokeWidth={1.5} />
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
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" class="block text-xs font-bold text-gray-900 uppercase tracking-wide">
                    Mật Khẩu
                </label>
                <Link to="/quen-mat-khau" className="text-[10px] font-bold text-gray-400 hover:text-black uppercase tracking-wide transition-colors">
                    Quên mật khẩu?
                </Link>
              </div>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none transition-colors group-focus-within:text-black">
                  <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-black" strokeWidth={1.5} />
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

            {error && (
              <div className="flex items-center bg-red-50 text-red-600 px-4 py-3 text-xs font-medium border-l-2 border-red-600" role="alert">
                <AlertCircle className="h-4 w-4 mr-2" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-black text-white py-4 mt-6 font-bold uppercase text-xs tracking-[2px] hover:bg-[#333] transition-all flex items-center justify-center gap-2 group shadow-lg"
            >
              Đăng Nhập <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
          
          <div className="relative flex items-center justify-center my-8">
            <div className="border-t border-gray-200 w-full"></div>
            <div className="px-3 bg-white text-[10px] text-gray-400 uppercase tracking-widest whitespace-nowrap">Hoặc tiếp tục với</div>
            <div className="border-t border-gray-200 w-full"></div>
          </div>
        </div>

        <div className="mb-8">
          <button
            type="button"
            onClick={triggerGoogleLogin}
            className="w-full flex items-center justify-center bg-white border border-gray-300 py-3 text-gray-600 hover:border-black hover:text-black transition-all group"
          >
            <div className="h-5 w-5 mr-3 grayscale group-hover:grayscale-0 transition-all">
              <GoogleIcon />
            </div>
            <span className="text-xs font-bold uppercase tracking-wide">Google</span>
          </button>
        </div>
        
        <div className="hidden google-login-button">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            text="signin_with"
            shape="rectangular"
            width="100%"
          />
        </div>
        
        <div className="mt-8 text-center border-t border-gray-100 pt-6">
          <p className="text-sm text-gray-500 font-light">
            Chưa có tài khoản?{' '}
            <Link to="/dang-ky" className="text-black font-bold hover:text-[#D4AF37] uppercase text-xs tracking-wide border-b border-black pb-0.5 hover:border-[#D4AF37] transition-all ml-1">
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
    <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
      <path
        fill="#4285F4"
        d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z"
      />
      <path
        fill="#34A853"
        d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z"
      />
      <path
        fill="#FBBC05"
        d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z"
      />
      <path
        fill="#EA4335"
        d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z"
      />
    </g>
  </svg>
);

export default Login;
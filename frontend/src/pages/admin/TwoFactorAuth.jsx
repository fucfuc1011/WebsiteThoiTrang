import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { AlertCircle, Lock, ArrowRight } from 'lucide-react';

const TwoFactorAuth = ({ userId, username }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login: loginUser } = useContext(AuthContext);
  const navigate = useNavigate();

  console.log('DEBUG 2FA → userId:', userId, 'username:', username);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!code) {
      setError('Vui lòng nhập mã xác thực');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/2fa/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, token: code }),
      });

      const data = await response.json();

      if (response.ok) {
        loginUser(data);
        navigate('/admin');
      } else {
        setError(data.message || 'Mã xác thực không đúng');
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ');
      console.error('Lỗi xác thực 2FA:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white p-10 rounded-xl shadow-2xl border-t-4 border-[#D4AF37] max-w-md w-full">
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mb-4 shadow-lg">
             <Lock className="w-8 h-8 text-[#D4AF37]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-widest text-center">Xác thực hai lớp</h1>
          <p className="text-gray-500 text-sm mt-2 text-center">Bảo mật tài khoản quản trị viên</p>
        </div>

        <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mb-6 text-center">
            <p className="text-blue-800 text-sm">
            Vui lòng nhập mã 6 số từ ứng dụng <span className="font-bold">Google Authenticator</span>.
            </p>
        </div>

        {error && (
          <div className="flex items-center bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-lg mb-6" role="alert">
            <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="code" className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
              Mã xác thực (OTP)
            </label>
            <input
              type="text"
              id="code"
              name="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000 000"
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-center text-2xl tracking-[0.5em] font-mono font-bold"
              pattern="[0-9]*"
              maxLength="6"
              autoFocus
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white px-6 py-4 rounded-lg hover:bg-gray-900 transition-all duration-300 font-bold uppercase tracking-widest text-sm shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group"
          >
            {loading ? (
                <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Đang xử lý...
                </>
            ) : (
                <>
                    Xác thực đăng nhập <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-gray-100 pt-6">
          <p className="text-sm text-gray-500">
            Đang đăng nhập: <span className="font-bold text-black">{username}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TwoFactorAuth;
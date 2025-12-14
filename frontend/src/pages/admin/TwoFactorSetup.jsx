import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { AuthContext } from '../../context/AuthContext';
import { AlertCircle, CheckCircle, Lock, Shield, Smartphone } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const TwoFactorSetup = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [secretKey, setSecretKey] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isEnabled, setIsEnabled] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Kiểm tra xem người dùng có quyền admin không
    if (!user || user.role !== 'admin') {
      navigate('/admin');
      return;
    }

    // Kiểm tra trạng thái 2FA
    checkTwoFactorStatus();
  }, [user, navigate]);

  const checkTwoFactorStatus = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/2fa/status', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      setIsEnabled(data.enabled);
      
      if (!data.enabled) {
        await setupTwoFactor();
      }
    } catch (err) {
      setError('Không thể kiểm tra trạng thái 2FA');
      console.error('Lỗi kiểm tra trạng thái 2FA:', err);
    } finally {
      setLoading(false);
    }
  };

  const setupTwoFactor = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/2fa/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      setSecretKey(data.secret);
      
      // Thay vì sử dụng URL từ server, tạo URL OTP Auth ngắn hơn
      if (data.secret && user) {
        // Tạo URL OTP Auth tối giản
        const otpauth = `otpauth://totp/XYZ_Admin:${user.username || 'admin'}?secret=${data.secret}&issuer=XYZ_Fashion`;
        setQrCodeUrl(otpauth);
      }
    } catch (err) {
      setError('Không thể thiết lập 2FA');
      console.error('Lỗi thiết lập 2FA:', err);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!verificationCode) {
      setError('Vui lòng nhập mã xác thực');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/2fa/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ token: verificationCode })
      });

      const data = await response.json();
      
      if (response.ok) {
        setIsEnabled(true);
        setSuccess('Xác thực hai lớp đã được kích hoạt thành công!');
        setVerificationCode('');
      } else {
        setError(data.message || 'Mã xác thực không đúng');
      }
    } catch (err) {
      setError('Lỗi khi xác minh mã');
      console.error('Lỗi xác minh 2FA:', err);
    }
  };

  const handleDisable = async () => {
    try {
      const verificationInput = prompt('Nhập mã xác thực từ ứng dụng Google Authenticator để vô hiệu hóa 2FA:');
      
      if (!verificationInput) return;

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/2fa/disable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ token: verificationInput })
      });

      const data = await response.json();
      
      if (response.ok) {
        setIsEnabled(false);
        setSuccess('Đã vô hiệu hóa xác thực hai lớp');
        // Thiết lập lại 2FA
        await setupTwoFactor();
      } else {
        setError(data.message || 'Không thể vô hiệu hóa 2FA');
      }
    } catch (err) {
      setError('Lỗi khi vô hiệu hóa 2FA');
      console.error('Lỗi vô hiệu hóa 2FA:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 bg-gray-50 min-h-screen flex items-center justify-center">
      <Helmet>
        <title>Thiết Lập Bảo Mật 2FA - Admin XYZ</title>
      </Helmet>
      
      <div className="max-w-lg w-full bg-white rounded-xl shadow-2xl p-8 border-t-4 border-[#D4AF37]">
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mb-4 shadow-lg">
             <Shield className="w-8 h-8 text-[#D4AF37]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-widest text-center">Bảo Mật Tài Khoản</h1>
          <p className="text-gray-500 text-sm mt-2 uppercase tracking-wide font-medium">Xác thực hai lớp (2FA)</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 p-4 mb-6 rounded-lg flex items-start" role="alert">
            <AlertCircle className="h-5 w-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 text-sm font-medium">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-100 p-4 mb-6 rounded-lg flex items-start" role="alert">
            <CheckCircle className="h-5 w-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
            <p className="text-green-700 text-sm font-medium">{success}</p>
          </div>
        )}

        {isEnabled ? (
          <div className="text-center">
            <div className="p-8 mb-6 bg-green-50 border border-green-100 rounded-xl">
              <div className="flex justify-center mb-4">
                <div className="bg-white p-3 rounded-full shadow-sm">
                    <CheckCircle className="h-10 w-10 text-green-600" />
                </div>
              </div>
              <h2 className="text-lg font-bold text-green-800 mb-2 uppercase tracking-wide">Đã Bảo Vệ</h2>
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                Tài khoản của bạn hiện đang được bảo vệ bằng xác thực hai lớp. Mỗi khi đăng nhập, hệ thống sẽ yêu cầu mã từ ứng dụng Google Authenticator.
              </p>
              <button
                onClick={handleDisable}
                className="bg-white border border-red-200 text-red-600 py-2.5 px-6 rounded-lg hover:bg-red-50 hover:border-red-300 transition-all text-xs font-bold uppercase tracking-wide shadow-sm"
              >
                Vô hiệu hóa 2FA
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-8 bg-blue-50 p-6 rounded-xl border border-blue-100">
              <div className="flex items-center gap-3 mb-4">
                <Smartphone className="text-blue-600" size={24} />
                <h3 className="text-blue-800 font-bold uppercase text-xs tracking-widest">Hướng dẫn kích hoạt</h3>
              </div>
              <ol className="list-decimal pl-5 text-blue-900 space-y-3 text-sm font-medium">
                <li>Tải ứng dụng <span className="font-bold">Google Authenticator</span> trên điện thoại.</li>
                <li>Quét mã QR bên dưới hoặc nhập mã khóa thủ công.</li>
                <li>Nhập mã xác thực 6 số từ ứng dụng để hoàn tất.</li>
              </ol>
            </div>

            <div className="border border-gray-200 rounded-xl p-6 mb-8 bg-white shadow-sm">
              <div className="flex flex-col items-center justify-center">
                <h3 className="font-bold text-gray-900 mb-6 uppercase text-xs tracking-wide">Quét mã QR</h3>
                {qrCodeUrl && (
                  <div className="bg-white p-4 border border-gray-100 rounded-xl shadow-inner mb-6">
                    <QRCodeSVG 
                      value={qrCodeUrl} 
                      size={180} 
                      level="H"
                      includeMargin={true}
                    />
                  </div>
                )}
                <div className="w-full text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Lock size={14} className="text-gray-400"/>
                    <h3 className="font-bold text-gray-500 uppercase text-[10px] tracking-widest">Mã thiết lập thủ công</h3>
                  </div>
                  <div className="bg-gray-100 py-3 px-4 rounded-lg text-center font-mono font-bold text-gray-800 tracking-wider break-all border border-gray-200 text-sm select-all">
                    {secretKey}
                  </div>
                  <p className="text-xs text-gray-400 mt-2 italic">
                    * Lưu mã này ở nơi an toàn để khôi phục khi mất thiết bị.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleVerify} className="mb-2">
              <div className="mb-6">
                <label htmlFor="verificationCode" className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                  Nhập mã xác thực
                </label>
                <input
                  type="text"
                  id="verificationCode"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="000 000"
                  className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-center text-xl font-mono tracking-[0.5em] font-bold"
                  pattern="[0-9]*"
                  maxLength="6"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-black text-white px-6 py-4 rounded-lg hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-all duration-300 font-bold uppercase tracking-widest text-sm shadow-lg"
              >
                Xác minh & Kích hoạt
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default TwoFactorSetup;
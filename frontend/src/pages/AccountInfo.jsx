import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { changePassword } from '../services/api'; // Import hàm changePassword
import { toast } from 'react-toastify';
import { X, User, Mail, Phone, Calendar, Lock, ChevronRight, Save, ChevronLeft } from 'lucide-react';

const AccountInfo = () => {
  const { user, updateUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isEditMode, setIsEditMode] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone_number: '',
  });
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/dang-nhap');
    } else {
      setFormData({
        username: user.username || '',
        email: user.email || '',
        phone_number: user.phone_number || '',
      });
    }
  }, [user, navigate]);

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Cập nhật thất bại');
      }
      await updateUser();
      toast.success('Cập nhật thông tin thành công!');
      setIsEditMode(false);
    } catch (err) {
      console.error('Lỗi cập nhật thông tin:', err.message);
      toast.error(err.message || 'Cập nhật thất bại!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      toast.error('Vui lòng nhập đầy đủ mật khẩu cũ và mới');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu mới và xác nhận mật khẩu không khớp');
      return;
    }

    setIsLoading(true);
    try {
      await changePassword(oldPassword, newPassword); // Sử dụng hàm changePassword từ api.js
      toast.success('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsPasswordModalOpen(false);
      logout();
      navigate('/dang-nhap');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi đổi mật khẩu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-48 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-32"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 min-h-screen bg-gray-50 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-black rounded-none shadow-xl p-10 border-b-4 border-[#D4AF37]">
          <h1 className="text-3xl md:text-4xl font-bold text-white flex items-center uppercase tracking-widest">
            <User size={36} className="mr-4 text-[#D4AF37]" />
            Thông Tin Tài Khoản
          </h1>
          <p className="text-gray-400 mt-2 text-sm uppercase tracking-wide pl-14">Quản lý hồ sơ và bảo mật cá nhân</p>
        </div>

        <div className="bg-white rounded-none shadow-lg p-10 border border-t-0 border-gray-200">
          {/* Thông tin cá nhân */}
          <div className="mb-12">
            <div className="flex items-center mb-8 border-b border-gray-100 pb-4">
              <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center mr-4">
                <User size={24} className="text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide">Hồ sơ cá nhân</h2>
              {!isEditMode && (
                <button
                  onClick={() => setIsEditMode(true)}
                  className="ml-auto bg-white border border-black text-black px-6 py-2 hover:bg-black hover:text-white transition duration-300 flex items-center text-xs font-bold uppercase tracking-widest"
                >
                  Chỉnh sửa
                  <ChevronRight className="ml-2" size={16} />
                </button>
              )}
            </div>

            <form onSubmit={handleSaveChanges} className="space-y-8 text-gray-800">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center py-2 border-b border-dashed border-gray-200">
                <div className="flex items-center text-gray-500 font-bold uppercase text-xs tracking-wider">
                  <User size={16} className="text-black mr-3" />
                  <span>Tên người dùng</span>
                </div>
                <div className="md:col-span-2">
                  {isEditMode ? (
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all bg-gray-50 text-sm font-medium"
                      required
                    />
                  ) : (
                    <span className="text-lg font-medium">{formData.username || 'Chưa cập nhật'}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center py-2 border-b border-dashed border-gray-200">
                <div className="flex items-center text-gray-500 font-bold uppercase text-xs tracking-wider">
                  <Mail size={16} className="text-black mr-3" />
                  <span>Email</span>
                </div>
                <div className="md:col-span-2">
                  {isEditMode ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all bg-gray-50 text-sm font-medium"
                      required
                    />
                  ) : (
                    <span className="text-lg font-medium">{formData.email || 'Chưa cập nhật'}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center py-2 border-b border-dashed border-gray-200">
                <div className="flex items-center text-gray-500 font-bold uppercase text-xs tracking-wider">
                  <Phone size={16} className="text-black mr-3" />
                  <span>Số điện thoại</span>
                </div>
                <div className="md:col-span-2">
                  {isEditMode ? (
                    <input
                      type="text"
                      name="phone_number"
                      value={formData.phone_number || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all bg-gray-50 text-sm font-medium"
                    />
                  ) : (
                    <span className="text-lg font-medium">{formData.phone_number || 'Chưa cập nhật'}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center py-2">
                <div className="flex items-center text-gray-500 font-bold uppercase text-xs tracking-wider">
                  <Calendar size={16} className="text-black mr-3" />
                  <span>Ngày tham gia</span>
                </div>
                <div className="md:col-span-2">
                  <span className="text-lg font-medium text-gray-400">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    }) : 'Chưa cập nhật'}
                  </span>
                </div>
              </div>

              {isEditMode && (
                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsEditMode(false)}
                    className="flex items-center px-6 py-3 text-gray-600 border border-gray-300 hover:bg-gray-100 transition duration-200 uppercase text-xs font-bold tracking-widest"
                    disabled={isLoading}
                  >
                    <ChevronLeft size={16} className="mr-2" />
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="flex items-center px-8 py-3 bg-black text-white hover:bg-[#333] transition duration-300 uppercase text-xs font-bold tracking-widest shadow-lg"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin -ml-1 mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                        Đang lưu...
                      </>
                    ) : (
                      <>
                        <Save size={16} className="mr-2" />
                        Lưu thay đổi
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Quản lý mật khẩu */}
          <div className="mt-16 pt-10 border-t border-gray-200">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center mr-4">
                <Lock size={24} className="text-[#D4AF37]" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide">Bảo mật tài khoản</h2>
            </div>
            
            <div className="bg-gray-50 p-8 border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="font-bold text-black uppercase text-sm mb-2">Đổi mật khẩu</h3>
                <p className="text-gray-500 text-sm">Bảo vệ tài khoản của bạn bằng cách thay đổi mật khẩu thường xuyên.</p>
              </div>
              <button
                onClick={() => setIsPasswordModalOpen(true)}
                className="bg-black text-white px-8 py-4 hover:bg-[#333] transition duration-300 shadow-md flex items-center group uppercase text-xs font-bold tracking-widest min-w-[200px] justify-center"
              >
                Đổi mật khẩu
                <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform text-[#D4AF37]" size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal đổi mật khẩu */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-8 w-full max-w-md shadow-2xl transform transition-all duration-300 ease-in-out border-t-4 border-[#D4AF37]">
            <div className="flex justify-between items-center border-b border-gray-100 pb-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 flex items-center uppercase tracking-wide">
                <Lock size={20} className="mr-3 text-[#D4AF37]" />
                Đổi Mật Khẩu
              </h3>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="text-gray-400 hover:text-black transition duration-200"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">Mật khẩu cũ</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition bg-gray-50 text-sm"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">Mật khẩu mới</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition bg-gray-50 text-sm"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">Xác nhận mật khẩu mới</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition bg-gray-50 text-sm"
                  placeholder="••••••••"
                />
              </div>
              <div className="flex justify-end space-x-4 pt-6">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-6 py-3 text-gray-600 border border-gray-300 hover:bg-gray-100 transition duration-200 uppercase text-xs font-bold tracking-widest"
                  disabled={isLoading}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-black text-white hover:bg-[#333] transition duration-300 flex items-center uppercase text-xs font-bold tracking-widest shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin -ml-1 mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Đang xử lý...
                    </>
                  ) : (
                    'Xác nhận'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountInfo;
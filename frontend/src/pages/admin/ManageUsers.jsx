import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { getUsers, deleteUser, updateUser, lockUser, unlockUser } from '../../services/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import {
  Users,
  UserCheck,
  UserX,
  Crown,
  Shield,
  Edit,
  Trash2,
  Lock,
  Unlock,
  Search,
  RefreshCw,
  Download,
  Grid,
  List,
  X,
  Save,
  AlertTriangle,
} from 'lucide-react';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  
  // Modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState('');
  const [lockDays, setLockDays] = useState('');
  const [deleteUserId, setDeleteUserId] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, filterRole, filterStatus]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await getUsers();
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Lỗi khi lấy danh sách người dùng:', error.response?.data || error.message);
      toast.error('Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterRole !== 'all') {
      filtered = filtered.filter(user => user.role === filterRole);
    }

    if (filterStatus !== 'all') {
      if (filterStatus === 'active') {
        filtered = filtered.filter(user => !user.is_locked);
      } else if (filterStatus === 'locked') {
        filtered = filtered.filter(user => user.is_locked);
      } else if (filterStatus === 'vip') {
        filtered = filtered.filter(user => user.is_vip);
      }
    }

    setFilteredUsers(filtered);
  };

  const handleDeleteUser = async () => {
    try {
      await deleteUser(deleteUserId);
      toast.success('Xóa người dùng thành công');
      setShowDeleteModal(false);
      setDeleteUserId(null);
      fetchUsers();
    } catch (error) {
      console.error('Lỗi khi xóa người dùng:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể xóa người dùng');
    }
  };

  const handleOpenEditModal = (user) => {
    setSelectedUser(user);
    setEditUsername(user.username || '');
    setEditEmail(user.email || '');
    setEditRole(user.role || 'user');
    setShowEditModal(true);
  };

  const handleUpdateUser = async () => {
    if (!editUsername.trim() || !editEmail.trim()) {
      toast.error('Vui lòng điền đầy đủ thông tin (username và email)');
      return;
    }

    try {
      await updateUser(selectedUser.id, {
        username: editUsername,
        email: editEmail,
        role: editRole,
      });

      toast.success('Cập nhật người dùng thành công');
      setShowEditModal(false);
      fetchUsers();
    } catch (error) {
      console.error('Lỗi khi cập nhật người dùng:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể cập nhật người dùng');
    }
  };

  const handleOpenLockModal = (user) => {
    setSelectedUser(user);
    setLockDays('');
    setShowLockModal(true);
  };

  const handleLockUser = async () => {
    if (!lockDays || lockDays <= 0) {
      toast.error('Vui lòng nhập số ngày khóa hợp lệ');
      return;
    }

    try {
      await lockUser(selectedUser.id, lockDays);
      toast.success('Khóa tài khoản thành công');
      setShowLockModal(false);
      fetchUsers();
    } catch (error) {
      console.error('Lỗi khi khóa tài khoản:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể khóa tài khoản');
    }
  };

  const handleUnlockUser = async (userId) => {
    try {
      await unlockUser(userId);
      toast.success('Mở khóa tài khoản thành công');
      fetchUsers();
    } catch (error) {
      console.error('Lỗi khi mở khóa tài khoản:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Không thể mở khóa tài khoản');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Không xác định';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
  };

  const formatCurrency = (amount) => {
    return (amount || 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
  };

  const getUserStatusInfo = (user) => {
    if (user.is_locked) {
      return { text: 'Bị khóa', color: 'text-red-600 bg-red-50 border border-red-100', icon: Lock };
    }
    return { text: 'Hoạt động', color: 'text-green-700 bg-green-50 border border-green-100', icon: UserCheck };
  };

  const stats = {
    total: users.length,
    active: users.filter(u => !u.is_locked).length,
    locked: users.filter(u => u.is_locked).length,
    vip: users.filter(u => u.is_vip).length,
    admins: users.filter(u => u.role === 'admin').length
  };

  // Component Stats Card
  const StatCard = ({ title, value, icon: Icon, bgClass }) => (
    <div className={`p-6 rounded-none shadow-sm border border-gray-100 flex justify-between items-center ${bgClass}`}>
      <div className="text-left">
        <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      <Icon size={24} className="opacity-90"/>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-xl font-bold text-gray-900 uppercase tracking-wide">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gray-50 p-6"
    >
      <Helmet>
        <title>Quản Lý Người Dùng - Luxury Admin</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-widest">Người Dùng</h1>
            <p className="text-gray-500 mt-2 text-sm font-medium tracking-wide">Quản lý tài khoản và phân quyền</p>
          </div>
          <div className="flex items-center gap-3 mt-4 lg:mt-0">
            <button
              onClick={fetchUsers}
              className="flex items-center gap-2 bg-white border border-gray-300 text-gray-800 px-5 py-2 hover:bg-black hover:text-white hover:border-black transition-all uppercase text-xs font-bold tracking-widest shadow-sm"
            >
              <RefreshCw size={16} />
              Làm mới
            </button>
            <button className="flex items-center gap-2 bg-black text-[#D4AF37] px-5 py-2 hover:bg-gray-900 transition-all uppercase text-xs font-bold tracking-widest shadow-lg">
              <Download size={16} />
              Xuất Excel
            </button>
          </div>
        </div>

        {/* Stats Cards - Updated Colors */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard title="Tổng User" value={stats.total} icon={Users} bgClass="bg-white text-black" />
          <StatCard title="Hoạt Động" value={stats.active} icon={UserCheck} bgClass="bg-[#D4AF37] text-white" />
          <StatCard title="Bị Khóa" value={stats.locked} icon={UserX} bgClass="bg-red-50 text-red-600 border border-red-100" />
          <StatCard title="VIP Member" value={stats.vip} icon={Crown} bgClass="bg-black text-[#D4AF37]" />
          <StatCard title="Admin" value={stats.admins} icon={Shield} bgClass="bg-gray-800 text-white" />
        </div>

        {/* Filters */}
        <div className="bg-white border-t-4 border-black shadow-sm p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Tìm kiếm theo username hoặc email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all text-sm font-medium"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:ring-black bg-white text-sm font-bold uppercase tracking-wide min-w-[150px]"
              >
                <option value="all">Tất cả vai trò</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:ring-black bg-white text-sm font-bold uppercase tracking-wide min-w-[150px]"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Hoạt động</option>
                <option value="locked">Bị khóa</option>
                <option value="vip">VIP</option>
              </select>

              <div className="flex border border-gray-300 rounded-none overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 ${viewMode === 'grid' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'} transition-colors`}
                >
                  <Grid size={18} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 ${viewMode === 'list' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'} transition-colors`}
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Users Grid */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <Users size={20} className="text-[#D4AF37]" />
              Danh Sách Người Dùng <span className="text-gray-400 text-sm font-normal normal-case">({filteredUsers.length})</span>
            </h2>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <Users size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide mb-2">
                Không tìm thấy người dùng
              </h3>
              <p className="text-gray-500 mb-4 text-sm">
                Thử thay đổi bộ lọc tìm kiếm
              </p>
            </div>
          ) : (
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {filteredUsers.map((user) => {
                const statusInfo = getUserStatusInfo(user);
                const StatusIcon = statusInfo.icon;

                return (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-gray-200 hover:border-[#D4AF37] transition-all duration-300 shadow-sm group hover:shadow-lg"
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-black text-[#D4AF37] rounded-none flex items-center justify-center font-bold text-lg border border-gray-200">
                            {user.username?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                              {user.username || 'N/A'}
                              {user.role === 'admin' && <Shield size={16} className="text-[#D4AF37]" />}
                              {user.is_vip && <Crown size={16} className="text-[#D4AF37]" />}
                            </h3>
                            <p className="text-xs text-gray-500 font-medium">{user.email || 'N/A'}</p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${statusInfo.color}`}>
                          <StatusIcon size={10} />
                          {statusInfo.text}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-6 border-t border-dashed border-gray-200 pt-4 text-xs">
                        <div>
                          <p className="text-gray-500 uppercase tracking-wide font-bold mb-1">Vai trò</p>
                          <p className="font-bold text-black uppercase">{user.role || 'user'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-gray-500 uppercase tracking-wide font-bold mb-1">Tổng chi tiêu</p>
                          <p className="font-bold text-[#D4AF37] text-sm">{formatCurrency(user.total_spent)}</p>
                        </div>
                      </div>

                      {user.is_locked && user.locked_until && (
                        <div className="bg-red-50 border border-red-100 p-3 mb-4 text-center">
                          <p className="text-red-600 text-xs font-bold uppercase tracking-wide">
                            <Lock size={12} className="inline mr-1 mb-0.5"/>
                            Khóa đến: {formatDate(user.locked_until)}
                          </p>
                        </div>
                      )}

                      <div className="flex gap-3 pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handleOpenEditModal(user)}
                          className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 py-2.5 px-3 hover:border-black hover:bg-black hover:text-white transition-all text-xs font-bold uppercase tracking-wide"
                        >
                          <Edit size={14} />
                          Sửa
                        </button>
                        
                        {user.is_locked ? (
                          <button
                            onClick={() => handleUnlockUser(user.id)}
                            className="flex items-center justify-center bg-white border border-gray-200 text-green-600 hover:border-green-600 hover:bg-green-600 hover:text-white transition-all px-3"
                            title="Mở khóa"
                          >
                            <Unlock size={16} />
                          </button>
                        ) : (
                          <button
                          onClick={() => handleOpenLockModal(user)}
                          className="flex items-center justify-center bg-white border border-gray-200 text-yellow-600 hover:border-yellow-600 hover:bg-yellow-600 hover:text-white transition-all px-3"
                          title="Khóa tài khoản"
                        >
                          <Lock size={16} />
                        </button>
                        )}
                        
                        <button
                          onClick={() => {
                            setDeleteUserId(user.id);
                            setShowDeleteModal(true);
                          }}
                          className="flex items-center justify-center bg-white border border-gray-200 text-gray-400 hover:border-red-600 hover:bg-red-600 hover:text-white transition-all px-3"
                          title="Xóa người dùng"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl border-t-4 border-black"
          >
            <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
              <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide">Chỉnh Sửa Người Dùng</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-400 hover:text-black transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">Username *</label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black font-medium text-sm"
                  placeholder="Nhập username..."
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">Email *</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black font-medium text-sm"
                  placeholder="Nhập email..."
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">Vai trò</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black font-medium text-sm"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4 mt-8 pt-4 border-t border-gray-100">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-bold uppercase text-xs tracking-wide hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleUpdateUser}
                className="flex-1 bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase text-xs tracking-wide flex items-center justify-center gap-2 shadow-lg"
              >
                <Save size={16} />
                Cập nhật
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Lock Modal */}
      {showLockModal && selectedUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl border-t-4 border-yellow-500"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide">Khóa Tài Khoản</h2>
              <button
                onClick={() => setShowLockModal(false)}
                className="text-gray-400 hover:text-black transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mb-8">
              <div className="bg-yellow-50 border border-yellow-100 p-4 mb-6 rounded-lg flex items-center gap-3">
                 <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0" />
                 <p className="text-yellow-800 text-sm">
                    Bạn đang thực hiện khóa tài khoản <strong>{selectedUser?.username}</strong>
                 </p>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wide mb-2">
                  Số ngày khóa *
                </label>
                <input
                  type="number"
                  value={lockDays}
                  onChange={(e) => setLockDays(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500 font-medium"
                  placeholder="Nhập số ngày..."
                  min="1"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowLockModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-bold uppercase text-xs tracking-wide hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleLockUser}
                className="flex-1 bg-yellow-600 text-white px-4 py-3 rounded-lg hover:bg-yellow-700 transition-colors font-bold uppercase text-xs tracking-wide flex items-center justify-center gap-2 shadow-md"
              >
                <Lock size={16} />
                Khóa Ngay
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-8 w-full max-w-md text-center border-t-4 border-red-600 shadow-2xl"
          >
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 size={32} className="text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">Xác nhận xóa</h2>
            <p className="text-gray-500 mb-8 text-sm leading-relaxed">
              Bạn có chắc muốn xóa người dùng này khỏi hệ thống? <br/>Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-bold uppercase text-xs tracking-wide hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteUser}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors font-bold uppercase text-xs tracking-wide shadow-md"
              >
                Xóa Vĩnh Viễn
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
export default ManageUsers;
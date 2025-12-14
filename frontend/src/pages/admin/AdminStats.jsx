import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import { getDashboardStats, getRevenueStats } from '../../services/api';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  CreditCard, 
  Calendar, 
  Filter,
  ArrowUpRight,
  Package,
  Activity
} from 'lucide-react';

// Custom colors cho biểu đồ - Luxury Theme
const COLORS = ['#000000', '#D4AF37', '#52525b', '#a1a1aa', '#d4d4d8'];
const STATUS_COLORS = {
  pending: '#D4AF37',    // Vàng kim
  processing: '#000000', // Đen
  shipped: '#52525b',    // Xám đậm
  delivered: '#059669',  // Xanh lá (giữ nguyên để dễ nhận diện thành công)
  cancelled: '#dc2626'   // Đỏ
};

const AdminStats = () => {
  const { user } = useContext(AuthContext);
  const [dashboardStats, setDashboardStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    bestSellingProduct: null,
    monthlySales: [],
    customerCount: 0,
    avgOrderValue: 0,
    orderStatusStats: {
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    }
  });
  
  const [revenueStats, setRevenueStats] = useState({
    revenueData: [],
    totalRevenue: 0,
    totalOrders: 0
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('all');
  const [groupBy, setGroupBy] = useState('month');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchStats();
      fetchRevenueStats(); 
    }
  }, [user, timeRange, groupBy]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getDashboardStats(timeRange);
      setDashboardStats(response.data);
    } catch (error) {
      console.error('Lỗi khi lấy dữ liệu thống kê:', error);
      setError('Không thể tải dữ liệu thống kê. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRevenueStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getRevenueStats(timeRange, groupBy);
      setRevenueStats(response.data);
    } catch (error) {
      console.error('Lỗi khi lấy dữ liệu thống kê doanh thu:', error);
      setError('Không thể tải dữ liệu thống kê doanh thu. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  };

  const handleGroupByChange = (group) => {
    setGroupBy(group);
  };

  const prepareOrderStatusData = () => {
    const { orderStatusStats } = dashboardStats;
    return Object.keys(orderStatusStats).map(key => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value: orderStatusStats[key]
    }));
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND',
      maximumFractionDigits: 0
    }).format(value);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center p-8 border border-gray-200">
          <p className="text-xl font-light uppercase tracking-widest">Vui lòng đăng nhập</p>
        </div>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center p-8 border border-gray-200">
          <p className="text-xl font-light uppercase tracking-widest text-red-600">Không có quyền truy cập</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-black border-t-[#D4AF37] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm font-bold uppercase tracking-widest text-black">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center p-8 border border-red-200 bg-red-50">
          <p className="text-lg text-red-600 font-medium mb-4">{error}</p>
          <button 
            onClick={() => { fetchStats(); fetchRevenueStats(); }}
            className="px-6 py-2 bg-black text-white uppercase text-xs font-bold tracking-widest hover:bg-[#333]"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const orderStatusData = prepareOrderStatusData();

  // Helper cho nút filter
  const FilterButton = ({ active, onClick, children }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-all duration-300 ${
        active 
          ? 'bg-black text-white border-black' 
          : 'bg-white text-gray-500 border-gray-200 hover:border-black hover:text-black'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <Helmet>
        <title>Dashboard Thống Kê - Luxury Admin</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-3xl font-light text-black uppercase tracking-[4px]">
              Tổng Quan
            </h1>
            <p className="text-gray-500 text-xs uppercase tracking-widest mt-2 flex items-center gap-2">
              <Activity size={14} className="text-[#D4AF37]" />
              Hiệu suất kinh doanh thời gian thực
            </p>
          </div>
          
          <div className="flex flex-col gap-3 items-end">
             <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-gray-400">Thời gian:</span>
                <div className="flex">
                    <FilterButton active={timeRange === 'all'} onClick={() => handleTimeRangeChange('all')}>Tất cả</FilterButton>
                    <FilterButton active={timeRange === '6m'} onClick={() => handleTimeRangeChange('6m')}>6 Tháng</FilterButton>
                    <FilterButton active={timeRange === '3m'} onClick={() => handleTimeRangeChange('3m')}>3 Tháng</FilterButton>
                </div>
             </div>
             <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-gray-400">Nhóm theo:</span>
                <div className="flex">
                    <FilterButton active={groupBy === 'day'} onClick={() => handleGroupByChange('day')}>Ngày</FilterButton>
                    <FilterButton active={groupBy === 'week'} onClick={() => handleGroupByChange('week')}>Tuần</FilterButton>
                    <FilterButton active={groupBy === 'month'} onClick={() => handleGroupByChange('month')}>Tháng</FilterButton>
                    <FilterButton active={groupBy === 'year'} onClick={() => handleGroupByChange('year')}>Năm</FilterButton>
                </div>
             </div>
          </div>
        </header>

        {/* Dashboard Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Card 1: Doanh thu */}
          <div className="bg-white p-6 border-l-4 border-black shadow-sm group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-black group-hover:text-[#D4AF37] transition-colors">
                <CreditCard size={20} />
              </div>
              <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 uppercase tracking-wide flex items-center gap-1">
                <ArrowUpRight size={10} /> +12%
              </span>
            </div>
            <p className="text-gray-500 text-xs uppercase tracking-widest font-bold mb-1">Tổng Doanh Thu</p>
            <h3 className="text-2xl font-bold text-black">{formatCurrency(revenueStats.totalRevenue)}</h3>
          </div>

          {/* Card 2: Đơn hàng */}
          <div className="bg-white p-6 border-l-4 border-[#D4AF37] shadow-sm group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-[#D4AF37] group-hover:text-white transition-colors">
                <ShoppingBag size={20} />
              </div>
            </div>
            <p className="text-gray-500 text-xs uppercase tracking-widest font-bold mb-1">Tổng Đơn Hàng</p>
            <h3 className="text-2xl font-bold text-black flex items-baseline gap-2">
                {revenueStats.totalOrders.toLocaleString()} <span className="text-sm font-normal text-gray-400">đơn</span>
            </h3>
          </div>

          {/* Card 3: Khách hàng */}
          <div className="bg-white p-6 border-l-4 border-gray-400 shadow-sm group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-gray-800 group-hover:text-white transition-colors">
                <Users size={20} />
              </div>
            </div>
            <p className="text-gray-500 text-xs uppercase tracking-widest font-bold mb-1">Khách Hàng</p>
            <h3 className="text-2xl font-bold text-black flex items-baseline gap-2">
                {dashboardStats.customerCount.toLocaleString()} <span className="text-sm font-normal text-gray-400">người</span>
            </h3>
          </div>

          {/* Card 4: Giá trị TB */}
          <div className="bg-white p-6 border-l-4 border-gray-200 shadow-sm group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-gray-200 transition-colors">
                <TrendingUp size={20} className="text-gray-600" />
              </div>
            </div>
            <p className="text-gray-500 text-xs uppercase tracking-widest font-bold mb-1">Giá Trị Đơn TB</p>
            <h3 className="text-2xl font-bold text-black">{formatCurrency(dashboardStats.avgOrderValue)}</h3>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Revenue Chart */}
          <div className="bg-white p-8 shadow-sm border border-gray-100 lg:col-span-2">
            <div className="flex justify-between items-center mb-8">
                <h3 className="text-sm font-bold text-black uppercase tracking-widest border-l-2 border-[#D4AF37] pl-3">
                    Biểu Đồ Doanh Thu
                </h3>
                <span className="text-xs text-gray-400 font-mono">
                    {groupBy === 'day' ? 'THEO NGÀY' : groupBy === 'week' ? 'THEO TUẦN' : 'THEO THÁNG'}
                </span>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueStats.revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="period" 
                    tick={{fontSize: 10, fill: '#666'}} 
                    axisLine={false} 
                    tickLine={false} 
                    dy={10}
                  />
                  <YAxis 
                    tickFormatter={(value) => value >= 1000000 ? `${(value/1000000).toFixed(0)}M` : value >= 1000 ? `${(value/1000).toFixed(0)}K` : value} 
                    width={40}
                    tick={{fontSize: 10, fill: '#666'}}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    formatter={(value) => [formatCurrency(value), 'Doanh thu']}
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e5e5', borderRadius: '0px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ color: '#000', fontSize: '12px', fontWeight: 'bold' }}
                    labelStyle={{ color: '#999', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '5px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#D4AF37" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                    activeDot={{ r: 6, fill: '#000', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Order Status Chart */}
          <div className="bg-white p-8 shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-black uppercase tracking-widest border-l-2 border-black pl-3 mb-8">
                Trạng Thái Đơn Hàng
            </h3>
            <div className="h-64 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={STATUS_COLORS[entry.name.toLowerCase()] || COLORS[index % COLORS.length]} 
                        stroke="none"
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#000', border: 'none', borderRadius: '4px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span className="text-xs text-gray-600 uppercase tracking-wider ml-1">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Text */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-[60%] text-center pointer-events-none">
                <p className="text-3xl font-bold text-black">{dashboardStats.totalOrders}</p>
                <p className="text-[10px] uppercase text-gray-400 tracking-widest">Tổng đơn</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Best Selling Product */}
            <div className="bg-white p-8 shadow-sm border border-gray-100">
                <h3 className="text-sm font-bold text-black uppercase tracking-widest border-l-2 border-[#D4AF37] pl-3 mb-6">
                    Sản Phẩm Bán Chạy Nhất
                </h3>
                {dashboardStats.bestSellingProduct ? (
                <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-gray-100 flex-shrink-0 flex items-center justify-center border border-gray-200">
                        <Package className="text-gray-400" size={32}/>
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-black uppercase tracking-wide mb-1">
                            {dashboardStats.bestSellingProduct.name}
                        </h4>
                        <p className="text-xs text-gray-400 uppercase tracking-widest mb-4">
                            Mã SP: <span className="text-black font-mono">#{dashboardStats.bestSellingProduct.id}</span>
                        </p>
                        <div className="inline-flex items-center px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-widest">
                            Đã bán: <span className="text-[#D4AF37] ml-2 text-sm">{dashboardStats.bestSellingProduct.sold}</span>
                        </div>
                    </div>
                </div>
                ) : (
                <div className="h-32 flex items-center justify-center bg-gray-50 border border-dashed border-gray-200">
                    <p className="text-gray-400 text-xs uppercase tracking-widest">Chưa có dữ liệu</p>
                </div>
                )}
            </div>

            {/* Orders Bar Chart */}
            <div className="bg-white p-8 shadow-sm border border-gray-100">
                <h3 className="text-sm font-bold text-black uppercase tracking-widest border-l-2 border-black pl-3 mb-6">
                    Số Lượng Đơn Hàng
                </h3>
                <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueStats.revenueData} barSize={20}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis 
                        dataKey="period" 
                        tick={{fontSize: 10, fill: '#999'}} 
                        axisLine={false} 
                        tickLine={false} 
                    />
                    <Tooltip 
                        cursor={{fill: 'rgba(0,0,0,0.02)'}}
                        contentStyle={{ backgroundColor: '#000', border: 'none', borderRadius: '0px' }}
                        itemStyle={{ color: '#D4AF37', fontSize: '12px', fontWeight: 'bold' }}
                        labelStyle={{ color: '#fff', fontSize: '10px', textTransform: 'uppercase', marginBottom: '5px' }}
                    />
                    <Bar dataKey="orders" name="Đơn hàng" fill="#000000" radius={[2, 2, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStats;
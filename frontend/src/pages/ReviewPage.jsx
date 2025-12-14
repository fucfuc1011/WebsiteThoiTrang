import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getOrderById, submitReview, checkReviewStatus } from '../services/api';
import StarRating from '../components/StarRating';
import { ChevronLeft, MessageSquare, Send } from 'lucide-react';

const ReviewPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [reviewedStatus, setReviewedStatus] = useState({}); // State để lưu trạng thái đã đánh giá
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrderAndCheckReviews = async () => {
      try {
        const response = await getOrderById(orderId);
        const fetchedOrder = response.data;
        if (fetchedOrder.status !== 'delivered') {
          toast.error('Bạn chỉ có thể đánh giá đơn hàng đã hoàn thành.');
          navigate(`/don-hang/${orderId}`);
          return;
        }
        setOrder(fetchedOrder);

        // Kiểm tra trạng thái đánh giá cho từng sản phẩm
        const reviewStatus = {};
        for (const item of fetchedOrder.items) {
          const reviewResponse = await checkReviewStatus(item.id);
          reviewStatus[item.id] = reviewResponse.data.hasReviewed;
        }
        setReviewedStatus(reviewStatus);
        setLoading(false);
      } catch (err) {
        toast.error('Lỗi khi tải đơn hàng: ' + (err.response?.data?.message || err.message));
        navigate('/don-hang');
      }
    };
    fetchOrderAndCheckReviews();
  }, [orderId, navigate]);

  const handleRatingChange = (productId, rating) => {
    setRatings((prev) => ({ ...prev, [productId]: rating }));
  };

  const handleCommentChange = (productId, comment) => {
    setComments((prev) => ({ ...prev, [productId]: comment }));
  };

  const handleSubmitReview = async (productId) => {
    const rating = ratings[productId] || 0;
    const comment = comments[productId] || '';

    if (rating < 1 || rating > 5) {
      toast.error('Vui lòng chọn số sao (1-5) cho sản phẩm #' + productId);
      return;
    }

    try {
      await submitReview({ productId, rating, comment });
      toast.success('Đánh giá sản phẩm #' + productId + ' thành công!');
      setRatings((prev) => ({ ...prev, [productId]: 0 }));
      setComments((prev) => ({ ...prev, [productId]: '' }));
      setReviewedStatus((prev) => ({ ...prev, [productId]: true })); // Cập nhật trạng thái đã đánh giá
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi gửi đánh giá');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-black border-t-[#D4AF37] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-bold uppercase tracking-widest text-black">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!order) return <div className="text-center py-20 uppercase tracking-widest text-gray-500">Đơn hàng không tồn tại</div>;

  return (
    <div className="container mx-auto py-16 px-4 max-w-4xl bg-white font-sans min-h-screen">
      <div className="mb-10 text-center relative">
        <Link to={`/don-hang/${orderId}`} className="absolute left-0 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-black transition-colors">
            <ChevronLeft size={32} strokeWidth={1} />
        </Link>
        <h1 className="text-3xl font-light text-black uppercase tracking-[6px] mb-2">Đánh Giá Đơn Hàng</h1>
        <p className="text-sm text-gray-500 uppercase tracking-widest">Order ID: #{orderId}</p>
        <div className="w-20 h-0.5 bg-[#D4AF37] mx-auto mt-4"></div>
      </div>

      <div className="bg-white border border-gray-200 shadow-sm p-8 md:p-10">
        <h2 className="text-lg font-bold text-black uppercase tracking-wide mb-8 border-b border-black pb-2 inline-block">Sản phẩm cần đánh giá</h2>
        
        <div className="space-y-12">
          {order.items.map((item) => (
            <div key={item.id} className="border-b border-gray-100 pb-10 last:border-0 last:pb-0">
              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex items-start gap-6 md:w-1/3">
                  <div className="w-24 h-32 bg-gray-100 flex-shrink-0 border border-gray-200">
                    <img
                        src={item.image || 'https://via.placeholder.com/100'}
                        alt={item.name}
                        className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-black uppercase tracking-wide mb-1">{item.name}</h3>
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">SL: {item.quantity}</p>
                    <p className="text-sm font-bold text-[#D4AF37]">{item.price.toLocaleString()} VNĐ</p>
                  </div>
                </div>

                <div className="md:w-2/3">
                    {reviewedStatus[item.id] ? (
                    <div className="h-full flex items-center justify-center bg-green-50 border border-green-100 p-6 rounded-lg">
                        <p className="text-green-700 font-bold uppercase text-sm tracking-wide flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span> Bạn đã đánh giá sản phẩm này
                        </p>
                    </div>
                    ) : (
                    <div className="bg-gray-50 p-6 border border-gray-100 rounded-lg">
                        <div className="mb-6">
                            <label className="block mb-3 text-xs font-bold text-gray-900 uppercase tracking-wide">Chất lượng sản phẩm:</label>
                            <StarRating
                                rating={ratings[item.id] || 0}
                                onRatingChange={(rating) => handleRatingChange(item.id, rating)}
                                size={24}
                            />
                        </div>
                        <div className="mb-6">
                            <label className="block mb-3 text-xs font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
                                <MessageSquare size={14}/> Chia sẻ cảm nhận:
                            </label>
                            <textarea
                                value={comments[item.id] || ''}
                                onChange={(e) => handleCommentChange(item.id, e.target.value)}
                                className="w-full p-4 border border-gray-300 focus:outline-none focus:border-black focus:ring-1 focus:ring-black bg-white text-sm transition-all resize-none"
                                rows="3"
                                placeholder="Hãy chia sẻ những điều bạn thích về sản phẩm này..."
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={() => handleSubmitReview(item.id)}
                                className="bg-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-[#333] transition-all shadow-lg flex items-center gap-2"
                            >
                                <Send size={14} /> Gửi Đánh Giá
                            </button>
                        </div>
                    </div>
                    )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReviewPage;
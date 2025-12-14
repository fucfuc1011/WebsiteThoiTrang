import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { createProduct, uploadImage, getCategories } from '../../services/api';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { Plus, Trash2, Tag, Image, Box, X, Upload } from 'lucide-react';

// Hàm này sẽ tạo trang thêm sản phẩm mới cho quản trị viên
const AddProduct = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    discount_price: '',
    description: '',
    images: [],
    categoryId: '',
    stock: '',
    sizes: [],
    colors: [],
    model3d: ''
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageUrls, setImageUrls] = useState(['']);
  const [model3dFile, setModel3dFile] = useState(null);
  const [model3dUrl, setModel3dUrl] = useState('');
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [sizeInput, setSizeInput] = useState('');
  const [colorInput, setColorInput] = useState('');
  
  // Khi component này được load lần đầu tiên, sẽ gọi API để lấy danh sách danh mục
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        setCategories(res.data.categories);
      } catch (err) {
        toast.error('Lỗi khi lấy danh mục: ' + err.message);
      }
    };
    fetchCategories();
  }, []);

  // Hàm này sẽ xử lý khi người dùng nhập dữ liệu vào các trường input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Hàm này sẽ xử lý khi người dùng thay đổi file ảnh
  const handleFileChange = (e, index) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const newImageFiles = [...imageFiles];
    newImageFiles[index] = file;
    setImageFiles(newImageFiles);

    const newImagePreviews = [...imagePreviews];
    newImagePreviews[index] = URL.createObjectURL(file);
    setImagePreviews(newImagePreviews);

    const newImageUrls = [...imageUrls];
    newImageUrls[index] = '';
    setImageUrls(newImageUrls);

    setFormData({ ...formData, images: [] });
  };

  // Hàm này sẽ xử lý khi người dùng thay đổi URL ảnh 3D sản phẩm 
  const handle3DFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedFormats = ['.fbx', '.glb', '.gltf'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    if (!allowedFormats.includes(fileExtension)) {
      toast.error('Chỉ hỗ trợ file .fbx, .glb, .gltf');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.error('File 3D không được vượt quá 50MB');
      return;
    }

    setModel3dFile(file);
    setModel3dUrl('');
    toast.success(`Đã chọn file 3D: ${file.name}`);
  };

  // Hàm này sẽ xử lý khi người dùng thay đổi URL file 3D
  const handle3DUrlChange = (e) => {
    const url = e.target.value;
    setModel3dUrl(url);
    if (url) {
      setModel3dFile(null);
    }
  };

  // Hàm này sẽ xử lý khi người dùng thay đổi URL ảnh
  const handleImageUrlChange = (e, index) => {
    const newImageUrls = [...imageUrls];
    newImageUrls[index] = e.target.value;
    setImageUrls(newImageUrls);

    const newImagePreviews = [...imagePreviews];
    newImagePreviews[index] = e.target.value || null;
    setImagePreviews(newImagePreviews);

    const newImageFiles = [...imageFiles];
    newImageFiles[index] = null;
    setImageFiles(newImageFiles);

    setFormData({ ...formData, images: [] });
  };
  
  const addImageInput = () => {
    if (imageUrls.length < 4) {
      setImageUrls([...imageUrls, '']);
      setImagePreviews([...imagePreviews, null]);
      setImageFiles([...imageFiles, null]);
    } else {
      toast.warn('Bạn chỉ có thể thêm tối đa 4 ảnh.');
    }
  };

  // Hàm này sẽ xóa ảnh theo index
  const removeImage = (index) => {
    const newImageUrls = imageUrls.filter((_, i) => i !== index);
    const newImagePreviews = imagePreviews.filter((_, i) => i !== index);
    const newImageFiles = imageFiles.filter((_, i) => i !== index);
    setImageUrls(newImageUrls);
    setImagePreviews(newImagePreviews);
    setImageFiles(newImageFiles);
    setFormData({ ...formData, images: [] });
  };
  
  const addSize = () => {
    if (sizeInput && !formData.sizes.includes(sizeInput)) {
      setFormData({ ...formData, sizes: [...formData.sizes, sizeInput] });
      setSizeInput('');
    }
  };
  
  const removeSize = (size) => {
    setFormData({ ...formData, sizes: formData.sizes.filter(s => s !== size) });
  };

  const addColor = () => {
    if (colorInput && !formData.colors.includes(colorInput)) {
      setFormData({ ...formData, colors: [...formData.colors, colorInput] });
      setColorInput('');
    }
  };

  const removeColor = (color) => {
    setFormData({ ...formData, colors: formData.colors.filter(c => c !== color) });
  };

  // Hàm này sẽ xử lý khi người dùng submit form để thêm sản phẩm mới
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.price || !formData.description || !formData.categoryId || !formData.stock) {
      setError('Vui lòng điền đầy đủ các trường bắt buộc.');
      toast.error('Vui lòng điền đầy đủ các trường.');
      return;
    }

    const price = parseFloat(formData.price);
    const stock = parseInt(formData.stock);
    const discountPrice = formData.discount_price ? parseFloat(formData.discount_price) : null;

    if (isNaN(price) || price <= 0) {
      setError('Giá sản phẩm phải là một số hợp lệ và lớn hơn 0.');
      toast.error('Giá sản phẩm không hợp lệ.');
      return;
    }

    if (discountPrice && (discountPrice >= price || discountPrice <= 0)) {
      setError('Giá giảm phải nhỏ hơn giá gốc và lớn hơn 0.');
      toast.error('Giá giảm không hợp lệ.');
      return;
    }

    if (isNaN(stock) || stock < 0) {
      setError('Số lượng tồn kho phải là một số hợp lệ và không âm.');
      toast.error('Tồn kho không hợp lệ.');
      return;
    }
    try {
      // Upload images 
      const uploadedImages = [];
      for (let i = 0; i < imageFiles.length; i++) {
        if (imageFiles[i]) {
          const imgData = new FormData();
          imgData.append('image', imageFiles[i]);
          const uploadRes = await uploadImage(imgData);
          uploadedImages[i] = uploadRes.data.imageUrl;
        } else if (imageUrls[i]) {
          uploadedImages[i] = imageUrls[i];
        }
      }

      const filteredImages = uploadedImages.filter(img => img);
      
      let model3dPath = model3dUrl;
      if (model3dFile) {
        // Upload 3D model file
        const model3dData = new FormData();
        model3dData.append('model3d', model3dFile);
        const upload3dRes = await fetch('http://localhost:5000/api/upload-3d', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: model3dData
        });
        
        if (upload3dRes.ok) {
          const upload3dResult = await upload3dRes.json();
          model3dPath = upload3dResult.model3dUrl;
        } else {
          throw new Error('Lỗi khi upload file 3D');
        }
      }
      // Tạo sản phẩm mới
      await createProduct({
        name: formData.name,
        price: price,
        discount_price: discountPrice,
        description: formData.description,
        images: filteredImages.length > 0 ? filteredImages : ['https://via.placeholder.com/300x200?text=No+Image'],
        categoryId: parseInt(formData.categoryId),
        stock: stock,
        sizes: formData.sizes,
        colors: formData.colors,
        model3d: model3dPath
      });

      toast.success('Thêm sản phẩm thành công!');
      navigate('/admin');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Lỗi khi thêm sản phẩm. Vui lòng thử lại.';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };
  
  // Kiểm tra quyền truy cập của người dùng
  if (!user || user.role !== 'admin') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center text-red-600 py-12 bg-white rounded-2xl shadow-sm p-6"
      >
        Bạn không có quyền truy cập.
      </motion.div>
    );
  }

  return (
    // Hiển thị giao diện thêm sản phẩm mới
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gray-50"
    >
      <Helmet>
        <title>Thêm Sản Phẩm - Thời Trang XYZ</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide">Thêm Sản Phẩm Mới</h1>
            <p className="text-gray-600 mt-1">Tạo sản phẩm mới với thông tin chi tiết và hình ảnh</p>
          </div>
          <button
            onClick={() => navigate('/admin')}
            className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
          >
            <X size={18} />
            Hủy bỏ
          </button>
        </div>
        {/* Form để thêm sản phẩm mới */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Product Details Section */}
            <div className="space-y-6">
              <div className="p-5 border border-gray-100 rounded-xl bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2 uppercase tracking-wide border-b border-gray-200 pb-2">
                  <Tag size={20} className="text-[#D4AF37]" />
                  Thông Tin Cơ Bản
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase text-xs tracking-wider">Tên Sản Phẩm *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                      placeholder="Nhập tên sản phẩm..."
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase text-xs tracking-wider">Giá Gốc (VNĐ) *</label>
                        <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                        placeholder="0"
                        required
                        min="0"
                        step="0.01"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase text-xs tracking-wider">Giá Giảm (VNĐ)</label>
                        <input
                        type="number"
                        name="discount_price"
                        value={formData.discount_price}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                        placeholder="0"
                        min="0"
                        step="0.01"
                        />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase text-xs tracking-wider">Mô Tả *</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows="5"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                      placeholder="Nhập mô tả chi tiết sản phẩm..."
                      required
                    />
                  </div>
                </div>
              </div>
            
              <div className="p-5 border border-gray-100 rounded-xl bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2 uppercase tracking-wide border-b border-gray-200 pb-2">
                  <Box size={20} className="text-[#D4AF37]" />
                  Phân loại
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase text-xs tracking-wider">Kích Thước</label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={sizeInput}
                        onChange={(e) => setSizeInput(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                        placeholder="S, M, L..."
                      />
                      <button
                        type="button"
                        onClick={addSize}
                        className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.sizes.map(size => (
                        <span key={size} className="inline-flex items-center bg-white border border-gray-300 text-black px-3 py-1 rounded-md text-sm font-medium shadow-sm">
                          {size}
                          <button
                            type="button"
                            onClick={() => removeSize(size)}
                            className="ml-2 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase text-xs tracking-wider">Màu Sắc</label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={colorInput}
                        onChange={(e) => setColorInput(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                        placeholder="Đen, Trắng..."
                      />
                      <button
                        type="button"
                        onClick={addColor}
                        className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.colors.map(color => (
                        <span key={color} className="inline-flex items-center bg-white border border-gray-300 text-black px-3 py-1 rounded-md text-sm font-medium shadow-sm">
                          {color}
                          <button
                            type="button"
                            onClick={() => removeColor(color)}
                            className="ml-2 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Images & 3D Model Section */}
            <div className="space-y-6">
              <div className="p-5 border border-gray-100 rounded-xl bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2 uppercase tracking-wide border-b border-gray-200 pb-2">
                  <Image size={20} className="text-[#D4AF37]" />
                  Thư Viện Ảnh (Max 4)
                </h2>
                {imageUrls.map((url, index) => (
                  <div key={index} className="flex items-start gap-3 mb-4 p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="flex-1 space-y-3">
                      <div className="relative">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange(e, index)}
                            className="block w-full text-sm text-gray-500
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-md file:border-0
                            file:text-xs file:font-semibold file:uppercase
                            file:bg-black file:text-white
                            hover:file:bg-gray-800"
                        />
                      </div>
                      <input
                        type="text"
                        value={url}
                        onChange={(e) => handleImageUrlChange(e, index)}
                        className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-black"
                        placeholder="Hoặc dán URL ảnh trực tiếp..."
                      />
                    </div>
                    {imagePreviews[index] ? (
                      <div className="relative group">
                        <img
                          src={imagePreviews[index]}
                          alt={`Preview ${index + 1}`}
                          className="w-20 h-20 object-cover rounded border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-white text-red-500 border border-red-100 rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-50 shadow-sm"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ) : (
                        <div className="w-20 h-20 bg-gray-100 rounded border border-dashed border-gray-300 flex items-center justify-center text-gray-400">
                            <Image size={24} />
                        </div>
                    )}
                  </div>
                ))}
                {imageUrls.length < 4 && (
                  <button
                    type="button"
                    onClick={addImageInput}
                    className="w-full py-3 border border-dashed border-gray-400 text-gray-600 rounded-lg hover:border-black hover:text-black transition-all flex items-center justify-center gap-2 text-sm font-medium uppercase tracking-wide"
                  >
                    <Plus size={18} />
                    Thêm slot ảnh
                  </button>
                )}
              </div>

              <div className="p-5 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50 hover:border-gray-400 transition-colors">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 uppercase tracking-wide">
                  <Box size={20} className="text-[#D4AF37]" />
                  Model 3D (Tùy chọn)
                </h2>
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-500 mb-3 font-medium uppercase">Hỗ trợ .fbx, .glb, .gltf (Max 50MB)</p>
                    <input
                    type="file"
                    accept=".fbx,.glb,.gltf"
                    onChange={handle3DFileChange}
                    className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-md file:border-0
                        file:text-xs file:font-semibold file:uppercase
                        file:bg-black file:text-white
                        hover:file:bg-gray-800 mb-3"
                    />
                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-gray-200"></div>
                        <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase">Hoặc</span>
                        <div className="flex-grow border-t border-gray-200"></div>
                    </div>
                    <input
                    type="text"
                    value={model3dUrl}
                    onChange={handle3DUrlChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm"
                    placeholder="Dán URL file 3D..."
                    />
                    {(model3dFile || model3dUrl) && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-100 rounded-md flex items-center gap-2">
                        <Tag size={14} className="text-green-600"/>
                        <p className="text-sm text-green-700 font-medium truncate">
                        {model3dFile ? `File: ${model3dFile.name}` : `URL: ${model3dUrl}`}
                        </p>
                    </div>
                    )}
                </div>
              </div>

              <div className="p-5 border border-gray-100 rounded-xl bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2 uppercase tracking-wide border-b border-gray-200 pb-2">
                  <Tag size={20} className="text-[#D4AF37]" />
                  Cấu Hình Kho
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase text-xs tracking-wider">Danh Mục *</label>
                    <div className="relative">
                        <select
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black appearance-none bg-white"
                        required
                        >
                        <option value="">-- Chọn danh mục --</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase text-xs tracking-wider">Số Lượng Tồn Kho *</label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                      placeholder="0"
                      required
                      min="0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-all uppercase text-sm tracking-wide"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="flex-1 bg-black text-white py-3 px-6 rounded-lg hover:bg-gray-900 transition-all flex items-center justify-center gap-2 uppercase text-sm font-bold tracking-wide shadow-lg"
            >
              <Plus size={18} />
              Xác Nhận Thêm Sản Phẩm
            </button>
          </div>
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-700">
                <X size={18} />
                <p>{error}</p>
            </div>
          )}
        </form>
      </div>
    </motion.div>
  );
};

export default AddProduct;
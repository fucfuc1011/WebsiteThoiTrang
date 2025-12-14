import React, { useEffect, useState, useContext, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProductById, addToWishlist, removeFromWishlist, checkPurchaseStatus, getReviews, getAverageRating } from '../services/api';
import { CartContext } from '../context/CartContext';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { Heart, Star, ChevronLeft, ChevronRight, Eye, EyeOff, ShoppingBag, Check, Share2, Truck, ShieldCheck, RefreshCw, X, Move, RotateCw, Type, Image, Palette, ZoomIn, ZoomOut, Download, Undo, Redo, AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline, Copy, Trash2, Layers, Lock, Unlock } from 'lucide-react';
import StarRating from '../components/StarRating';
import ReviewForm from '../components/ReviewForm';
import ThreeD3DViewer from '../components/ThreeD3DViewer';
import TryOnButton from '../components/TryOnButton/TryOnButton';

// Import axios cho upload
import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [availableColors, setAvailableColors] = useState([]);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const { addToCart } = useContext(CartContext);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState({ averageRating: 0, totalReviews: 0 });
  const [reviews, setReviews] = useState([]);
  const [canReview, setCanReview] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('description');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // States cho 3D viewer - ĐÃ CẬP NHẬT
  const [show3D, setShow3D] = useState(false);
  const [selected3DColor, setSelected3DColor] = useState('#ffffff');
  
  // POD Design Tool States - CẢI TIẾN
  const [showDesignTool, setShowDesignTool] = useState(false);
  const [designLayers, setDesignLayers] = useState([]);
  const [layerType, setLayerType] = useState('text');
  const [textContent, setTextContent] = useState('');
  const [textColor, setTextColor] = useState('#000000');
  const [fontSize, setFontSize] = useState(20);
  const [textFont, setTextFont] = useState('Arial');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [selectedLayerId, setSelectedLayerId] = useState(null);
  
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 }); 
  
  // Advanced Design Features
  const [zoom, setZoom] = useState(1);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [textBold, setTextBold] = useState(false);
  const [textItalic, setTextItalic] = useState(false);
  const [textUnderline, setTextUnderline] = useState(false);
  const [textAlign, setTextAlign] = useState('center');
  const [layerOpacity, setLayerOpacity] = useState(1);
  
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState('');
  
  const [showGrid, setShowGrid] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [gridSize] = useState(10);
  const [copiedLayer, setCopiedLayer] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [designTemplates] = useState([
    { id: 1, name: 'Minimalist', layers: [{ type: 'text', content: 'MINIMAL', fontSize: 30, x: 150, y: 150, color: '#000000', font: 'Arial', align: 'center', bold: true, italic: false, underline: false }] },
    { id: 2, name: 'Vintage', layers: [{ type: 'text', content: 'VINTAGE', fontSize: 40, x: 150, y: 130, color: '#8B4513', font: 'Georgia', align: 'center', bold: false, italic: true, underline: true }] },
    { id: 3, name: 'Modern', layers: [{ type: 'text', content: 'MODERN', fontSize: 35, x: 150, y: 140, color: '#FF0000', font: 'Impact', align: 'center', bold: true, italic: false, underline: false }] }
  ]);
  
  const navigate = useNavigate();
  const intervalRef = useRef(null);
  const canvasRef = useRef(null);
  const designAreaRef = useRef(null);

  const availableFonts = [
    'Arial', 'Georgia', 'Times New Roman', 'Courier New', 'Verdana', 
    'Impact', 'Comic Sans MS', 'Palatino', 'Garamond', 'Bookman',
    'Trebuchet MS', 'Arial Black', 'Lucida Console'
  ];

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await getProductById(id);
        setProduct(response.data);
        
        // Parse sizes và colors nếu là string
        if (response.data.sizes && typeof response.data.sizes === 'string') {
          response.data.sizes = JSON.parse(response.data.sizes);
        }
        if (response.data.colors && typeof response.data.colors === 'string') {
          response.data.colors = JSON.parse(response.data.colors);
        }
        
        checkWishlistStatus(response.data.id);
        fetchAverageRating();
        fetchReviews();
        checkReviewEligibility();
        fetchRelatedProducts(response.data);
        setLoading(false);
      } catch (error) {
        console.error('[ProductDetail] Error fetching product:', error.response?.data || error.message);
        toast.error('Lỗi tải sản phẩm: ' + error.message);
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (selectedSize && product) {
      let colors = [];
      if (product.variants && product.variants.length > 0) {
        const variants = product.variants.filter(variant => variant.size === selectedSize);
        colors = [...new Set(variants.map(variant => variant.color))];
      }
      if (colors.length === 0 && product.colors && product.colors.length > 0) {
        colors = product.colors;
      }
      setAvailableColors(colors);
      if (!colors.includes(selectedColor)) {
        setSelectedColor('');
      }
    } else if (product?.colors) {
      setAvailableColors(product.colors);
    }
  }, [selectedSize, product]);

  useEffect(() => {
    if (!product || !product.images || product.images.length === 0) return;

    const startInterval = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setCurrentImageIndex((prevIndex) =>
          prevIndex === product.images.length - 1 ? 0 : prevIndex + 1
        );
      }, 5000);
    };

    if (!show3D) {
      startInterval();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [product, show3D]);

  const checkWishlistStatus = async (productId) => {
    try {
      if (!localStorage.getItem('token')) return;
      const wishlistRes = await fetch('http://localhost:5000/api/wishlist/check/' + productId, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await wishlistRes.json();
      setIsInWishlist(data.isInWishlist);
    } catch (error) {
      console.error('[ProductDetail] Error checking wishlist:', error);
    }
  };

  const fetchAverageRating = async () => {
    try {
      const response = await getAverageRating(id);
      setAverageRating(response.data);
    } catch (err) {
      console.error('Lỗi khi lấy trung bình đánh giá:', err);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await getReviews(id);
      setReviews(response.data.reviews);
    } catch (err) {
      console.error('Lỗi khi lấy đánh giá:', err);
    }
  };

  const fetchRelatedProducts = async (currentProduct) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/products/search?categoryId=${currentProduct.categoryId}`
      );
      const data = await response.json();
      const related = data.products
        .filter((p) => p.id !== parseInt(id))
        .slice(0, 4);
      setRelatedProducts(related);
    } catch (err) {
      console.error('Lỗi khi lấy sản phẩm liên quan:', err);
    }
  };

  const checkReviewEligibility = async () => {
    try {
      if (!localStorage.getItem('token')) return;
      const response = await checkPurchaseStatus(id);
      setCanReview(response.data.canReview);
    } catch (err) {
      console.error('Lỗi khi kiểm tra điều kiện đánh giá:', err);
    }
  };

  const handleWishlistToggle = async () => {
    try {
      if (!localStorage.getItem('token')) {
        toast.info('Bạn cần đăng nhập để thêm vào danh sách yêu thích');
        navigate('/dang-nhap');
        return;
      }
      if (isInWishlist) {
        await removeFromWishlist(product.id);
        toast.success(`Đã xóa khỏi danh sách yêu thích`);
        setIsInWishlist(false);
      } else {
        await addToWishlist(product.id);
        toast.success(`Đã thêm vào danh sách yêu thích`);
        setIsInWishlist(true);
      }
    } catch (error) {
      console.error('[ProductDetail] Error toggling wishlist:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Lỗi khi thao tác với danh sách yêu thích');
    }
  };

  // ============================================================
  // POD Design Handlers
  // ============================================================
  
  const saveToHistory = () => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(designLayers)));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setDesignLayers(JSON.parse(JSON.stringify(history[historyIndex - 1])));
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setDesignLayers(JSON.parse(JSON.stringify(history[historyIndex + 1])));
    }
  };

  const handleAddLayer = () => {
    if (layerType === 'text' && !textContent.trim()) {
      toast.error('Vui lòng nhập nội dung text');
      return;
    }
    if (layerType === 'image' && !uploadedImage) {
      toast.error('Vui lòng chọn hình ảnh');
      return;
    }

    const newLayer = {
      id: Date.now(),
      type: layerType,
      position: 'front',
      x: 200,
      y: 200,
      width: layerType === 'image' ? 100 : 'auto',
      height: layerType === 'image' ? 100 : 'auto',
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true
    };

    if (layerType === 'text') {
      newLayer.content = textContent;
      newLayer.color = textColor;
      newLayer.fontSize = fontSize;
      newLayer.font = textFont;
      newLayer.align = textAlign;
      newLayer.bold = textBold;
      newLayer.italic = textItalic;
      newLayer.underline = textUnderline;
    } else {
      newLayer.imageUrl = uploadedImage;
    }

    const newLayers = [...designLayers, newLayer];
    setDesignLayers(newLayers);
    saveToHistory();
    setTextContent('');
    setUploadedImage(null);
    setSelectedLayerId(newLayer.id);
    toast.success('Đã thêm lớp thiết kế');
  };

  const handleRemoveLayer = (layerId) => {
    const layer = designLayers.find(l => l.id === layerId);
    if (layer?.locked) {
      toast.error('Không thể xóa lớp đã khóa');
      return;
    }
    setDesignLayers(designLayers.filter(layer => layer.id !== layerId));
    setSelectedLayerId(null);
    saveToHistory();
    toast.success('Đã xóa lớp');
  };

  const handleDuplicateLayer = (layerId) => {
    const layer = designLayers.find(l => l.id === layerId);
    if (!layer) return;
    
    const newLayer = {
      ...JSON.parse(JSON.stringify(layer)),
      id: Date.now(),
      x: layer.x + 20,
      y: layer.y + 20
    };
    
    setDesignLayers([...designLayers, newLayer]);
    saveToHistory();
    toast.success('Đã nhân bản lớp');
  };

  const handleCopyLayer = (layerId) => {
    const layer = designLayers.find(l => l.id === layerId);
    if (!layer) return;
    setCopiedLayer(JSON.parse(JSON.stringify(layer)));
    toast.success('Đã copy lớp');
  };

  const handlePasteLayer = () => {
    if (!copiedLayer) {
      toast.error('Không có lớp nào được copy');
      return;
    }
    const newLayer = {
      ...copiedLayer,
      id: Date.now(),
      x: copiedLayer.x + 20,
      y: copiedLayer.y + 20
    };
    setDesignLayers([...designLayers, newLayer]);
    saveToHistory();
    toast.success('Đã dán lớp');
  };

  const handleLockToggle = (layerId) => {
    setDesignLayers(layers =>
      layers.map(layer =>
        layer.id === layerId ? { ...layer, locked: !layer.locked } : layer
      )
    );
    saveToHistory();
  };

  const handleVisibilityToggle = (layerId) => {
    setDesignLayers(layers =>
      layers.map(layer =>
        layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
      )
    );
    saveToHistory();
  };

  const updateSelectedLayer = (updates) => {
    if (!selectedLayerId) return;
    
    setDesignLayers(layers =>
      layers.map(layer =>
        layer.id === selectedLayerId ? { ...layer, ...updates } : layer
      )
    );
    saveToHistory();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File quá lớn (max 5MB)');
      return;
    }
    
    const reader = new FileReader();
    reader.onloadend = () => setUploadedImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCanvasMouseDown = (e, layerId) => {
    e.preventDefault();
    e.stopPropagation();

    const layer = designLayers.find(l => l.id === layerId);
    if (layer?.locked) return;

    setSelectedLayerId(layerId);
    
    const target = e.target;
    if (target.className.includes('cursor-')) {
      setIsResizing(true);
      const direction = target.className.split(' ').find(c => c.startsWith('cursor-')).replace('cursor-', '').replace('-resize', '');
      setResizeDirection(direction);
      setLastMousePos({ x: e.clientX, y: e.clientY });
      return;
    }
    
    setIsDragging(true);
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    
    const currentMouseX = (e.clientX - rect.left) / zoom;
    const currentMouseY = (e.clientY - rect.top) / zoom;
    
    setLastMousePos({ x: currentMouseX, y: currentMouseY });
  };

  const handleCanvasMouseMove = (e) => {
    if (!isDragging && !isResizing) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    
    const layer = designLayers.find(l => l.id === selectedLayerId);
    if (!layer || layer.locked) return;

    if (isDragging) {
      const currentMouseX = (e.clientX - rect.left) / zoom;
      const currentMouseY = (e.clientY - rect.top) / zoom;

      const deltaX = currentMouseX - lastMousePos.x;
      const deltaY = currentMouseY - lastMousePos.y;
      
      setDesignLayers(layers =>
        layers.map(l => {
          if (l.id === selectedLayerId) {
            let newX = l.x + deltaX;
            let newY = l.y + deltaY;
            
            if (snapToGrid) {
              newX = Math.round(newX / gridSize) * gridSize;
              newY = Math.round(newY / gridSize) * gridSize;
            }
            
            return { ...l, x: newX, y: newY };
          }
          return l;
        })
      );
      
      setLastMousePos({ x: currentMouseX, y: currentMouseY });
      
    } else if (isResizing && layer.type === 'image') {
      const mouseDeltaX = e.clientX - lastMousePos.x;
      const mouseDeltaY = e.clientY - lastMousePos.y;
      
      let newWidth = layer.width;
      let newHeight = layer.height;
      
      const scaleFactor = 1 / zoom; 
      
      switch (resizeDirection) {
        case 'se':
          newWidth += mouseDeltaX * 2 * scaleFactor;
          newHeight += mouseDeltaY * 2 * scaleFactor;
          break;
        case 'sw':
          newWidth -= mouseDeltaX * 2 * scaleFactor;
          newHeight += mouseDeltaY * 2 * scaleFactor;
          break;
        case 'ne':
          newWidth += mouseDeltaX * 2 * scaleFactor;
          newHeight -= mouseDeltaY * 2 * scaleFactor;
          break;
        case 'nw':
          newWidth -= mouseDeltaX * 2 * scaleFactor;
          newHeight -= mouseDeltaY * 2 * scaleFactor;
          break;
        default:
          break;
      }

      newWidth = Math.max(10, newWidth); 
      newHeight = Math.max(10, newHeight);

      setDesignLayers(layers =>
        layers.map(l => 
          l.id === selectedLayerId ? { ...l, width: newWidth, height: newHeight } : l
        )
      );

      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleCanvasMouseUp = () => {
    if (isDragging || isResizing) {
      saveToHistory();
    }
    setIsDragging(false);
    setIsResizing(false);
    setResizeDirection('');
    setLastMousePos({ x: 0, y: 0 }); 
  };

  const handleZoomIn = () => {
    setZoom(Math.min(zoom + 0.1, 3));
  };

  const handleZoomOut = () => {
    setZoom(Math.max(zoom - 0.1, 0.5));
  };

  const handleZoomReset = () => {
    setZoom(1);
  };

  const handleExportDesign = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      toast.error('Không tìm thấy canvas');
      return;
    }
    
    if (designLayers.length === 0) {
      toast.error('Chưa có thiết kế nào để xuất');
      return;
    }
    
    const EXPORT_SIZE = 800;
    const canvasSize = 400;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = EXPORT_SIZE;
    exportCanvas.height = EXPORT_SIZE;
    const ctx = exportCanvas.getContext('2d', { willReadFrequently: true });
    const scale = EXPORT_SIZE / canvasSize;
    
    // White background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);
    
    let loadedImages = 0;
    const totalImages = 1 + designLayers.filter(l => l.type === 'image').length;
    
    const checkAllLoaded = () => {
      loadedImages++;
      if (loadedImages === totalImages) {
        // Tất cả ảnh đã load xong, export
        try {
          const link = document.createElement('a');
          link.download = `design-${product.name}-${Date.now()}.png`;
          link.href = exportCanvas.toDataURL('image/png');
          link.click();
          toast.success('Đã xuất thiết kế thành công!');
        } catch (err) {
          console.error('[Export] Error:', err);
          toast.error('Lỗi xuất thiết kế: ' + err.message);
        }
      }
    };
    
    // Load product background
    if (product && (product.image || images[0])) {
      const img = new window.Image(); // FIX: Sử dụng window.Image thay vì Image
      img.crossOrigin = "anonymous"; // QUAN TRỌNG: chữ thường
      
      img.onload = () => {
        try {
          ctx.drawImage(img, 0, 0, EXPORT_SIZE, EXPORT_SIZE);
          
          // Draw all text layers first
          designLayers.forEach(layer => {
            if (!layer.visible || layer.type !== 'text') return;
            
            ctx.save();
            ctx.globalAlpha = layer.opacity || 1;
            
            const layerX = layer.x * scale;
            const layerY = layer.y * scale;

            ctx.translate(layerX, layerY);
            ctx.rotate((layer.rotation || 0) * Math.PI / 180);
            
            const fontSizeScaled = layer.fontSize * scale;
            ctx.font = `${layer.bold ? 'bold' : ''} ${layer.italic ? 'italic' : ''} ${fontSizeScaled}px ${layer.font}`;
            ctx.fillStyle = layer.color;
            ctx.textAlign = layer.align === 'center' ? 'center' : (layer.align === 'left' ? 'left' : 'right');
            ctx.textBaseline = 'middle';
            
            ctx.fillText(layer.content, 0, 0);

            if (layer.underline) {
              const metrics = ctx.measureText(layer.content);
              const underlineY = fontSizeScaled / 2 + 2; 
              ctx.beginPath();
              
              let startX = 0;
              if (layer.align === 'left') startX = 0;
              else if (layer.align === 'right') startX = -metrics.width;
              else startX = -metrics.width / 2;
              
              ctx.moveTo(startX, underlineY);
              ctx.lineTo(startX + metrics.width, underlineY);
              ctx.strokeStyle = layer.color;
              ctx.lineWidth = 1 * scale;
              ctx.stroke();
            }
            
            ctx.restore();
          });
          
          checkAllLoaded();
        } catch (err) {
          console.error('[Export] Error drawing background:', err);
          toast.error('Lỗi vẽ hình nền');
        }
      };
      
      img.onerror = (err) => {
        console.error('[Export] Error loading background image:', err);
        toast.error('Lỗi tải hình nền. Đang xuất không có hình nền...');
        checkAllLoaded(); // Vẫn tiếp tục export
      };
      
      // SỬ DỤNG DATA URL THAY VÌ DIRECT URL để tránh CORS
      const imageUrl = product.image || images[0];
      if (imageUrl.startsWith('http')) {
        // Nếu là URL từ server, dùng proxy hoặc convert sang base64
        img.src = imageUrl;
      } else {
        img.src = imageUrl;
      }
    } else {
      checkAllLoaded();
    }
    
    // Load image layers
    const imageLayers = designLayers.filter(l => l.type === 'image' && l.visible);
    
    if (imageLayers.length === 0 && totalImages === 1) {
      // Không có image layer nào
      return;
    }
    
    imageLayers.forEach((layer, index) => {
      const imgLayer = new window.Image(); // FIX: Sử dụng window.Image
      imgLayer.crossOrigin = "anonymous"; // QUAN TRỌNG: chữ thường
      
      imgLayer.onload = () => {
        try {
          ctx.save();
          ctx.globalAlpha = layer.opacity || 1;
          
          const layerX = layer.x * scale;
          const layerY = layer.y * scale;
          
          ctx.translate(layerX, layerY);
          ctx.rotate((layer.rotation || 0) * Math.PI / 180);
          
          const drawWidth = layer.width * scale;
          const drawHeight = layer.height * scale;
          
          ctx.drawImage(imgLayer, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
          ctx.restore();
          
          checkAllLoaded();
        } catch (err) {
          console.error('[Export] Error drawing image layer:', err);
          checkAllLoaded();
        }
      };
      
      imgLayer.onerror = (err) => {
        console.error('[Export] Error loading image layer:', err);
        toast.error(`Lỗi tải ảnh layer ${index + 1}`);
        checkAllLoaded();
      };
      
      imgLayer.src = layer.imageUrl;
    });
  };

  const handleLoadTemplate = (template) => {
    setDesignLayers(JSON.parse(JSON.stringify(template.layers)));
    saveToHistory();

    if (template.layers.length === 1) {
      const layer = template.layers[0];
      if (layer.type === 'text') {
        setLayerType('text');
        setTextContent(layer.content || '');
        setTextColor(layer.color || '#000000');
        setFontSize(layer.fontSize || 20);
        setTextFont(layer.font || 'Arial');
        setTextAlign(layer.align || 'center');
        setTextBold(layer.bold || false);
        setTextItalic(layer.italic || false);
        setTextUnderline(layer.underline || false);
      } else if (layer.type === 'image') {
        setLayerType('image');
        setUploadedImage(layer.imageUrl || null);
      }
    } else {
      setTextContent('');
      setUploadedImage(null);
      setLayerType('text'); 
    }

    toast.success(`Đã tải mẫu ${template.name}`);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!showDesignTool) return;
      
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        handleRedo();
      }
      
      if (e.key === 'Delete' && selectedLayerId) {
        handleRemoveLayer(selectedLayerId);
      }
      
      if ((e.ctrlKey || e.metaKey) && e.key === 'c' && selectedLayerId) {
        e.preventDefault();
        handleCopyLayer(selectedLayerId);
      }
      
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        e.preventDefault();
        handlePasteLayer();
      }
      
      if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedLayerId) {
        e.preventDefault();
        handleDuplicateLayer(selectedLayerId);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLayerId, showDesignTool, historyIndex, designLayers]);

  const handleAddToCart = async () => {
    const productId = Number(product?.id); 

    if (!product || !productId) {
      toast.error('Thông tin sản phẩm không hợp lệ');
      return;
    }
    if (!selectedSize) {
      toast.error('Vui lòng chọn kích thước');
      return;
    }
    if (!selectedColor) {
      toast.error('Vui lòng chọn màu sắc');
      return;
    }
    if (quantity < 1 || !Number.isInteger(quantity)) {
      toast.error('Số lượng phải là số nguyên lớn hơn 0');
      return;
    }

    try {
      let designData = null;
      if (designLayers.length > 0) {
        designData = {
          shirtSlug: 'ct220',
          layers: designLayers
        };
      }
      
      await addToCart(productId, quantity, selectedSize, selectedColor, designData);

      if (designData) {
        toast.success('Đã thêm sản phẩm tùy chỉnh vào giỏ hàng!');
      } else {
        toast.success(`Đã thêm ${product.name} vào giỏ hàng!`);
      }
      
      setShowDesignTool(false);
      setDesignLayers([]);
      setSelectedLayerId(null);
      setHistory([]);
      setHistoryIndex(-1);
      
    } catch (err) {
      console.error('[ProductDetail] Error adding to cart:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Lỗi thêm vào giỏ hàng');
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/gio-hang');
  };

  const handlePrevImage = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
    startInterval();
  };

  const handleNextImage = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setCurrentImageIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
    startInterval();
  };

  const startInterval = () => {
    if (!product || !product.images || product.images.length === 0) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === product.images.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);
  };

  // 3D Toggle Handler - ĐÃ CẬP NHẬT
  const handle3DToggle = () => {
    setShow3D(!show3D);
    if (!show3D) {
      if (intervalRef.current) clearInterval(intervalRef.current);
    } else {
      startInterval();
    }
  };

  const handle3DColorChange = (color) => {
    setSelected3DColor(color);
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        size={16}
        className={i < Math.floor(rating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}
      />
    ));
  };

  const images = product?.images && product.images.length > 0
    ? product.images
    : [product?.image || 'https://via.placeholder.com/400x600'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-sm uppercase tracking-widest text-gray-500">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-xl font-light uppercase tracking-wider text-gray-800 mb-4">Sản phẩm không tồn tại</p>
          <Link to="/" className="inline-block px-8 py-3 bg-black text-white text-xs uppercase tracking-widest hover:bg-[#D4AF37] transition-colors">
            Về Trang Chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>{product.name} - XYZ Fashion</title>
        <meta name="description" content={product.description} />
      </Helmet>

      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center text-xs uppercase tracking-wider text-gray-500">
            <Link to="/" className="hover:text-black transition-colors">Trang Chủ</Link>
            <span className="mx-2">/</span>
            <Link to="/san-pham" className="hover:text-black transition-colors">Sản Phẩm</Link>
            <span className="mx-2">/</span>
            <span className="text-black">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Product Main Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Image/3D Viewer Section */}
          <div className="space-y-4">
            {/* Toggle Button cho 3D - ĐÃ CẬP NHẬT */}
            {product.model3d && (
              <div className="flex justify-center mb-4">
                <button
                  onClick={handle3DToggle}
                  className={`flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-[3px] transition-all duration-300 ${
                    show3D
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-black hover:bg-gray-200'
                  }`}
                >
                  {show3D ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                  {show3D ? 'Xem ảnh thường' : 'Xem 3D'}
                </button>
              </div>
            )}

            {/* 3D Viewer hoặc Image Gallery - ĐÃ CẬP NHẬT */}
            {show3D && product.model3d ? (
              <div className="w-full bg-gray-50 rounded-lg overflow-hidden">
                <ThreeD3DViewer
                  modelUrl={product.model3d}
                  selectedColor={selected3DColor}
                  onColorChange={handle3DColorChange}
                  width="100%"
                  height={500}
                />
              </div>
            ) : (
              <>
                {/* Main Image */}
                <div 
                  className="relative aspect-[3/4] bg-gray-50 overflow-hidden group"
                  onMouseEnter={() => {
                    if (intervalRef.current) clearInterval(intervalRef.current);
                  }}
                  onMouseLeave={startInterval}
                >
                  {images.length > 0 ? (
                    <>
                      <img
                        src={images[currentImageIndex]}
                        alt={product.name}
                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                      />
                      {images.length > 1 && (
                        <>
                          <button
                            onClick={handlePrevImage}
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-sm hover:bg-white flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                            aria-label="Previous image"
                          >
                            <ChevronLeft className="w-6 h-6 text-black" strokeWidth={1.5} />
                          </button>
                          <button
                            onClick={handleNextImage}
                            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-sm hover:bg-white flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                            aria-label="Next image"
                          >
                            <ChevronRight className="w-6 h-6 text-black" strokeWidth={1.5} />
                          </button>
                        </>
                      )}
                      
                      {/* Wishlist Button */}
                      <button
                        onClick={handleWishlistToggle}
                        className={`absolute top-4 right-4 w-12 h-12 bg-white/90 backdrop-blur-sm hover:bg-white flex items-center justify-center transition-all ${
                          isInWishlist ? 'text-black' : 'text-gray-400 hover:text-black'
                        }`}
                        aria-label={isInWishlist ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'}
                      >
                        <Heart size={20} fill={isInWishlist ? 'currentColor' : 'none'} strokeWidth={1.5} />
                      </button>
                      
                      {/* Discount Badge */}
                      {product.discount_price && (
                        <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 text-xs font-bold uppercase tracking-wider">
                          -{Math.round((1 - product.discount_price / product.price) * 100)}%
                        </div>
                      )}
                      
                      {/* Dot Indicators */}
                      {images.length > 1 && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                          {images.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => {
                                if (intervalRef.current) clearInterval(intervalRef.current);
                                setCurrentImageIndex(index);
                                startInterval();
                              }}
                              className={`w-2 h-2 rounded-full transition-all ${
                                currentImageIndex === index ? 'bg-black w-6' : 'bg-gray-300'
                              }`}
                              aria-label={`Ảnh ${index + 1}`}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      <p className="text-sm uppercase tracking-wider">Không có hình ảnh</p>
                    </div>
                  )}
                </div>

                {/* Thumbnail Images */}
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-3">
                    {images.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          if (intervalRef.current) clearInterval(intervalRef.current);
                          setCurrentImageIndex(index);
                          startInterval();
                        }}
                        className={`aspect-square overflow-hidden transition-all ${
                          currentImageIndex === index 
                            ? 'ring-2 ring-black' 
                            : 'opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-8">
            {/* Header */}
            <div className="pb-8 border-b border-gray-200">
              <h1 className="text-3xl font-light uppercase tracking-[4px] text-black mb-4 leading-tight">
                {product.name}
              </h1>
              
              {/* Rating */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                  {Array(5).fill().map((_, i) => (
                    <Star 
                      key={i}
                      size={16}
                      className={i < Math.round(averageRating.averageRating) ? 'text-[#D4AF37]' : 'text-gray-200'}
                      fill={i < Math.round(averageRating.averageRating) ? 'currentColor' : 'none'}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500 uppercase tracking-wider">
                  {averageRating.totalReviews} đánh giá
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-4">
                {product.discount_price ? (
                  <>
                    <p className="text-3xl font-light text-black tracking-wide">
                      {product.discount_price.toLocaleString()} VNĐ
                    </p>
                    <p className="text-xl text-gray-400 line-through font-light">
                      {product.price.toLocaleString()} VNĐ
                    </p>
                    <span className="px-3 py-1 bg-black text-white text-xs font-bold uppercase tracking-wider">
                      -{Math.round((1 - product.discount_price / product.price) * 100)}%
                    </span>
                  </>
                ) : (
                  <p className="text-3xl font-light text-black tracking-wide">
                    {product.price.toLocaleString()} VNĐ
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="text-sm text-gray-600 leading-relaxed font-light">
              {product.description}
            </div>

            {/* Size Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-black mb-3">
                Kích thước
              </label>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes?.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-3 text-xs font-bold uppercase tracking-wider transition-all ${
                      selectedSize === size
                        ? 'bg-black text-white'
                        : 'bg-gray-50 text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selection */}
            {availableColors.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-black mb-3">
                  Màu sắc
                </label>
                <div className="flex flex-wrap gap-3">
                  {availableColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-6 py-3 text-xs font-medium uppercase tracking-wider transition-all ${
                        selectedColor === color
                          ? 'bg-black text-white'
                          : 'bg-gray-50 text-gray-800 hover:bg-gray-100 border border-gray-200'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-black mb-3">
                Số lượng
              </label>
              <div className="flex items-center border border-gray-200 w-36">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-lg font-light">−</span>
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="flex-1 text-center py-3 border-x border-gray-200 focus:outline-none font-light"
                  min="1"
                />
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-lg font-light">+</span>
                </button>
              </div>
            </div>

            {/* POD Design Toggle */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <button
                onClick={() => setShowDesignTool(!showDesignTool)}
                className="w-full flex items-center justify-between"
              >
                <div className="flex items-center space-x-2">
                  <Palette className="text-[#D4AF37]" size={20} />
                  <span className="font-semibold">Tùy chỉnh thiết kế</span>
                </div>
                <ChevronRight className={`transform transition-transform ${showDesignTool ? 'rotate-90' : ''}`} size={20} />
              </button>
              {designLayers.length > 0 && (
                <p className="mt-2 text-sm text-gray-600">
                  Đã có {designLayers.length} lớp thiết kế
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-4">
              <button
                onClick={handleAddToCart}
                disabled={!selectedSize || !selectedColor}
                className="w-full bg-black text-white py-4 text-xs font-bold uppercase tracking-[3px] hover:bg-[#D4AF37] transition-all disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <ShoppingBag size={18} strokeWidth={1.5} />
                Thêm vào giỏ hàng
              </button>

              <div className="flex gap-3">
                <button
                  onClick={handleBuyNow}
                  disabled={!selectedSize || !selectedColor}
                  className="flex-1 bg-white text-black border-2 border-black py-4 text-xs font-bold uppercase tracking-[3px] hover:bg-black hover:text-white transition-all disabled:border-gray-300 disabled:text-gray-300 disabled:cursor-not-allowed"
                >
                  Mua ngay
                </button>
                
                <TryOnButton product={product} />
                
                <button
                  onClick={handleWishlistToggle}
                  className="px-6 border-2 border-gray-200 hover:border-black transition-colors group"
                  aria-label="Add to wishlist"
                >
                  <Heart 
                    size={20} 
                    className={`${isInWishlist ? 'fill-black text-black' : 'text-gray-400 group-hover:text-black'} transition-colors`}
                    strokeWidth={1.5}
                  />
                </button>
              </div>
            </div>

            {/* Additional Info */}
            <div className="space-y-4 pt-6 border-t border-gray-200">
              <div className="flex items-start gap-4 text-xs text-gray-600">
                <Truck size={20} className="flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-black uppercase tracking-wider mb-1">Miễn phí vận chuyển</p>
                  <p className="font-light leading-relaxed">Cho đơn hàng từ 500.000 VNĐ trong nội thành</p>
                </div>
              </div>
              <div className="flex items-start gap-4 text-xs text-gray-600">
                <RefreshCw size={20} className="flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-black uppercase tracking-wider mb-1">Đổi trả dễ dàng</p>
                  <p className="font-light leading-relaxed">Trong vòng 7 ngày nếu có lỗi từ nhà sản xuất</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* POD Design Tool */}
        {showDesignTool && (
          <div className="mt-8 border rounded-lg p-6 bg-gray-50">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Công cụ thiết kế</h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setPreviewMode(!previewMode)}
                  className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  {previewMode ? 'Chỉnh sửa' : 'Xem trước'}
                </button>
                <button
                  onClick={() => {
                    setShowDesignTool(false);
                    setDesignLayers([]);
                    setSelectedLayerId(null);
                  }}
                  className="p-2 hover:bg-gray-200 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Design Canvas */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  {/* Zoom Controls */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleZoomOut}
                        className="p-2 bg-gray-100 rounded hover:bg-gray-200"
                        disabled={zoom <= 0.5}
                      >
                        <ZoomOut size={16} />
                      </button>
                      <span className="text-sm font-medium">{Math.round(zoom * 100)}%</span>
                      <button
                        onClick={handleZoomIn}
                        className="p-2 bg-gray-100 rounded hover:bg-gray-200"
                        disabled={zoom >= 3}
                      >
                        <ZoomIn size={16} />
                      </button>
                      <button
                        onClick={handleZoomReset}
                        className="px-3 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200"
                      >
                        Reset
                      </button>
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="flex items-center space-x-2 text-sm">
                        <input
                          type="checkbox"
                          checked={showGrid}
                          onChange={(e) => setShowGrid(e.target.checked)}
                          className="rounded"
                        />
                        <span>Lưới</span>
                      </label>
                      <label className="flex items-center space-x-2 text-sm">
                        <input
                          type="checkbox"
                          checked={snapToGrid}
                          onChange={(e) => setSnapToGrid(e.target.checked)}
                          className="rounded"
                        />
                        <span>Snap</span>
                      </label>
                    </div>
                  </div>

                  {/* Canvas Area */}
                  <div 
                    ref={designAreaRef}
                    className="relative overflow-hidden bg-gray-100 rounded-lg"
                    style={{ height: '500px' }}
                  >
                    <div
                      ref={canvasRef}
                      className="relative mx-auto bg-white shadow-lg"
                      style={{
                        width: '400px',
                        height: '400px',
                        transform: `scale(${zoom})`,
                        transformOrigin: 'center',
                        backgroundImage: showGrid ? `repeating-linear-gradient(
                          0deg,
                          #f0f0f0,
                          #f0f0f0 1px,
                          transparent 1px,
                          transparent ${gridSize}px
                        ), repeating-linear-gradient(
                          90deg,
                          #f0f0f0,
                          #f0f0f0 1px,
                          transparent 1px,
                          transparent ${gridSize}px
                        )` : 'none',
                        cursor: isDragging ? 'grabbing' : (isResizing ? resizeDirection : 'default'),
                        pointerEvents: previewMode ? 'none' : 'auto'
                      }}
                      onMouseMove={handleCanvasMouseMove}
                      onMouseUp={handleCanvasMouseUp}
                      onMouseLeave={handleCanvasMouseUp}
                    >
                      {/* Product Background */}
                      <img
                        src={product.image || images[0]}
                        alt={product.name}
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ pointerEvents: 'none' }}
                      />
                      
                      {/* Design Layers */}
                      {designLayers.map((layer) => (
                        <div
                          key={layer.id}
                          className={`absolute ${selectedLayerId === layer.id ? 'ring-2 ring-blue-500' : ''} ${layer.locked ? 'opacity-50' : ''}`}
                          style={{
                            left: `${layer.x}px`,
                            top: `${layer.y}px`,
                            transform: `translate(-50%, -50%) rotate(${layer.rotation || 0}deg)`,
                            opacity: layer.visible === false ? 0.3 : (layer.opacity || 1),
                            cursor: layer.locked || isResizing ? 'not-allowed' : (selectedLayerId === layer.id ? 'grab' : 'pointer'),
                            pointerEvents: layer.locked || previewMode || isResizing ? 'none' : 'auto'
                          }}
                          onMouseDown={(e) => handleCanvasMouseDown(e, layer.id)}
                        >
                          {layer.type === 'text' ? (
                            <div
                              style={{
                                color: layer.color,
                                fontSize: `${layer.fontSize}px`,
                                fontFamily: layer.font,
                                textAlign: layer.align,
                                fontWeight: layer.bold ? 'bold' : 'normal',
                                fontStyle: layer.italic ? 'italic' : 'normal',
                                textDecoration: layer.underline ? 'underline' : 'none',
                                userSelect: 'none',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {layer.content}
                            </div>
                          ) : (
                            <img
                              src={layer.imageUrl}
                              alt="Design"
                              style={{
                                width: `${layer.width}px`,
                                height: `${layer.height}px`,
                                objectFit: 'contain',
                                userSelect: 'none'
                              }}
                              draggable={false}
                            />
                          )}
                          
                          {/* Resize Handles for Images */}
                          {layer.type === 'image' && selectedLayerId === layer.id && !layer.locked && !previewMode && (
                            <>
                              <div 
                                className="absolute -top-2 -left-2 w-4 h-4 bg-blue-500 rounded-full cursor-nw-resize"
                                onMouseDown={(e) => handleCanvasMouseDown(e, layer.id)} 
                                style={{ pointerEvents: 'auto', transform: 'translate(-50%, -50%)' }}
                              />
                              <div 
                                className="absolute -top-2 -right-2 w-4 h-4 bg-blue-500 rounded-full cursor-ne-resize"
                                onMouseDown={(e) => handleCanvasMouseDown(e, layer.id)}
                                style={{ pointerEvents: 'auto', transform: 'translate(50%, -50%)' }}
                              />
                              <div 
                                className="absolute -bottom-2 -left-2 w-4 h-4 bg-blue-500 rounded-full cursor-sw-resize"
                                onMouseDown={(e) => handleCanvasMouseDown(e, layer.id)}
                                style={{ pointerEvents: 'auto', transform: 'translate(-50%, 50%)' }}
                              />
                              <div 
                                className="absolute -bottom-2 -right-2 w-4 h-4 bg-blue-500 rounded-full cursor-se-resize"
                                onMouseDown={(e) => handleCanvasMouseDown(e, layer.id)}
                                style={{ pointerEvents: 'auto', transform: 'translate(50%, 50%)' }}
                              />
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* History Controls */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={handleUndo}
                        className="p-2 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50"
                        disabled={historyIndex <= 0}
                        title="Hoàn tác (Ctrl+Z)"
                      >
                        <Undo size={16} />
                      </button>
                      <button
                        onClick={handleRedo}
                        className="p-2 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50"
                        disabled={historyIndex >= history.length - 1}
                        title="Làm lại (Ctrl+Shift+Z)"
                      >
                        <Redo size={16} />
                      </button>
                    </div>
                    <button
                      onClick={handleExportDesign}
                      className="flex items-center space-x-2 px-4 py-2 bg-[#D4AF37] text-white rounded-lg hover:bg-[#C19F2C]"
                    >
                      <Download size={16} />
                      <span>Xuất thiết kế</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Design Controls */}
              <div className="space-y-4">
                {/* Templates */}
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <h3 className="font-semibold mb-3">Mẫu thiết kế</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {designTemplates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => handleLoadTemplate(template)}
                        className="p-2 border rounded hover:bg-gray-50 text-sm"
                      >
                        {template.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Layer Type Selection */}
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <h3 className="font-semibold mb-3">Thêm lớp mới</h3>
                  <div className="flex space-x-2 mb-4">
                    <button
                      onClick={() => setLayerType('text')}
                      className={`flex-1 py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 ${
                        layerType === 'text' ? 'bg-[#D4AF37] text-white' : 'bg-gray-100'
                      }`}
                    >
                      <Type size={16} />
                      <span>Text</span>
                    </button>
                    <button
                      onClick={() => setLayerType('image')}
                      className={`flex-1 py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 ${
                        layerType === 'image' ? 'bg-[#D4AF37] text-white' : 'bg-gray-100'
                      }`}
                    >
                      <Image size={16} />
                      <span>Hình ảnh</span>
                    </button>
                  </div>

                  {/* Text Controls */}
                  {layerType === 'text' ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={textContent}
                        onChange={(e) => setTextContent(e.target.value)}
                        placeholder="Nhập văn bản"
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                      />
                      
                      <select
                        value={textFont}
                        onChange={(e) => setTextFont(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                      >
                        {availableFonts.map(font => (
                          <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>
                        ))}
                      </select>

                      <div className="flex space-x-2">
                        <input
                          type="color"
                          value={textColor}
                          onChange={(e) => setTextColor(e.target.value)}
                          className="w-12 h-10 rounded cursor-pointer"
                        />
                        <input
                          type="number"
                          value={fontSize}
                          onChange={(e) => setFontSize(parseInt(e.target.value) || 20)}
                          min="8"
                          max="100"
                          className="flex-1 px-3 py-2 border rounded-lg"
                          placeholder="Size"
                        />
                      </div>

                      {/* Text Style Buttons */}
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setTextBold(!textBold)}
                          className={`p-2 rounded ${textBold ? 'bg-gray-200' : 'bg-gray-100'} hover:bg-gray-200`}
                          title="Đậm"
                        >
                          <Bold size={16} />
                        </button>
                        <button
                          onClick={() => setTextItalic(!textItalic)}
                          className={`p-2 rounded ${textItalic ? 'bg-gray-200' : 'bg-gray-100'} hover:bg-gray-200`}
                          title="Nghiêng"
                        >
                          <Italic size={16} />
                        </button>
                        <button
                          onClick={() => setTextUnderline(!textUnderline)}
                          className={`p-2 rounded ${textUnderline ? 'bg-gray-200' : 'bg-gray-100'} hover:bg-gray-200`}
                          title="Gạch dưới"
                        >
                          <Underline size={16} />
                        </button>
                      </div>

                      {/* Text Alignment */}
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setTextAlign('left')}
                          className={`flex-1 p-2 rounded ${textAlign === 'left' ? 'bg-gray-200' : 'bg-gray-100'} hover:bg-gray-200`}
                        >
                          <AlignLeft size={16} className="mx-auto" />
                        </button>
                        <button
                          onClick={() => setTextAlign('center')}
                          className={`flex-1 p-2 rounded ${textAlign === 'center' ? 'bg-gray-200' : 'bg-gray-100'} hover:bg-gray-200`}
                        >
                          <AlignCenter size={16} className="mx-auto" />
                        </button>
                        <button
                          onClick={() => setTextAlign('right')}
                          className={`flex-1 p-2 rounded ${textAlign === 'right' ? 'bg-gray-200' : 'bg-gray-100'} hover:bg-gray-200`}
                        >
                          <AlignRight size={16} className="mx-auto" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="w-full text-sm"
                      />
                      {uploadedImage && (
                        <img
                          src={uploadedImage}
                          alt="Preview"
                          className="w-full h-32 object-contain bg-gray-100 rounded"
                        />
                      )}
                    </div>
                  )}

                  <button
                    onClick={handleAddLayer}
                    className="w-full mt-4 bg-[#D4AF37] text-white py-2 rounded-lg hover:bg-[#C19F2C] transition-colors"
                  >
                    Thêm lớp
                  </button>
                </div>

                {/* Layer List */}
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <h3 className="font-semibold mb-3 flex items-center justify-between">
                    <span>Danh sách lớp</span>
                    <Layers size={16} />
                  </h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {designLayers.map((layer) => (
                      <div
                        key={layer.id}
                        className={`p-2 border rounded-lg cursor-pointer transition-colors ${
                          selectedLayerId === layer.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedLayerId(layer.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {layer.type === 'text' ? <Type size={14} /> : <Image size={14} />}
                            <span className="text-sm truncate">
                              {layer.type === 'text' ? layer.content : 'Hình ảnh'}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleVisibilityToggle(layer.id);
                              }}
                              className="p-1 hover:bg-gray-200 rounded"
                            >
                              {layer.visible !== false ? <Eye size={14} /> : <EyeOff size={14} />}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLockToggle(layer.id);
                              }}
                              className="p-1 hover:bg-gray-200 rounded"
                            >
                              {layer.locked ? <Lock size={14} /> : <Unlock size={14} />}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDuplicateLayer(layer.id);
                              }}
                              className="p-1 hover:bg-gray-200 rounded"
                              title="Nhân bản"
                            >
                              <Copy size={14} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveLayer(layer.id);
                              }}
                              className="p-1 hover:bg-gray-200 rounded text-red-500"
                              disabled={layer.locked}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {designLayers.length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-4">
                        Chưa có lớp nào
                      </p>
                    )}
                  </div>
                </div>

                {/* Selected Layer Properties */}
                {selectedLayerId && (
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <h3 className="font-semibold mb-3">Thuộc tính lớp</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm text-gray-600">Độ trong suốt</label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={designLayers.find(l => l.id === selectedLayerId)?.opacity || 1}
                          onChange={(e) => updateSelectedLayer({ opacity: parseFloat(e.target.value) })}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">Góc xoay</label>
                        <input
                          type="range"
                          min="-180"
                          max="180"
                          value={designLayers.find(l => l.id === selectedLayerId)?.rotation || 0}
                          onChange={(e) => updateSelectedLayer({ rotation: parseInt(e.target.value) })}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tabs Section */}
        <div className="border-t border-gray-200 mb-16">
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              <button 
                onClick={() => setActiveTab('description')}
                className={`px-8 py-5 text-xs font-bold uppercase tracking-[3px] whitespace-nowrap transition-colors ${
                  activeTab === 'description' 
                    ? 'text-black border-b-2 border-black' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                Chi tiết sản phẩm
              </button>
              
              <button 
                onClick={() => setActiveTab('reviews')}
                className={`px-8 py-5 text-xs font-bold uppercase tracking-[3px] whitespace-nowrap transition-colors ${
                  activeTab === 'reviews' 
                    ? 'text-black border-b-2 border-black' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                Đánh giá ({averageRating.totalReviews})
              </button>

              <button 
                onClick={() => setActiveTab('shipping')}
                className={`px-8 py-5 text-xs font-bold uppercase tracking-[3px] whitespace-nowrap transition-colors ${
                  activeTab === 'shipping' 
                    ? 'text-black border-b-2 border-black' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                Vận chuyển & Đổi trả
              </button>
            </div>
          </div>
          
          <div className="py-12">
            {activeTab === 'description' && (
              <div className="max-w-4xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-black mb-6 pb-3 border-b border-gray-200">
                      Đặc điểm nổi bật
                    </h4>
                    <ul className="space-y-3 text-sm text-gray-600 font-light leading-relaxed">
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Chất liệu cao cấp, bền đẹp theo thời gian</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Thiết kế thời trang, phù hợp xu hướng</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Đường may tỉ mỉ, chắc chắn</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Dễ dàng kết hợp với nhiều trang phục khác</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Phù hợp nhiều hoàn cảnh: đi làm, đi chơi, dạo phố</span>
                      </li>
                      {product.model3d && (
                        <li className="flex items-start gap-3">
                          <span className="text-[#D4AF37] mt-1">•</span>
                          <span>Có mô hình 3D để trải nghiệm sản phẩm trực quan</span>
                        </li>
                      )}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-black mb-6 pb-3 border-b border-gray-200">
                      Thông số kỹ thuật
                    </h4>
                    <div className="space-y-4 text-sm">
                      <div className="flex justify-between py-3 border-b border-gray-100">
                        <span className="font-medium text-black uppercase tracking-wider">Thương hiệu</span>
                        <span className="text-gray-600 font-light">{product.brand || 'XYZ Fashion'}</span>
                      </div>
                      <div className="flex justify-between py-3 border-b border-gray-100">
                        <span className="font-medium text-black uppercase tracking-wider">Chất liệu</span>
                        <span className="text-gray-600 font-light">Cotton cao cấp</span>
                      </div>
                      <div className="flex justify-between py-3 border-b border-gray-100">
                        <span className="font-medium text-black uppercase tracking-wider">Kích cỡ</span>
                        <span className="text-gray-600 font-light">{product.sizes?.join(', ') || 'Không xác định'}</span>
                      </div>
                      <div className="flex justify-between py-3 border-b border-gray-100">
                        <span className="font-medium text-black uppercase tracking-wider">Màu sắc</span>
                        <span className="text-gray-600 font-light">{product.colors?.join(', ') || 'Không xác định'}</span>
                      </div>
                      {product.model3d && (
                        <div className="flex justify-between py-3 border-b border-gray-100">
                          <span className="font-medium text-black uppercase tracking-wider">3D Model</span>
                          <span className="text-gray-600 font-light">✓ Có sẵn</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'reviews' && (
              <div className="max-w-4xl">
                <h3 className="text-sm font-bold uppercase tracking-widest text-black mb-8 pb-3 border-b border-gray-200">
                  Đánh giá sản phẩm
                </h3>
                {localStorage.getItem('token') && canReview && (
                  <div className="mb-12">
                    <ReviewForm productId={id} fetchReviews={fetchReviews} />
                  </div>
                )}
                <div className="space-y-6">
                  {reviews.length > 0 ? (
                    reviews.map((review) => (
                      <div key={review.id} className="pb-6 border-b border-gray-100">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="flex items-center gap-1">
                            {Array(5).fill().map((_, i) => (
                              <Star 
                                key={i}
                                size={14}
                                className={i < review.rating ? 'text-[#D4AF37]' : 'text-gray-200'}
                                fill={i < review.rating ? 'currentColor' : 'none'}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-bold uppercase tracking-wider text-black">{review.userName}</span>
                          <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString('vi-VN')}</span>
                        </div>
                        <p className="text-sm text-gray-600 font-light leading-relaxed">{review.comment}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-sm text-gray-400 uppercase tracking-wider py-12">Chưa có đánh giá nào</p>
                  )}
                </div>
              </div>
            )}
            
            {activeTab === 'shipping' && (
              <div className="max-w-4xl">
                <h3 className="text-sm font-bold uppercase tracking-widest text-black mb-8 pb-3 border-b border-gray-200">
                  Vận chuyển & Đổi trả
                </h3>
                <div className="space-y-6 text-sm text-gray-600 font-light leading-relaxed">
                  <div>
                    <h4 className="text-black font-medium uppercase tracking-wider mb-2">Chính sách giao hàng</h4>
                    <ul className="space-y-2 pl-5">
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Giao hàng miễn phí cho đơn hàng từ 500.000 VNĐ trong nội thành</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Thời gian giao hàng: 2-5 ngày làm việc</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Giao hàng toàn quốc qua đơn vị vận chuyển uy tín</span>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-black font-medium uppercase tracking-wider mb-2">Chính sách đổi trả</h4>
                    <ul className="space-y-2 pl-5">
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Đổi trả trong vòng 7 ngày nếu sản phẩm lỗi hoặc không đúng mô tả</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Sản phẩm đổi trả phải còn nguyên tem mác, chưa qua sử dụng</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-[#D4AF37] mt-1">•</span>
                        <span>Vui lòng liên hệ hotline 1800-123-456 để được hỗ trợ</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-gray-200 pt-16">
            <h3 className="text-2xl font-light uppercase tracking-[4px] text-black mb-12 text-center">
              Sản phẩm liên quan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.map((relatedProduct) => (
                <Link
                  to={`/san-pham/${relatedProduct.id}`}
                  key={relatedProduct.id}
                  className="group block"
                >
                  <div className="relative aspect-[3/4] overflow-hidden mb-4 bg-gray-50">
                    <img
                      src={relatedProduct.images?.[0] || relatedProduct.image || 'https://via.placeholder.com/300x400'}
                      alt={relatedProduct.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {relatedProduct.discount_price && (
                      <div className="absolute top-4 right-4 bg-black text-white px-3 py-1 text-xs font-bold uppercase tracking-wider">
                        Sale
                      </div>
                    )}
                  </div>
                  <h4 className="text-sm font-medium uppercase tracking-wide text-black mb-2 group-hover:text-[#D4AF37] transition-colors">
                    {relatedProduct.name}
                  </h4>
                  <div className="flex items-center gap-3 mb-2">
                    {relatedProduct.discount_price ? (
                      <>
                        <p className="text-sm font-light text-black">
                          {relatedProduct.discount_price.toLocaleString()} VNĐ
                        </p>
                        <p className="text-xs text-gray-400 line-through font-light">
                          {relatedProduct.price.toLocaleString()} VNĐ
                        </p>
                      </>
                    ) : (
                      <p className="text-sm font-light text-black">
                        {relatedProduct.price?.toLocaleString()} VNĐ
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {Array(5).fill().map((_, i) => (
                      <Star 
                        key={i}
                        size={12}
                        className={i < Math.round(relatedProduct.averageRating || 0) ? 'text-[#D4AF37]' : 'text-gray-200'}
                        fill={i < Math.round(relatedProduct.averageRating || 0) ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  {relatedProduct.model3d && (
                    <div className="mt-3">
                      <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-black text-xs font-medium uppercase tracking-wider">
                        3D Model
                      </span>
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
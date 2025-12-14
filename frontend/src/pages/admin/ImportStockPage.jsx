import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { importStock } from '../../services/api';
import { Upload, FileSpreadsheet } from 'lucide-react'; // Import thêm icons cho đẹp

const ImportStockPage = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    console.log('[ImportStockPage] File selected:', e.target.files[0]?.name);
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('[ImportStockPage] Form submitted, file:', file?.name);

    if (!file) {
      console.log('[ImportStockPage] No file selected');
      toast.error('Vui lòng chọn file Excel để import!');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      console.log('[ImportStockPage] Sending importStock request...');
      const response = await importStock(formData);
      console.log('[ImportStockPage] Import success:', response.data);
      toast.success(response.data.message || 'Cập nhật số lượng tồn thành công!');
    } catch (error) {
      console.error('[ImportStockPage] Import error:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi import file!');
    } finally {
      setLoading(false);
      setFile(null);
      console.log('[ImportStockPage] Reset file input and loading state');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8 border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide">Import Tồn Kho</h1>
        <p className="text-gray-500 mt-2 text-sm font-medium">Cập nhật số lượng sản phẩm hàng loạt từ file Excel</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <div className="mb-8">
          <label className="block text-gray-900 font-bold mb-4 uppercase text-xs tracking-wider flex items-center gap-2">
            <FileSpreadsheet size={16} />
            Chọn file Excel (.xlsx)
          </label>
          <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-black transition-colors bg-gray-50">
            <div className="space-y-2 text-center">
                {!file ? (
                    <>
                         <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600 justify-center">
                            <label className="relative cursor-pointer bg-white rounded-md font-medium text-black hover:text-[#D4AF37] focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-black">
                            <span>Upload a file</span>
                            <input 
                                type="file" 
                                className="sr-only" 
                                accept=".xlsx"
                                onChange={handleFileChange}
                            />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">XLSX up to 10MB</p>
                    </>
                ) : (
                    <div className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                        <FileSpreadsheet className="text-green-600" size={32} />
                        <div className="text-left">
                            <p className="text-sm font-bold text-gray-900">{file.name}</p>
                            <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                        </div>
                         <button 
                            type="button" 
                            onClick={() => setFile(null)}
                            className="ml-4 text-xs font-bold text-red-500 uppercase tracking-wide hover:underline"
                        >
                            Change
                        </button>
                    </div>
                )}
             
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end">
             <button
            type="submit"
            disabled={loading}
            className={`px-8 py-3 rounded-lg text-white font-bold uppercase tracking-wide transition-all duration-300 shadow-lg flex items-center gap-2 ${
                loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-black hover:bg-gray-800 hover:shadow-xl'
            }`}
            >
            {loading ? (
                <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Đang xử lý...
                </>
            ) : (
                <>
                <Upload size={18} />
                Tiến hành Import
                </>
            )}
            </button>
        </div>
      </form>
      
      <div className="mt-8 bg-blue-50 border border-blue-100 p-4 rounded-lg">
        <h4 className="text-blue-800 font-bold text-sm uppercase tracking-wide mb-2">Lưu ý định dạng File:</h4>
        <ul className="list-disc list-inside text-sm text-blue-700 space-y-1">
            <li>File phải có định dạng <strong>.xlsx</strong></li>
            <li>Cần có các cột: <strong>ID</strong> (Mã sản phẩm), <strong>Stock</strong> (Số lượng tồn)</li>
            <li>Dòng đầu tiên của file sẽ được coi là tiêu đề cột.</li>
        </ul>
      </div>
    </div>
  );
};

export default ImportStockPage;
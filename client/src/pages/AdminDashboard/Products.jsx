import React, { useState, useEffect } from 'react';
import API from '../../api/apiService';
import { Plus, Trash2, Upload, Layers, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  // Form State
  const [productName, setProductName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const catRes = await API.get('/categories');
      if (catRes.data.success) {
        setCategories(catRes.data.data);
      }

      const prodRes = await API.get('/products');
      if (prodRes.data.success) {
        setProducts(prodRes.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Error fetching global catalog database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productName || !brand || !category || !description) {
      return toast.error('Please fill in all required catalog fields');
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('productName', productName);
      formData.append('brand', brand);
      formData.append('category', category);
      formData.append('description', description);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const { data } = await API.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success) {
        toast.success('Catalog item registered successfully!');
        setFormOpen(false);
        // Reset form
        setProductName('');
        setBrand('');
        setCategory('');
        setDescription('');
        setImageFile(null);
        setImagePreview('');
        // Reload list
        fetchCatalog();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not register catalog product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? All shop inventory linked to it will be removed.')) return;

    try {
      const { data } = await API.delete(`/products/${id}`);
      if (data.success) {
        toast.success('Catalog product deleted!');
        fetchCatalog();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Deletion failed');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header controls */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Global Product Catalog</h1>
          <p className="text-xs text-slate-400">Add catalog brands and details so sellers can link prices and inventory</p>
        </div>
        <button
          onClick={() => setFormOpen(!formOpen)}
          className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md"
        >
          {formOpen ? <X size={16} /> : <Plus size={16} />}
          <span>{formOpen ? 'Cancel' : 'Add Catalog Item'}</span>
        </button>
      </div>

      {/* Add Catalog Product Form */}
      {formOpen && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-md space-y-4 max-w-xl">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 border-b pb-2 mb-2">
            New Product Parameters
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Amul Gold Milk 1L"
                className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Brand *</label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Amul"
                className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Category *</label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none capitalize"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Product Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
          </div>

          {imagePreview && (
            <div className="w-24 h-24 rounded-xl border overflow-hidden">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Specifications & Description *</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Pasteurized full cream milk, min 6.0% fat and 9.0% SNF."
              className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none min-h-[80px]"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition-colors shadow-md disabled:opacity-50"
          >
            {submitting ? 'Registering...' : 'Save Product'}
          </button>
        </form>
      )}

      {/* Database Listing Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                  <th className="p-4 pl-6">Catalog Image</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 pr-6 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors animate-fade-in">
                    <td className="p-4 pl-6">
                      <div className="w-10 h-10 bg-slate-100 dark:bg-slate-850 rounded-lg overflow-hidden border">
                        {p.image ? (
                          <img src={p.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <Layers size={16} />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-bold text-slate-800 dark:text-white">
                      {p.productName}
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400">
                      {p.brand}
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 capitalize">
                      {p.category?.name || 'N/A'}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="p-1.5 text-slate-450 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
                        title="Delete product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 text-sm">
            Catalog is empty. Click "Add Catalog Item" above to add products!
          </div>
        )}
      </div>

    </div>
  );
};

export default Products;

import React, { useState, useEffect } from 'react';
import API from '../../api/apiService';
import { Plus, Trash2, Upload, Grid, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/categories');
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Error fetching categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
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
    if (!name || !description) return toast.error('Please enter name and description');

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const { data } = await API.post('/categories', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success) {
        toast.success('Category registered successfully!');
        setFormOpen(false);
        // Reset form
        setName('');
        setDescription('');
        setImageFile(null);
        setImagePreview('');
        // Reload list
        fetchCategories();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not register category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category? All products under it will be unlinked.')) return;

    try {
      const { data } = await API.delete(`/categories/${id}`);
      if (data.success) {
        toast.success('Category removed successfully!');
        fetchCategories();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete category');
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Store Categories</h1>
          <p className="text-xs text-slate-400 font-medium">Manage product taxonomy classes (Dairy, Groceries, Medicine, Electronics...)</p>
        </div>
        <button
          onClick={() => setFormOpen(!formOpen)}
          className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-red-600/10"
        >
          {formOpen ? <X size={16} /> : <Plus size={16} />}
          <span>{formOpen ? 'Cancel' : 'Add Category'}</span>
        </button>
      </div>

      {/* Add Category Form */}
      {formOpen && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-md space-y-4 max-w-xl">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 border-b pb-2 mb-2">
            New Category Specs
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dairy"
                  className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Taxonomy Description *</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly define what items exist in this class"
                  className="w-full p-2 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none min-h-[80px]"
                ></textarea>
              </div>
            </div>

            {/* Category Photo */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Class Banner Photo</label>
              <div className="relative h-44 rounded-2xl border-2 border-dashed border-slate-305 dark:border-slate-700 flex flex-col items-center justify-center overflow-hidden hover:border-red-500 transition-colors">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-slate-400 p-4">
                    <Upload size={24} className="mx-auto text-slate-400" />
                    <span className="block text-[10px] mt-1 font-bold">Select Banner File</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition-colors shadow-md disabled:opacity-50"
          >
            {submitting ? 'Registering...' : 'Save Category'}
          </button>
        </form>
      )}

      {/* Grid List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="h-32 bg-slate-100 dark:bg-slate-800 relative">
              {cat.image ? (
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <Grid size={32} />
                </div>
              )}
            </div>
            
            <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-base">{cat.name}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{cat.description}</p>
              </div>

              <div className="border-t pt-3 flex justify-end">
                <button
                  onClick={() => handleDelete(cat._id)}
                  className="p-1.5 text-slate-450 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
                  title="Delete category"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};

export default Categories;

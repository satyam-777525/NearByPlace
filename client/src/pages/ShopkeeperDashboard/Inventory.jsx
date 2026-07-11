import React, { useState, useEffect, useContext } from 'react';
import API from '../../api/apiService';
import { AuthContext } from '../../context/AuthContext';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  X, 
  Search, 
  Upload, 
  AlertCircle,
  Loader2 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Inventory = () => {
  const [shop, setShop] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [globalCatalog, setGlobalCatalog] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  
  // Edit mode tracking
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');

  // Add Product Form States
  const [selectedProductId, setSelectedProductId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  
  // Add new catalog product toggle
  const [addNewCatalogItem, setAddNewCatalogItem] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newProductImage, setNewProductImage] = useState(null);

  const { user } = useContext(AuthContext);

  const fetchInventory = async () => {
    try {
      const shopRes = await API.get('/shops/my-shop');
      if (shopRes.data.success && shopRes.data.data) {
        const shopData = shopRes.data.data;
        setShop(shopData);

        const invRes = await API.get(`/shop-products/shop/${shopData._id}`);
        if (invRes.data.success) {
          setInventory(invRes.data.data);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCatalogAndCategories = async () => {
    try {
      const catRes = await API.get('/categories');
      if (catRes.data.success) {
        setCategories(catRes.data.data);
      }

      const prodRes = await API.get('/products');
      if (prodRes.data.success) {
        setGlobalCatalog(prodRes.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await fetchInventory();
      await fetchCatalogAndCategories();
      setLoading(false);
    };
    initData();
  }, [user]);

  const handleEditClick = (item) => {
    setEditingId(item._id);
    setEditPrice(item.price);
    setEditStock(item.stock);
  };

  const handleEditCancel = () => {
    setEditingId(null);
  };

  const handleEditSave = async (id) => {
    if (!editPrice || parseFloat(editPrice) < 0) {
      return toast.error('Price cannot be negative');
    }
    if (!editStock || parseInt(editStock) < 0) {
      return toast.error('Stock cannot be negative');
    }

    try {
      const { data } = await API.put(`/shop-products/${id}`, {
        price: parseFloat(editPrice),
        stock: parseInt(editStock),
      });

      if (data.success) {
        toast.success('Inventory updated!');
        setEditingId(null);
        fetchInventory(); // reload
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this product from your shop?')) return;
    try {
      const { data } = await API.delete(`/shop-products/${id}`);
      if (data.success) {
        toast.success('Product removed from shop inventory');
        fetchInventory();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleAddProductSubmit = async (e) => {
    e.preventDefault();

    if (!price || parseFloat(price) < 0) {
      return toast.error('Price is required and must be non-negative');
    }
    if (!stock || parseInt(stock) < 0) {
      return toast.error('Stock is required and must be non-negative');
    }

    try {
      let finalProductId = selectedProductId;

      // 1. If adding a completely new catalog product, upload to global product list first
      if (addNewCatalogItem) {
        if (!newProductName || !newBrand || !newCategory || !newDescription) {
          return toast.error('Please fill in all catalog details');
        }

        const formData = new FormData();
        formData.append('productName', newProductName);
        formData.append('brand', newBrand);
        formData.append('category', newCategory);
        formData.append('description', newDescription);
        if (newProductImage) {
          formData.append('image', newProductImage);
        }

        const prodRes = await API.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        if (prodRes.data.success) {
          finalProductId = prodRes.data.data._id;
        } else {
          throw new Error('Could not register catalog product');
        }
      }

      if (!finalProductId) {
        return toast.error('Please choose a catalog product or add a new one');
      }

      // 2. Link product to shopkeeper inventory
      const { data } = await API.post('/shop-products', {
        productId: finalProductId,
        price: parseFloat(price),
        stock: parseInt(stock),
      });

      if (data.success) {
        toast.success('Product successfully listed in your store!');
        setModalOpen(false);
        // Clear forms
        setSelectedProductId('');
        setPrice('');
        setStock('');
        setAddNewCatalogItem(false);
        setNewProductName('');
        setNewBrand('');
        setNewCategory('');
        setNewDescription('');
        setNewProductImage(null);

        // Reload data
        fetchInventory();
        fetchCatalogAndCategories();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not list product');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={40} />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">Please register store profile details first.</p>
      </div>
    );
  }

  // Filter catalog list to remove products already added to shop inventory
  const existingProductIds = inventory.map((item) => item.productId?._id);
  const unaddedCatalog = globalCatalog.filter((item) => !existingProductIds.includes(item._id));

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Store Inventory</h1>
          <p className="text-xs text-slate-400">Manage listed products, current stock levels, and store prices</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          disabled={!shop.verified}
          className="flex items-center gap-1 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-primary-500/10"
        >
          <Plus size={16} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Inventory Table/List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {inventory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                  <th className="p-4 pl-6">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price (₹)</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {inventory.map((item) => {
                  const isEditing = editingId === item._id;

                  return (
                    <tr key={item._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      {/* Product Name & Brand */}
                      <td className="p-4 pl-6 flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-lg overflow-hidden border shrink-0">
                          {item.productId?.image ? (
                            <img src={item.productId.image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-slate-400">
                              {item.productId?.productName.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="font-bold text-slate-800 dark:text-white">{item.productId?.productName}</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">{item.productId?.brand}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4 text-slate-500 dark:text-slate-400">
                        {item.productId?.category?.name || 'N/A'}
                      </td>

                      {/* Price (Editable inline) */}
                      <td className="p-4">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="w-20 px-2 py-1 text-sm border rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-500"
                          />
                        ) : (
                          <span className="font-extrabold text-slate-800 dark:text-white">₹{item.price}</span>
                        )}
                      </td>

                      {/* Stock (Editable inline) */}
                      <td className="p-4">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editStock}
                            onChange={(e) => setEditStock(e.target.value)}
                            className="w-20 px-2 py-1 text-sm border rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-500"
                          />
                        ) : (
                          <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                            item.stock === 0
                              ? 'bg-red-50 text-red-700 dark:bg-red-950/20'
                              : item.stock <= 10
                              ? 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/20'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20'
                          }`}>
                            {item.stock} in stock
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 pr-6 text-right">
                        {isEditing ? (
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleEditSave(item._id)}
                              className="p-1.5 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg hover:bg-emerald-100 transition-colors"
                              title="Save Changes"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={handleEditCancel}
                              className="p-1.5 text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 transition-colors"
                              title="Cancel Edit"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleEditClick(item)}
                              className="p-1.5 text-slate-400 hover:text-secondary-500 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 transition-colors"
                              title="Edit item"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(item._id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 transition-colors"
                              title="Remove item"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 text-sm">
            Your inventory is empty. Click "Add Product" to list your first item!
          </div>
        )}
      </div>

      {/* Add Product Modal Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-lg w-full rounded-3xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-extrabold text-lg">Add Product to Inventory</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-4">
              
              {/* Toggle to create a new global product */}
              <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-850 p-3 rounded-2xl border">
                <div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Missing from catalog?</span>
                  <p className="text-[10px] text-slate-400">Register product details in global catalog first</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddNewCatalogItem(!addNewCatalogItem)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                    addNewCatalogItem 
                      ? 'bg-secondary-500 border-secondary-500 text-white shadow-sm'
                      : 'hover:bg-slate-100'
                  }`}
                >
                  {addNewCatalogItem ? 'Choose Catalog Selected' : 'Add Brand New Product'}
                </button>
              </div>

              {addNewCatalogItem ? (
                // Catalog Registration Form
                <div className="space-y-3 bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-2xl border border-dashed border-slate-200">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">New Product Specs</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Product Name *</label>
                      <input
                        type="text"
                        required
                        value={newProductName}
                        onChange={(e) => setNewProductName(e.target.value)}
                        placeholder="e.g. Amul Taza Milk 1L"
                        className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-900 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Brand *</label>
                      <input
                        type="text"
                        required
                        value={newBrand}
                        onChange={(e) => setNewBrand(e.target.value)}
                        placeholder="e.g. Amul"
                        className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-900 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Category *</label>
                      <select
                        required
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-900 text-xs focus:outline-none capitalize"
                      >
                        <option value="">Select Category</option>
                        {categories.map((c) => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Product Photo</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setNewProductImage(e.target.files[0])}
                        className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Short Description *</label>
                    <textarea
                      required
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Specify size, specifications, fat content, packaging..."
                      className="w-full p-2 border rounded-xl bg-white dark:bg-slate-900 text-xs focus:outline-none min-h-[50px]"
                    ></textarea>
                  </div>
                </div>
              ) : (
                // Catalog Selector
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Select Catalog Product *</label>
                  {unaddedCatalog.length > 0 ? (
                    <select
                      required
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                    >
                      <option value="">Choose Catalog Product</option>
                      {unaddedCatalog.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.productName} ({p.brand})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-xs bg-slate-100 dark:bg-slate-800 p-3 rounded-xl text-center text-slate-400">
                      All catalog items are already added. Click "Add Brand New Product" above to register a new item!
                    </div>
                  )}
                </div>
              )}

              {/* Price & Stock fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="₹68.00"
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Stock Level *</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="25"
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3 border-t">
                <button
                  type="submit"
                  className="flex-grow bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs py-3 rounded-xl transition-colors shadow-md"
                >
                  Save to Store Inventory
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 text-slate-700 dark:text-slate-350 font-bold text-xs px-5 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Inventory;

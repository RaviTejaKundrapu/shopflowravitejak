import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Save, X, Database } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabaseClient';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import { faker } from '@faker-js/faker';

const Admin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    image: '',
    featured: false,
    in_stock: true,
  });

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to fetch products.');
    } else {
      setProducts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-6">You need admin privileges to access this page.</p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  const handleAddProduct = async () => {
    if (newProduct.name && newProduct.price) {
      const productToInsert = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        image: newProduct.image || `https://source.unsplash.com/400x400/?${newProduct.category},product`
      };
      
      const { data, error } = await supabase
        .from('products')
        .insert([productToInsert])
        .select()
        .single();

      if (error) {
        toast.error('Error adding product: ' + error.message);
      } else {
        toast.success('Product added successfully!');
        setProducts(prev => [data, ...prev]);
        setNewProduct({
          name: '', description: '', price: '', category: 'Electronics', image: '', featured: false, in_stock: true
        });
        setIsAdding(false);
      }
    }
  };

  const handleUpdateProduct = async (id, updatedData) => {
    const { data, error } = await supabase
      .from('products')
      .update(updatedData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      toast.error('Error updating product: ' + error.message);
    } else {
      toast.success('Product updated!');
      setProducts(prev => prev.map(p => (p.id === id ? data : p)));
      setIsEditing(null);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        toast.error('Error deleting product: ' + error.message);
      } else {
        toast.success('Product deleted.');
        setProducts(prev => prev.filter(product => product.id !== id));
      }
    }
  };

  const handleSeedProducts = async () => {
    setIsSeeding(true);
    const toastId = toast.loading('Seeding database with 20 products...');
    try {
      const newProducts = Array.from({ length: 20 }, () => {
        const category = faker.helpers.arrayElement(categories);
        return {
          name: faker.commerce.productName(),
          description: faker.commerce.productDescription(),
          price: faker.commerce.price({ min: 10, max: 1000, dec: 2 }),
          category: category,
          image: `https://source.unsplash.com/400x400/?${category},${faker.commerce.productAdjective()}`,
          rating: faker.number.float({ min: 3, max: 5, precision: 0.1 }),
          reviews: faker.number.int({ min: 5, max: 200 }),
          in_stock: faker.datatype.boolean(0.8), // 80% chance of being in stock
          featured: faker.datatype.boolean(0.2),
        };
      });

      const { data, error } = await supabase.from('products').insert(newProducts).select();

      if (error) throw error;
      
      toast.success('Successfully added 20 new products!', { id: toastId });
      setProducts(prev => [...data, ...prev]);

    } catch (error) {
      toast.error(`Seeding failed: ${error.message}`, { id: toastId });
    } finally {
      setIsSeeding(false);
    }
  };

  const categories = ['Men', 'Women', 'Electronics', 'Sports', 'Home', 'Beauty'];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Admin Panel</h1>
              <p className="text-muted-foreground">Manage your products and inventory</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSeedProducts} variant="outline" disabled={isSeeding}>
                <Database className="w-4 h-4 mr-2" />
                {isSeeding ? 'Seeding...' : 'Seed Products'}
              </Button>
              <Button onClick={() => setIsAdding(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </div>
          </div>
        </div>

        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6"
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Add New Product</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setIsAdding(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Product Name</label>
                    <Input type="text" value={newProduct.name} onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Price</label>
                    <Input type="number" step="0.01" value={newProduct.price} onChange={(e) => setNewProduct(prev => ({ ...prev, price: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Category</label>
                    <select value={newProduct.category} onChange={(e) => setNewProduct(prev => ({ ...prev, category: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Image URL (optional)</label>
                    <Input type="url" value={newProduct.image} onChange={(e) => setNewProduct(prev => ({ ...prev, image: e.target.value }))} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Description</label>
                    <textarea value={newProduct.description} onChange={(e) => setNewProduct(prev => ({ ...prev, description: e.target.value }))} rows="3" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                  </div>
                  <div className="md:col-span-2 flex gap-4">
                    <label className="flex items-center"><input type="checkbox" checked={newProduct.featured} onChange={(e) => setNewProduct(prev => ({ ...prev, featured: e.target.checked }))} className="mr-2" /> Featured</label>
                    <label className="flex items-center"><input type="checkbox" checked={newProduct.in_stock} onChange={(e) => setNewProduct(prev => ({ ...prev, in_stock: e.target.checked }))} className="mr-2" /> In Stock</label>
                  </div>
                </div>
                <div className="flex gap-4 mt-6">
                  <Button onClick={handleAddProduct}><Save className="w-4 h-4 mr-2" />Save Product</Button>
                  <Button variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-border">
                {loading ? (
                  <tr><td colSpan="5" className="text-center py-4 text-muted-foreground">Loading products...</td></tr>
                ) : (
                  products.map(product => (
                    <ProductRow key={product.id} product={product} isEditing={isEditing === product.id} onEdit={() => setIsEditing(product.id)} onSave={(updatedData) => handleUpdateProduct(product.id, updatedData)} onCancel={() => setIsEditing(null)} onDelete={() => handleDeleteProduct(product.id)} categories={categories} />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

const ProductRow = ({ product, isEditing, onEdit, onSave, onCancel, onDelete, categories }) => {
  const [editData, setEditData] = useState({ ...product });

  if (isEditing) {
    return (
      <tr>
        <td className="px-6 py-4"><Input value={editData.name} onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))} /></td>
        <td className="px-6 py-4">
          <select value={editData.category} onChange={(e) => setEditData(prev => ({ ...prev, category: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </td>
        <td className="px-6 py-4"><Input type="number" value={editData.price} onChange={(e) => setEditData(prev => ({ ...prev, price: e.target.value }))} /></td>
        <td className="px-6 py-4">
          <div className="flex flex-col gap-1 text-sm">
            <label className="flex items-center"><input type="checkbox" checked={editData.in_stock} onChange={(e) => setEditData(prev => ({ ...prev, in_stock: e.target.checked }))} className="mr-1" /> In Stock</label>
            <label className="flex items-center"><input type="checkbox" checked={editData.featured} onChange={(e) => setEditData(prev => ({ ...prev, featured: e.target.checked }))} className="mr-1" /> Featured</label>
          </div>
        </td>
        <td className="px-6 py-4 text-right">
          <div className="flex justify-end gap-2">
            <Button size="icon" variant="ghost" onClick={() => onSave(editData)}><Save className="w-4 h-4 text-green-500" /></Button>
            <Button size="icon" variant="ghost" onClick={onCancel}><X className="w-4 h-4" /></Button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <img className="h-10 w-10 rounded object-cover" src={product.image} alt={product.name} />
          <div className="ml-4">
            <div className="text-sm font-medium text-foreground">{product.name}</div>
            <div className="text-sm text-muted-foreground">ID: {product.id}</div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{product.category}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">${parseFloat(product.price).toFixed(2)}</td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex flex-col gap-1">
          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${product.in_stock ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'}`}>
            {product.in_stock ? 'In Stock' : 'Out of Stock'}
          </span>
          {product.featured && <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">Featured</span>}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="flex justify-end gap-2">
          <Button size="icon" variant="ghost" onClick={onEdit}><Edit className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" onClick={onDelete}><Trash2 className="w-4 h-4 text-destructive" /></Button>
        </div>
      </td>
    </tr>
  );
};

export default Admin;

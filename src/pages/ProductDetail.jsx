import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Heart, Share2, ShoppingCart, Minus, Plus, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../contexts/CartContext';
import { supabase } from '../lib/supabaseClient';
import Button from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import ProductSkeleton from '@/components/ProductSkeleton';
import RelatedProducts from '@/components/RelatedProducts';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        console.error('Error fetching product:', error);
        navigate('/products');
      } else {
        setProduct(data);
      }
      setLoading(false);
    };

    if (id) {
      fetchProduct();
      window.scrollTo(0, 0);
    }
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
    }
  };

  const handleQuantityChange = (change) => {
    setQuantity(prev => Math.max(1, prev + change));
  };

  if (loading || !product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Card><div className="aspect-square animate-pulse bg-muted rounded-lg"></div></Card>
            <div className="space-y-6">
              <div className="h-10 w-3/4 animate-pulse bg-muted rounded"></div>
              <div className="h-6 w-1/4 animate-pulse bg-muted rounded"></div>
              <div className="h-8 w-1/2 animate-pulse bg-muted rounded"></div>
              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse bg-muted rounded"></div>
                <div className="h-4 w-full animate-pulse bg-muted rounded"></div>
                <div className="h-4 w-5/6 animate-pulse bg-muted rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const productImages = [
    product.image,
    `https://source.unsplash.com/800x800/?${product.category},product,lifestyle`,
    `https://source.unsplash.com/800x800/?${product.category},product,detail`,
    `https://source.unsplash.com/800x800/?${product.category},product,packaging`
  ];

  // Mock reviews
  const reviews = [
    { id: 1, name: 'John Doe', rating: 5, comment: 'Excellent product! Highly recommend.', date: '2025-01-10' },
    { id: 2, name: 'Jane Smith', rating: 4, comment: 'Good quality, fast shipping.', date: '2025-01-08' },
    { id: 3, name: 'Mike Johnson', rating: 5, comment: 'Perfect! Exactly what I was looking for.', date: '2025-01-05' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          onClick={() => navigate(-1)}
          variant="ghost"
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <Card className="overflow-hidden">
              <div className="aspect-square"><img src={productImages[selectedImage]} alt={product.name} className="w-full h-full object-cover" /></div>
              <div className="flex gap-2 p-4">
                {productImages.map((image, index) => (
                  <button key={index} onClick={() => setSelectedImage(index)} className={`w-16 h-16 rounded border-2 overflow-hidden ${selectedImage === index ? 'border-primary' : 'border-border'}`}>
                    <img src={image} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="space-y-6">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-2">{product.name}</h1>
                  <p className="text-primary font-medium">{product.category}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => setIsFavorite(!isFavorite)} className={`${isFavorite ? 'text-red-500 bg-destructive/10' : ''}`}><Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} /></Button>
                  <Button variant="ghost" size="icon"><Share2 className="w-6 h-6" /></Button>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (<Star key={i} className={`w-5 h-5 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />))}
                </div>
                <span className="text-lg font-medium">{product.rating}</span>
                <span className="text-muted-foreground">({product.reviews} reviews)</span>
              </div>

              <div className="flex items-center gap-4 mt-6"><span className="text-4xl font-bold text-primary">${parseFloat(product.price).toFixed(2)}</span></div>
            </div>

            <div><h3 className="text-lg font-semibold mb-2">Description</h3><p className="text-muted-foreground leading-relaxed">{product.description}</p></div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="font-medium">Quantity:</span>
                <div className="flex items-center border rounded-lg">
                  <Button onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1} variant="ghost" size="icon" className="h-8 w-8"><Minus className="w-4 h-4" /></Button>
                  <span className="px-4 font-medium">{quantity}</span>
                  <Button onClick={() => handleQuantityChange(1)} variant="ghost" size="icon" className="h-8 w-8"><Plus className="w-4 h-4" /></Button>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button onClick={handleAddToCart} disabled={!product.in_stock} size="lg" className="flex-1"><ShoppingCart className="w-5 h-5 mr-2" />{product.in_stock ? 'Add to Cart' : 'Out of Stock'}</Button>
                <Button variant="outline" size="lg" className="flex-1">Buy Now</Button>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="mt-16">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-2xl font-bold mb-6">Customer Reviews</h3>
              <div className="space-y-6">
                {reviews.map(review => (
                  <div key={review.id} className="border-b pb-6 last:border-b-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3"><span className="font-medium">{review.name}</span><div className="flex items-center">{[...Array(5)].map((_, i) => (<Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />))}</div></div>
                      <span className="text-muted-foreground text-sm">{review.date}</span>
                    </div>
                    <p className="text-muted-foreground">{review.comment}</p>
                  </div>
                ))}
              </div>
              <Button variant="link" className="mt-6">Write a Review</Button>
            </CardContent>
          </Card>
        </motion.div>
        
        <RelatedProducts category={product.category} currentProductId={product.id} />
      </div>
    </div>
  );
};

export default ProductDetail;

import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '@/contexts/CartContext';
import Button from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

const ProductCard = ({ product, viewMode = 'grid' }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="h-full"
    >
      <Card className={cn("h-full overflow-hidden group", viewMode === 'list' && 'flex')}>
        <Link to={`/product/${product.id}`} className={cn("flex flex-col h-full", viewMode === 'list' && 'flex-row w-full')}>
          <div className={cn("relative", viewMode === 'grid' ? 'aspect-square' : 'w-1/3 aspect-square flex-shrink-0')}>
            <div className="w-full h-full overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            {!product.in_stock && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <span className="text-white font-semibold">Out of Stock</span>
              </div>
            )}
            {product.featured && (
              <div className="absolute top-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-semibold">
                Featured
              </div>
            )}
          </div>
          
          <CardContent className={cn("p-4 flex flex-col flex-grow", viewMode === 'list' && 'w-2/3 justify-between')}>
            <div className="flex-grow">
              <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{product.name}</h3>
              {viewMode === 'list' && <p className="text-sm text-muted-foreground line-clamp-3 mb-2">{product.description}</p>}
              <div className="flex items-center mb-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground ml-2">
                  ({product.reviews} reviews)
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between mt-auto">
              <span className="text-2xl font-bold text-primary">
                ${product.price.toFixed(2)}
              </span>
              <Button
                onClick={handleAddToCart}
                disabled={!product.in_stock}
                size="icon"
                aria-label="Add to cart"
              >
                <ShoppingCart className="w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Link>
      </Card>
    </motion.div>
  );
};

export default ProductCard;

import React from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Minus 
} from 'lucide-react';
import { MilkProduct } from '../types';

interface ProductCardProps {
  product: MilkProduct;
  cartQuantity: number;
  onAddToCart: (product: MilkProduct) => void;
  onUpdateQuantity: (productId: string, qty: number) => void;
  onViewDetails: (product: MilkProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  cartQuantity,
  onAddToCart,
  onUpdateQuantity,
  onViewDetails,
}) => {
  return (
    <motion.div 
      id={`product-card-${product.id}`}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group bg-white rounded-2xl border border-stone-200 hover:border-stone-300 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden"
    >
      {/* Image Container */}
      <div 
        className="relative aspect-4/3 overflow-hidden bg-stone-50 cursor-pointer" 
        onClick={() => onViewDetails(product)}
      >
        <img
          src={product.imageUrl || 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80';
          }}
        />

        {/* Minimal Badge */}
        {product.badge && (
          <div className="absolute top-2.5 left-2.5 bg-stone-900/90 text-white text-[10px] font-medium px-2 py-0.5 rounded-full shadow-xs">
            {product.badge}
          </div>
        )}

        {/* Packaging label */}
        <div className="absolute bottom-2 left-2 bg-white/95 text-stone-800 text-[10px] font-medium px-2 py-0.5 rounded-md border border-stone-200 shadow-xs">
          {product.volume} • {product.packaging}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        
        <div className="space-y-1.5">
          {/* Brand tag & characteristic */}
          <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
            <span className="font-semibold text-stone-900 bg-stone-100 px-2 py-0.5 rounded-md border border-stone-200/60">
              {product.brand}
            </span>
            <div className="flex items-center gap-1">
              <span>{product.fatPercentage}</span>
              {product.isA2A2 && (
                <>
                  <span>•</span>
                  <span className="text-stone-800 font-semibold">A2A2</span>
                </>
              )}
              {product.isLactoseFree && (
                <>
                  <span>•</span>
                  <span className="text-stone-800 font-semibold">Sem Lactose</span>
                </>
              )}
            </div>
          </div>

          {/* Title */}
          <h3 
            onClick={() => onViewDetails(product)}
            className="font-serif-display font-semibold text-base text-stone-900 hover:text-stone-600 transition-colors cursor-pointer line-clamp-1 pt-0.5"
          >
            {product.name}
          </h3>

          {/* Tagline */}
          <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
            {product.tagline}
          </p>
        </div>

        {/* Nutritional micro-strip */}
        <div className="flex items-center justify-between text-[11px] text-stone-500 py-1.5 px-2.5 bg-stone-50 rounded-lg border border-stone-150">
          <span>{product.nutrition.protein}g proteína</span>
          <span>•</span>
          <span>{product.nutrition.calcium}mg cálcio</span>
        </div>

        {/* Price & Action Area */}
        <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-base font-bold text-stone-900">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </span>
          </div>

          {/* Add to cart / quantity changer */}
          <div>
            {cartQuantity === 0 ? (
              <motion.button
                onClick={() => onAddToCart(product)}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                className="px-3.5 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-all flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar</span>
              </motion.button>
            ) : (
              <div className="flex items-center gap-1 bg-stone-100 rounded-xl p-0.5 border border-stone-200">
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                  className="w-6 h-6 rounded-lg bg-white text-stone-700 hover:bg-stone-200 flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                  aria-label="Diminuir"
                >
                  <Minus className="w-3 h-3" />
                </motion.button>
                <span className="text-xs font-bold text-stone-900 px-1.5 min-w-4 text-center">
                  {cartQuantity}
                </span>
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                  className="w-6 h-6 rounded-lg bg-stone-900 text-white hover:bg-stone-800 flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                  aria-label="Aumentar"
                >
                  <Plus className="w-3 h-3" />
                </motion.button>
              </div>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
};


import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Plus, 
  Minus, 
  Clock,
  Recycle,
  Star
} from 'lucide-react';
import { MilkProduct } from '../types';

interface ProductDetailModalProps {
  product: MilkProduct | null;
  isOpen: boolean;
  onClose: () => void;
  cartQuantity: number;
  onAddToCart: (product: MilkProduct, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  cartQuantity,
  onAddToCart,
}) => {
  const [selectedQty, setSelectedQty] = useState(1);

  if (!isOpen || !product) return null;

  const handleAdd = () => {
    onAddToCart(product, selectedQty);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/40 backdrop-blur-xs flex items-center justify-center p-4">
      
      {/* Backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Box */}
      <div className="relative bg-white rounded-2xl border border-stone-200/80 w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col z-10">
        
        {/* Modal Header */}
        <div className="sticky top-0 bg-white/95 px-6 py-4 border-b border-stone-100 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-900 bg-stone-100 px-2 py-0.5 rounded-full">
              {product.brand}
            </span>
            <span className="text-[11px] font-medium text-stone-400">
              • {product.packaging}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-6 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left: Product Image */}
            <div className="md:col-span-5 space-y-3">
              <div className="relative aspect-square rounded-xl overflow-hidden bg-stone-100">
                <img
                  src={product.imageUrl || 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80';
                  }}
                />
                {product.badge && (
                  <div className="absolute top-2.5 left-2.5 bg-stone-900 text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                    {product.badge}
                  </div>
                )}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1">
                {product.tags.map((tag) => (
                  <span key={tag} className="text-[11px] text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>

            </div>

            {/* Right: Info */}
            <div className="md:col-span-7 space-y-4">
              
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs text-stone-400">({product.reviewCount})</span>
                </div>

                <h2 className="font-serif-display text-2xl font-normal text-stone-900">
                  {product.name}
                </h2>
                
                <p className="text-xs text-stone-500 mt-0.5">
                  {product.tagline}
                </p>

                <div className="text-2xl font-light text-stone-900 mt-2">
                  R$ {product.price.toFixed(2).replace('.', ',')}
                  <span className="text-xs text-stone-400 font-normal ml-1">/ {product.volume}</span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2 text-stone-600 text-xs leading-relaxed">
                <p>{product.description}</p>
                <p className="text-stone-500 italic">{product.tasteProfile}</p>
              </div>

              {/* Origin */}
              <div className="border-t border-b border-stone-100 py-3 space-y-1.5 text-xs text-stone-600">
                <div className="flex items-center gap-1.5 text-stone-800 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-stone-400" />
                  <span>Origem & Processo:</span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-500 pl-5">
                  <div>Fazenda: {product.origin.farmName}</div>
                  <div>Região: {product.origin.location}</div>
                  <div>Rebanho: {product.origin.breed}</div>
                  <div>Tipo: {product.origin.pasteurizationType}</div>
                </div>
              </div>

              {/* Shelf-life */}
              <div className="flex items-center justify-between text-xs text-stone-500">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-stone-400" />
                  <span>Validade: {product.shelfLife}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Recycle className="w-3.5 h-3.5 text-stone-400" />
                  <span>Casco Retornável</span>
                </div>
              </div>

            </div>

          </div>

          {/* Nutritional Table */}
          <div className="border-t border-stone-100 pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display font-medium text-sm text-stone-900">
                Tabela Nutricional (Porção de {product.nutrition.portion})
              </h3>
              <span className="text-[10px] text-stone-400">* % Valores Diários (2.000 kcal)</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-stone-200/60 text-stone-400 text-[11px]">
                    <th className="py-1.5 font-normal">Componente</th>
                    <th className="py-1.5 text-right font-normal">Quantidade</th>
                    <th className="py-1.5 text-right font-normal">% VD</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-600">
                  <tr>
                    <td className="py-1.5">Valor Energético</td>
                    <td className="py-1.5 text-right">{product.nutrition.energyKcal} kcal</td>
                    <td className="py-1.5 text-right">{Math.round((product.nutrition.energyKcal / 2000) * 100)}%</td>
                  </tr>
                  <tr>
                    <td className="py-1.5">Carboidratos</td>
                    <td className="py-1.5 text-right">{product.nutrition.carbs} g</td>
                    <td className="py-1.5 text-right">{Math.round((product.nutrition.carbs / 300) * 100)}%</td>
                  </tr>
                  {product.nutrition.lactose !== undefined && (
                    <tr>
                      <td className="py-1.5 pl-3 text-stone-400">└ Lactose</td>
                      <td className="py-1.5 text-right">
                        {product.nutrition.lactose === 0 ? '0,0 g' : `${product.nutrition.lactose} g`}
                      </td>
                      <td className="py-1.5 text-right">-</td>
                    </tr>
                  )}
                  <tr>
                    <td className="py-1.5">Proteínas</td>
                    <td className="py-1.5 text-right font-medium text-stone-900">{product.nutrition.protein} g</td>
                    <td className="py-1.5 text-right">{Math.round((product.nutrition.protein / 75) * 100)}%</td>
                  </tr>
                  <tr>
                    <td className="py-1.5">Gorduras Totais</td>
                    <td className="py-1.5 text-right">{product.nutrition.totalFat} g</td>
                    <td className="py-1.5 text-right">{Math.round((product.nutrition.totalFat / 55) * 100)}%</td>
                  </tr>
                  <tr>
                    <td className="py-1.5">Cálcio</td>
                    <td className="py-1.5 text-right font-medium text-stone-900">{product.nutrition.calcium} mg</td>
                    <td className="py-1.5 text-right font-medium text-stone-900">{product.nutrition.calciumDailyPercent}%</td>
                  </tr>
                  <tr>
                    <td className="py-1.5">Sódio</td>
                    <td className="py-1.5 text-right">{product.nutrition.sodium} mg</td>
                    <td className="py-1.5 text-right">{Math.round((product.nutrition.sodium / 2400) * 100)}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-white border-t border-stone-100 px-6 py-4 flex items-center justify-between gap-4 z-20">
          
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-stone-200 rounded-full px-1.5 py-0.5">
              <button
                onClick={() => setSelectedQty(Math.max(1, selectedQty - 1))}
                className="w-6 h-6 rounded-full hover:bg-stone-100 text-stone-600 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-8 text-center text-xs font-semibold text-stone-900">
                {selectedQty}
              </span>
              <button
                onClick={() => setSelectedQty(selectedQty + 1)}
                className="w-6 h-6 rounded-full hover:bg-stone-100 text-stone-900 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <span className="text-xs text-stone-500 font-medium">
              R$ {(product.price * selectedQty).toFixed(2).replace('.', ',')}
            </span>
          </div>

          <button
            onClick={handleAdd}
            className="px-6 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            Adicionar à Cesta
          </button>

        </div>

      </div>

    </div>
  );
};


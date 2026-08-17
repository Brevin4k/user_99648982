import React from 'react';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  Check
} from 'lucide-react';
import { MilkProduct } from '../types';

interface MilkComparatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  comparingProducts: MilkProduct[];
  allProducts: MilkProduct[];
  onRemoveProduct: (productId: string) => void;
  onAddProductToCompare: (product: MilkProduct) => void;
  onAddToCart: (product: MilkProduct) => void;
}

export const MilkComparatorModal: React.FC<MilkComparatorModalProps> = ({
  isOpen,
  onClose,
  comparingProducts,
  allProducts,
  onRemoveProduct,
  onAddProductToCompare,
  onAddToCart,
}) => {
  if (!isOpen) return null;

  const availableToAdd = allProducts.filter(
    (p) => !comparingProducts.some((cp) => cp.id === p.id)
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/40 backdrop-blur-xs flex items-center justify-center p-4">
      
      {/* Backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-2xl border border-stone-200/80 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col z-10">
        
        {/* Header */}
        <div className="sticky top-0 bg-white/95 px-6 py-4 border-b border-stone-100 flex items-center justify-between z-20">
          <div>
            <h2 className="font-serif-display text-lg text-stone-900">
              Comparador de Leites
            </h2>
            <p className="text-xs text-stone-400">
              Comparativo nutricional por porção de 200ml
            </p>
          </div>
          
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 space-y-6">
          
          {comparingProducts.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <p className="text-xs text-stone-400">
                Nenhum leite selecionado para comparação.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-1.5">
                {allProducts.slice(0, 3).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => onAddProductToCompare(p)}
                    className="text-xs text-stone-600 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                  >
                    + {p.shortName}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Selector */}
              {comparingProducts.length < 3 && availableToAdd.length > 0 && (
                <div className="flex items-center justify-between text-xs text-stone-500 pb-2 border-b border-stone-100">
                  <span>Comparando {comparingProducts.length} de até 3 leites:</span>
                  <div className="flex items-center gap-2">
                    <span>Adicionar:</span>
                    <select
                      onChange={(e) => {
                        const target = availableToAdd.find((p) => p.id === e.target.value);
                        if (target) onAddProductToCompare(target);
                        e.target.value = '';
                      }}
                      defaultValue=""
                      className="bg-stone-100 border-none rounded-full px-3 py-1 text-xs text-stone-700 cursor-pointer focus:outline-none"
                    >
                      <option value="" disabled>Selecionar leite...</option>
                      {availableToAdd.map((p) => (
                        <option key={p.id} value={p.id}>{p.shortName} ({p.fatPercentage})</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-stone-200">
                      <th className="p-3 text-stone-400 font-normal uppercase text-[10px] tracking-wider w-1/4">
                        Parâmetro
                      </th>
                      {comparingProducts.map((p) => (
                        <th key={p.id} className="p-3 text-left min-w-44 align-top">
                          <div className="relative space-y-2">
                            <button
                              onClick={() => onRemoveProduct(p.id)}
                              className="absolute top-0 right-0 text-stone-400 hover:text-stone-700 p-0.5 cursor-pointer"
                              title="Remover"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="w-14 h-14 rounded-lg object-cover bg-stone-100"
                            />
                            <div>
                              <h4 className="font-serif-display font-medium text-stone-900 line-clamp-1">
                                {p.shortName}
                              </h4>
                              <div className="text-xs text-stone-600 font-light mt-0.5">
                                R$ {p.price.toFixed(2).replace('.', ',')}
                              </div>
                            </div>
                            <button
                              onClick={() => onAddToCart(p)}
                              className="w-full py-1.5 px-2.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-[11px] font-medium transition-colors cursor-pointer"
                            >
                              Adicionar
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    
                    <tr>
                      <td className="p-3 text-stone-400 font-normal">Tipo</td>
                      {comparingProducts.map((p) => (
                        <td key={p.id} className="p-3 font-medium text-stone-900">
                          {p.category}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="p-3 text-stone-400 font-normal">Gordura</td>
                      {comparingProducts.map((p) => (
                        <td key={p.id} className="p-3">
                          {p.fatPercentage}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="p-3 text-stone-400 font-normal">Calorias (200ml)</td>
                      {comparingProducts.map((p) => (
                        <td key={p.id} className="p-3">
                          {p.nutrition.energyKcal} kcal
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="p-3 text-stone-400 font-normal">Proteínas</td>
                      {comparingProducts.map((p) => (
                        <td key={p.id} className="p-3 font-medium text-stone-900">
                          {p.nutrition.protein}g
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="p-3 text-stone-400 font-normal">Cálcio</td>
                      {comparingProducts.map((p) => (
                        <td key={p.id} className="p-3">
                          {p.nutrition.calcium}mg ({p.nutrition.calciumDailyPercent}%)
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="p-3 text-stone-400 font-normal">Embalagem</td>
                      {comparingProducts.map((p) => (
                        <td key={p.id} className="p-3 text-stone-500">
                          {p.packaging} • {p.volume}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="p-3 text-stone-400 font-normal align-top">Harmonização</td>
                      {comparingProducts.map((p) => (
                        <td key={p.id} className="p-3 text-[11px] text-stone-500 align-top">
                          {p.bestFor.join(', ')}
                        </td>
                      ))}
                    </tr>

                  </tbody>
                </table>
              </div>
            </>
          )}

        </div>

        {/* Footer */}
        <div className="bg-stone-50 px-6 py-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-400">
          <span>* Valores médios por porção de 200ml.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-stone-200 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>

    </div>
  );
};

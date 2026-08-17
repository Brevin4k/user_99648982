import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowUpDown, 
  RotateCcw,
  Search,
  Sparkles,
  MapPin,
  Check,
  Package,
  Plus,
  ShieldCheck
} from 'lucide-react';
import { MilkCategory, MilkProduct, MilkBrandInfo, SiteSettings } from '../types';
import { ProductCard } from './ProductCard';

interface ProductCatalogProps {
  products: MilkProduct[];
  brands: MilkBrandInfo[];
  siteSettings?: SiteSettings;
  cart: { [productId: string]: number };
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onAddToCart: (product: MilkProduct) => void;
  onUpdateQuantity: (productId: string, qty: number) => void;
  onViewDetails: (product: MilkProduct) => void;
  onOpenAdmin?: () => void;
  onResetToDefault?: () => void;
}

type SortOption = 'destaque' | 'preco-asc' | 'preco-desc' | 'calcio-desc' | 'proteina-desc' | 'gordura-asc';

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  brands,
  siteSettings,
  cart,
  searchQuery,
  onSearchChange,
  onAddToCart,
  onUpdateQuantity,
  onViewDetails,
  onOpenAdmin,
  onResetToDefault,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MilkCategory>('todas');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>('destaque');

  // Categories based dynamically on Milk Brands
  const brandCategories: { id: MilkCategory; label: string; count: number; origin?: string }[] = [
    { 
      id: 'todas', 
      label: 'Todas as Marcas', 
      count: products.length 
    },
    ...brands.map(brand => ({
      id: brand.id,
      label: brand.name,
      count: products.filter(p => p.brandId === brand.id || p.category === brand.id || p.brand.toLowerCase() === brand.name.toLowerCase()).length,
      origin: brand.origin
    }))
  ];

  const currentBrandInfo = brands.find(b => b.id === selectedCategory);

  const filterTags = [
    'Integral',
    'Semidesnatado',
    'Desnatado',
    'Zero Lactose',
    'A2A2'
  ];

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter (by brand)
      if (selectedCategory !== 'todas') {
        const matchesBrandId = p.category === selectedCategory || p.brandId === selectedCategory;
        const matchesBrandName = currentBrandInfo && p.brand.toLowerCase() === currentBrandInfo.name.toLowerCase();
        if (!matchesBrandId && !matchesBrandName) {
          return false;
        }
      }

      // Tag / type filter
      if (selectedTag) {
        const nameLower = p.name.toLowerCase();
        const shortLower = p.shortName.toLowerCase();
        const tagLower = selectedTag.toLowerCase();

        if (selectedTag === 'Integral') {
          if (!nameLower.includes('integral') && !shortLower.includes('integral')) return false;
        } else if (selectedTag === 'Semidesnatado') {
          if (!nameLower.includes('semidesnatado') && !shortLower.includes('semidesnatado') && !shortLower.includes('magro')) return false;
        } else if (selectedTag === 'Desnatado') {
          if (!nameLower.includes('desnatado') && !shortLower.includes('desnatado')) return false;
        } else if (selectedTag === 'Zero Lactose') {
          if (!p.isLactoseFree && !nameLower.includes('zero lactose') && !nameLower.includes('nolac') && !nameLower.includes('zymil')) return false;
        } else if (selectedTag === 'A2A2') {
          if (!p.isA2A2 && !nameLower.includes('a2')) return false;
        }
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesBrand = p.brand.toLowerCase().includes(q);
        const matchesTagline = p.tagline.toLowerCase().includes(q);
        const matchesDesc = p.description.toLowerCase().includes(q);
        const matchesOrigin = p.origin.farmName.toLowerCase().includes(q) || p.origin.location.toLowerCase().includes(q);
        const matchesTags = p.tags.some(t => t.toLowerCase().includes(q));

        if (!matchesName && !matchesBrand && !matchesTagline && !matchesDesc && !matchesOrigin && !matchesTags) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      switch (sortOption) {
        case 'preco-asc':
          return a.price - b.price;
        case 'preco-desc':
          return b.price - a.price;
        case 'calcio-desc':
          return b.nutrition.calcium - a.nutrition.calcium;
        case 'proteina-desc':
          return b.nutrition.protein - a.nutrition.protein;
        case 'gordura-asc':
          return parseFloat(a.fatPercentage) - parseFloat(b.fatPercentage);
        case 'destaque':
        default:
          return b.rating - a.rating;
      }
    });
  }, [products, selectedCategory, selectedTag, searchQuery, sortOption]);

  const handleResetFilters = () => {
    setSelectedCategory('todas');
    setSelectedTag(null);
    onSearchChange('');
    setSortOption('destaque');
  };

  return (
    <section id="vitrine" className="py-8 sm:py-12 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Clean Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-100">
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-medium text-stone-900 tracking-tight">
              Catálogo de Leites
            </h1>
            <p className="text-stone-500 text-xs sm:text-sm mt-0.5">
              Selecione a marca para ver os produtos disponíveis
            </p>
          </div>
        </div>

        {/* Brand Categories Bar - Large, Prominent & Animated */}
        <div className="pt-6 pb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Marcas de Leite
            </span>
            <span className="text-xs text-stone-400">
              Clique em uma marca para filtrar
            </span>
          </div>

          <div className="overflow-x-auto flex items-center gap-2.5 sm:gap-3.5 pb-3 no-scrollbar">
            {brandCategories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSelectedTag(null);
                  }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className={`px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl text-sm sm:text-base font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2.5 select-none ${
                    isActive
                      ? 'bg-stone-900 text-white shadow-lg shadow-stone-900/25 ring-2 ring-stone-900/20'
                      : 'bg-stone-100/90 text-stone-800 hover:bg-stone-200/80 hover:text-stone-950 border border-stone-200 shadow-sm'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-bold transition-colors ${
                      isActive
                        ? 'bg-stone-800 text-stone-200'
                        : 'bg-stone-200/90 text-stone-700'
                    }`}
                  >
                    {cat.count}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Selected Brand Banner / Details if a specific brand is chosen */}
        {currentBrandInfo && selectedCategory !== 'todas' && (
          <motion.div 
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="my-3 px-5 py-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs"
          >
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-serif-display font-semibold text-lg text-stone-900">
                {currentBrandInfo.name}
              </span>
              {currentBrandInfo.badge && (
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-stone-900 text-white">
                  {currentBrandInfo.badge}
                </span>
              )}
              <span className="text-xs text-stone-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                {currentBrandInfo.origin}
              </span>
              <span className="text-xs text-stone-600 hidden md:inline">
                • {currentBrandInfo.description}
              </span>
            </div>
            <div className="text-xs text-stone-600 whitespace-nowrap">
              Mostrando <strong className="text-stone-900 font-bold">{filteredProducts.length}</strong> produtos
            </div>
          </motion.div>
        )}

        {/* Sub-filter line */}
        <div className="py-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100">
          
          {/* Quick type tags */}
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="text-xs font-medium text-stone-500 mr-1 shrink-0">Tipo:</span>
            {filterTags.map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <motion.button
                  key={tag}
                  onClick={() => setSelectedTag(isSelected ? null : tag)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-3 py-1.5 text-xs rounded-xl whitespace-nowrap font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-50 border border-stone-200'
                  }`}
                >
                  {tag}
                </motion.button>
              );
            })}
            {selectedTag && (
              <button
                onClick={() => setSelectedTag(null)}
                className="text-xs text-stone-500 hover:text-stone-900 ml-1 shrink-0 underline cursor-pointer font-medium"
              >
                Limpar tipo
              </button>
            )}
          </div>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2 self-end sm:self-auto text-xs text-stone-500">
            <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="text-xs bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5 text-stone-700 focus:outline-none cursor-pointer font-medium"
            >
              <option value="destaque">Destaques</option>
              <option value="preco-asc">Menor Preço</option>
              <option value="preco-desc">Maior Preço</option>
              <option value="calcio-desc">Maior Cálcio</option>
              <option value="proteina-desc">Maior Proteína</option>
              <option value="gordura-asc">Menor Gordura</option>
            </select>
          </div>

        </div>

        {/* Active search filter feedback */}
        {(searchQuery || selectedTag || selectedCategory !== 'todas') && (
          <div className="mb-6 flex items-center justify-between bg-stone-50 border border-stone-200/60 px-4 py-2 rounded-xl text-xs text-stone-600">
            <span>
              Mostrando {filteredProducts.length} de {products.length} itens {selectedCategory !== 'todas' && `na marca ${brandCategories.find(c => c.id === selectedCategory)?.label}`} {searchQuery && `para "${searchQuery}"`}
            </span>
            <button
              onClick={handleResetFilters}
              className="text-stone-900 font-medium flex items-center gap-1 underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Ver todas as marcas
            </button>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                cartQuantity={cart[product.id] || 0}
                onAddToCart={onAddToCart}
                onUpdateQuantity={onUpdateQuantity}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          /* Total Zero State (When everything was cleared) */
          <div className="text-center py-20 max-w-md mx-auto space-y-4 bg-stone-50/80 rounded-3xl border border-stone-200 p-8 shadow-xs">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-stone-200/80 text-stone-600 flex items-center justify-center">
              <Package className="w-8 h-8 stroke-[1.5]" />
            </div>
            <div>
              <h3 className="font-serif-display text-xl font-bold text-stone-900">
                Catálogo Zerado
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-1 leading-relaxed">
                Todos os produtos e marcas foram apagados. Você pode começar a cadastrar seus produtos no Painel Admin ou restaurar o catálogo demonstrativo padrão.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              {onOpenAdmin && (
                <button
                  onClick={onOpenAdmin}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold cursor-pointer hover:bg-stone-800 flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Cadastrar Produtos (Admin)</span>
                </button>
              )}
              {onResetToDefault && (
                <button
                  onClick={onResetToDefault}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-stone-700 text-xs font-semibold cursor-pointer hover:bg-stone-100 flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar Catálogo Padrão</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Clean Empty State for search or category filter */
          <div className="text-center py-16 max-w-sm mx-auto space-y-3">
            <Search className="w-8 h-8 text-stone-300 mx-auto" />
            <h3 className="font-serif-display text-lg font-medium text-stone-900">
              Nenhum produto encontrado
            </h3>
            <p className="text-xs text-stone-400">
              Tente redefinir a busca ou selecionar outra marca de leite.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-full bg-stone-900 text-white text-xs font-medium cursor-pointer hover:bg-stone-800"
            >
              Ver todas as marcas
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

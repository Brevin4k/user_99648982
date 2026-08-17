import React from 'react';
import { motion } from 'motion/react';
import { 
  Milk, 
  ShoppingBag, 
  Search, 
  X,
  SlidersHorizontal,
  Lock
} from 'lucide-react';
import { SiteSettings } from '../types';

interface NavbarProps {
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  siteSettings?: SiteSettings;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  cartTotal,
  onOpenCart,
  onOpenAdmin,
  searchQuery,
  onSearchChange,
  siteSettings = {
    siteName: 'Puro Campo',
    tagline: 'Vitrine de Leites Selecionados',
    description: '',
    phone: '',
    footerText: '',
  },
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 transition-all shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-4">
          
          {/* Brand Logo & Name */}
          <div 
            id="brand-logo"
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <div className="w-10 h-10 rounded-2xl bg-stone-900 text-stone-100 flex items-center justify-center shadow-xs">
              <Milk className="w-5 h-5 stroke-[1.8]" />
            </div>
            <div>
              <span className="font-serif-display font-semibold text-lg sm:text-xl text-stone-900 tracking-tight">
                {siteSettings.siteName}
              </span>
              <p className="text-[10px] text-stone-400 font-medium tracking-wide uppercase">
                {siteSettings.tagline || 'Catálogo de Marcas'}
              </p>
            </div>
          </div>

          {/* Search bar & Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Quick Search */}
            <div className="relative">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Buscar marca ou leite..."
                  className="w-36 sm:w-60 pl-8 pr-7 py-2 text-xs bg-stone-50 border border-stone-200 rounded-full focus:outline-none focus:ring-2 focus:ring-stone-400 focus:bg-white transition-all placeholder:text-stone-400"
                />
                {searchQuery && (
                  <button 
                    onClick={() => onSearchChange('')}
                    className="absolute right-2.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                    title="Limpar busca"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Admin Panel Button */}
            <motion.button
              id="nav-btn-admin"
              onClick={onOpenAdmin}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-full border border-stone-200 bg-white text-stone-700 hover:text-stone-950 hover:border-stone-400 transition-all cursor-pointer shadow-xs"
              title="Abrir Painel de Administração"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-stone-600" />
              <span className="hidden sm:inline">Painel Admin</span>
            </motion.button>

            {/* Cart / Basket Button */}
            <motion.button
              id="nav-btn-cart"
              onClick={onOpenCart}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full bg-stone-900 text-white hover:bg-stone-800 transition-all cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {cartCount > 0 ? `R$ ${cartTotal.toFixed(2).replace('.', ',')}` : 'Cesta'}
              </span>
              {cartCount > 0 && (
                <span className="w-4.5 h-4.5 rounded-full bg-white text-stone-900 text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </motion.button>
          </div>

        </div>
      </div>
    </header>
  );
};


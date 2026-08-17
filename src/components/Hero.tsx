import React, { useState } from 'react';
import { 
  ArrowRight, 
  ShieldCheck, 
  Leaf, 
  Droplets,
  Star
} from 'lucide-react';
import { MilkProduct } from '../types';

interface HeroProps {
  onExploreClick: () => void;
  onOpenCompare: () => void;
  onQuickView: (product: MilkProduct) => void;
  featuredProducts: MilkProduct[];
}

export const Hero: React.FC<HeroProps> = ({
  onExploreClick,
  onOpenCompare,
  onQuickView,
  featuredProducts,
}) => {
  const [activeHighlightIndex, setActiveHighlightIndex] = useState(0);
  const currentProduct = featuredProducts[activeHighlightIndex] || featuredProducts[0];

  return (
    <section id="hero" className="relative bg-white pt-10 pb-16 lg:pt-16 lg:pb-24 border-b border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Typography and Value Proposition */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Minimalist Top Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-medium tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
              <span>Catálogo das Melhores Marcas de Leite do Brasil</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif-display text-4xl sm:text-5xl xl:text-6xl font-normal text-stone-950 leading-[1.15] tracking-tight">
              O melhor leite das <br />
              <span className="font-serif-display italic font-light text-stone-600">grandes marcas brasileiras.</span>
            </h1>

            {/* Subheading */}
            <p className="text-stone-500 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Explore o catálogo completo de leites por marca: Itambé, Jussara, Piracanjuba, Parmalat, Ninho, Tirol, Xandô e Leitíssimo. Ficha técnica, nutrientes e pedido direto.
            </p>

            {/* Clean Feature Line */}
            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-stone-100 max-w-lg mx-auto lg:mx-0">
              <div className="text-left">
                <div className="text-sm font-semibold text-stone-900">8 Grandes Marcas</div>
                <div className="text-xs text-stone-400 mt-0.5">Catálogo unificado</div>
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-stone-900">A2A2 & Zero Lactose</div>
                <div className="text-xs text-stone-400 mt-0.5">Todas as variedades</div>
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-stone-900">Tabela Nutricional</div>
                <div className="text-xs text-stone-400 mt-0.5">Padrão ANVISA</div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                id="hero-btn-explore"
                onClick={onExploreClick}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-stone-900 text-white font-medium text-xs sm:text-sm hover:bg-stone-800 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Ver Vitrine de Leites</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-btn-compare"
                onClick={onOpenCompare}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-stone-50 text-stone-800 font-medium text-xs sm:text-sm border border-stone-200 hover:bg-stone-100 hover:border-stone-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Comparar Nutrientes</span>
              </button>
            </div>

            {/* Minimal trust indicator */}
            <div className="pt-2 text-xs text-stone-400 flex items-center justify-center lg:justify-start gap-2">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-current" />
                ))}
              </div>
              <span>4.9/5 em mais de 1.500 entregas semanais</span>
            </div>

          </div>

          {/* Right Column: Clean Editorial Product Card */}
          <div className="lg:col-span-5">
            <div className="bg-stone-50/80 rounded-2xl p-6 border border-stone-200/60">
              
              {/* Clean switcher */}
              <div className="flex items-center justify-between gap-1 pb-4 mb-4 border-b border-stone-200/50">
                <span className="text-[11px] font-medium tracking-wide uppercase text-stone-400">
                  Em Destaque
                </span>
                <div className="flex items-center gap-1 bg-stone-200/50 p-0.5 rounded-lg text-xs">
                  {featuredProducts.slice(0, 3).map((p, idx) => (
                    <button
                      key={p.id}
                      onClick={() => setActiveHighlightIndex(idx)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                        activeHighlightIndex === idx 
                          ? 'bg-white text-stone-900 shadow-xs' 
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      {p.brand}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Card Body */}
              {currentProduct && (
                <div className="space-y-4">
                  <div 
                    className="relative aspect-4/3 rounded-xl overflow-hidden bg-white cursor-pointer"
                    onClick={() => onQuickView(currentProduct)}
                  >
                    <img 
                      src={currentProduct.imageUrl} 
                      alt={currentProduct.name} 
                      className="w-full h-full object-cover"
                    />
                    {currentProduct.badge && (
                      <div className="absolute top-3 left-3 bg-stone-900 text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                        {currentProduct.badge}
                      </div>
                    )}
                    <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-stone-800 text-[11px] font-medium px-2.5 py-1 rounded-lg border border-stone-200/60">
                      {currentProduct.packaging}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 
                        className="font-serif-display text-lg font-medium text-stone-900 hover:text-stone-700 transition-colors cursor-pointer"
                        onClick={() => onQuickView(currentProduct)}
                      >
                        {currentProduct.name}
                      </h2>
                      <span className="text-base font-semibold text-stone-900">
                        R$ {currentProduct.price.toFixed(2).replace('.', ',')}
                      </span>
                    </div>

                    <p className="text-xs text-stone-500 mt-1 line-clamp-1">
                      {currentProduct.tagline}
                    </p>

                    {/* Nutrition stats */}
                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-stone-200/50 text-center">
                      <div className="bg-white p-2 rounded-lg border border-stone-200/40">
                        <span className="block text-[10px] text-stone-400">Gordura</span>
                        <span className="font-semibold text-xs text-stone-800">{currentProduct.fatPercentage}</span>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-stone-200/40">
                        <span className="block text-[10px] text-stone-400">Proteína</span>
                        <span className="font-semibold text-xs text-stone-800">{currentProduct.nutrition.protein}g</span>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-stone-200/40">
                        <span className="block text-[10px] text-stone-400">Cálcio</span>
                        <span className="font-semibold text-xs text-stone-800">{currentProduct.nutrition.calcium}mg</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onQuickView(currentProduct)}
                      className="w-full mt-3 py-2 rounded-lg bg-white hover:bg-stone-100 text-stone-800 font-medium text-xs border border-stone-200 transition-colors cursor-pointer"
                    >
                      Ver detalhes e tabela nutricional
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};


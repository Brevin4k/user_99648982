import React from 'react';
import { 
  Scale, 
  ArrowRight, 
  Check
} from 'lucide-react';
import { MilkProduct } from '../types';

interface MilkComparatorSectionProps {
  comparingProducts: MilkProduct[];
  onOpenCompareModal: () => void;
  onQuickComparePresets: (presetIds: string[]) => void;
}

export const MilkComparatorSection: React.FC<MilkComparatorSectionProps> = ({
  comparingProducts,
  onOpenCompareModal,
  onQuickComparePresets,
}) => {
  return (
    <section id="comparador-section" className="py-16 bg-stone-50 border-t border-b border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Info */}
          <div className="lg:col-span-7 space-y-4">
            <span className="text-[11px] font-medium uppercase tracking-widest text-stone-400">
              Guia Nutricional
            </span>

            <h2 className="font-serif-display text-2xl sm:text-3xl lg:text-4xl font-normal text-stone-900 leading-tight">
              Qual leite melhor se adapta <br />ao seu organismo?
            </h2>

            <p className="text-stone-500 text-xs sm:text-sm leading-relaxed max-w-xl">
              A digestibilidade varia conforme a <strong>proteína beta-caseína (A1 vs A2)</strong>, 
              enquanto o teor natural de gordura define o ponto de crema do café e a textura de receitas.
            </p>

            {/* Quick Presets */}
            <div className="pt-2 space-y-2">
              <span className="text-xs text-stone-400 block font-medium">
                Comparações frequentes:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onQuickComparePresets(['itambe-integral', 'piracanjuba-a2', 'parmalat-zymil-zero-lactose'])}
                  className="px-3 py-1.5 rounded-full bg-white text-stone-700 hover:text-stone-950 text-xs border border-stone-200 transition-colors cursor-pointer"
                >
                  Itambé vs Piracanjuba A2 vs Parmalat Zymil
                </button>

                <button
                  onClick={() => onQuickComparePresets(['xando-tipo-a-integral', 'leitissimo-integral-garrafa'])}
                  className="px-3 py-1.5 rounded-full bg-white text-stone-700 hover:text-stone-950 text-xs border border-stone-200 transition-colors cursor-pointer"
                >
                  Xandô Tipo A vs Leitíssimo a Pasto
                </button>

                <button
                  onClick={() => onQuickComparePresets(['ninho-forti-integral', 'molico-desnatado-nestle'])}
                  className="px-3 py-1.5 rounded-full bg-white text-stone-700 hover:text-stone-950 text-xs border border-stone-200 transition-colors cursor-pointer"
                >
                  Ninho Forti+ vs Molico 0% Cálcio
                </button>
              </div>
            </div>

          </div>

          {/* Right Card / Clean CTA Box */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-2xl border border-stone-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-900 uppercase tracking-wide">
                Tabela Nutricional
              </span>
              <span className="text-[11px] bg-stone-100 text-stone-700 font-medium px-2.5 py-0.5 rounded-full">
                {comparingProducts.length} na fila
              </span>
            </div>

            <div className="space-y-2 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                <span>Gordura, Proteínas e Cálcio biodisponível</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                <span>Fator de digestão estomacal sem estufamento</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                <span>Compatibilidade para café, culinária ou consumo puro</span>
              </div>
            </div>

            <button
              onClick={onOpenCompareModal}
              className="w-full py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-medium text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>Abrir Comparador Nutricional</span>
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};


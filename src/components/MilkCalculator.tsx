import React, { useState } from 'react';
import { 
  Users, 
  Coffee, 
  ArrowRight, 
  Truck,
  Check
} from 'lucide-react';
import { MilkProduct } from '../types';

interface MilkCalculatorProps {
  products: MilkProduct[];
  onAddCustomPackToCart: (items: { product: MilkProduct; quantity: number }[]) => void;
}

export const MilkCalculator: React.FC<MilkCalculatorProps> = ({
  products,
  onAddCustomPackToCart,
}) => {
  const [profileType, setProfileType] = useState<'familia' | 'b2b'>('familia');
  
  // Family calculator state
  const [peopleCount, setPeopleCount] = useState<number>(3);
  const [consumptionLevel, setConsumptionLevel] = useState<'moderado' | 'alto' | 'fitness'>('moderado');
  const [primaryMilkId, setPrimaryMilkId] = useState<string>('leite-a2a2-ouro');

  // B2B state
  const [coffeePerDay, setCoffeePerDay] = useState<number>(80);

  // Calculations for Family
  const dailyGlassesPerPerson = consumptionLevel === 'moderado' ? 1.2 : consumptionLevel === 'alto' ? 2.2 : 1.8;
  const weeklyLitersFamily = Math.max(1, Math.round((peopleCount * dailyGlassesPerPerson * 0.2 * 7)));
  
  const chosenMilk = products.find(p => p.id === primaryMilkId) || products[0];
  const unitPrice = chosenMilk.price;
  const weeklyTotalWithoutDiscount = weeklyLitersFamily * unitPrice;
  const farmClubDiscount = 0.10;
  const weeklyTotalWithDiscount = weeklyTotalWithoutDiscount * (1 - farmClubDiscount);

  // Calculations for B2B
  const b2bWeeklyLiters = Math.round((coffeePerDay * 0.15 * 6));

  const handleApplyFamilyPack = () => {
    onAddCustomPackToCart([
      { product: chosenMilk, quantity: weeklyLitersFamily }
    ]);
  };

  return (
    <section id="calculadora" className="py-20 bg-stone-50/70 border-t border-b border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Clean Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <span className="text-[11px] font-medium uppercase tracking-widest text-stone-400">
            Calculadora de Consumo
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-stone-900 tracking-tight">
            Descubra sua demanda semanal
          </h2>
          <p className="text-stone-500 text-sm">
            Planeje o abastecimento da sua casa ou cafeteria com entregas semanais programadas.
          </p>

          {/* Minimal Switcher */}
          <div className="inline-flex p-1 bg-stone-200/60 rounded-full mt-4">
            <button
              onClick={() => setProfileType('familia')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                profileType === 'familia'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Residencial / Família</span>
            </button>
            <button
              onClick={() => setProfileType('b2b')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                profileType === 'b2b'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Cafeterias & Negócios</span>
            </button>
          </div>
        </div>

        {profileType === 'familia' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Input Controls */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200/70 space-y-6">
              
              {/* Question 1: Number of people */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-700 block">
                  1. Quantas pessoas consomem leite?
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      onClick={() => setPeopleCount(num)}
                      className={`py-2 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                        peopleCount === num
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      {num === 5 ? '5+' : num} {num === 1 ? 'pessoa' : 'pessoas'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 2: Consumption profile */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-700 block">
                  2. Intensidade de consumo:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => setConsumptionLevel('moderado')}
                    className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${
                      consumptionLevel === 'moderado'
                        ? 'border-stone-900 bg-stone-50 font-medium'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <div className="text-xs text-stone-900 font-semibold">Moderado</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">Café diário e uso ocasional</div>
                  </button>

                  <button
                    onClick={() => setConsumptionLevel('alto')}
                    className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${
                      consumptionLevel === 'alto'
                        ? 'border-stone-900 bg-stone-50 font-medium'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <div className="text-xs text-stone-900 font-semibold">Alto</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">Crianças e vitaminas frequentes</div>
                  </button>

                  <button
                    onClick={() => setConsumptionLevel('fitness')}
                    className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${
                      consumptionLevel === 'fitness'
                        ? 'border-stone-900 bg-stone-50 font-medium'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <div className="text-xs text-stone-900 font-semibold">Shakes & Proteína</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">Treinos e alta ingestão</div>
                  </button>
                </div>
              </div>

              {/* Question 3: Preferred milk type */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-700 block">
                  3. Tipo de leite preferido:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {products.slice(0, 4).map((milk) => (
                    <button
                      key={milk.id}
                      onClick={() => setPrimaryMilkId(milk.id)}
                      className={`p-3 text-left rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                        primaryMilkId === milk.id
                          ? 'border-stone-900 bg-stone-50'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-stone-900">{milk.shortName}</div>
                        <div className="text-[11px] text-stone-400">{milk.fatPercentage} Gordura</div>
                      </div>
                      <div className="text-xs font-semibold text-stone-700">
                        R$ {milk.price.toFixed(2).replace('.', ',')}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Clean Result Card */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200/80 flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                <span className="text-[11px] font-medium uppercase tracking-widest text-stone-400">
                  Estimativa Semanal
                </span>

                <div className="space-y-1">
                  <div className="text-3xl sm:text-4xl font-serif-display font-light text-stone-900">
                    {weeklyLitersFamily} Litros <span className="text-sm font-normal text-stone-500">/ semana</span>
                  </div>
                  <p className="text-xs text-stone-500">
                    Recomendado para {peopleCount} {peopleCount === 1 ? 'pessoa' : 'pessoas'} com reposição em garrafas de vidro retornáveis.
                  </p>
                </div>

                <div className="bg-stone-50 rounded-xl p-4 space-y-2 text-xs border border-stone-100">
                  <div className="flex justify-between text-stone-600">
                    <span>{weeklyLitersFamily}x {chosenMilk.name}</span>
                    <span>R$ {weeklyTotalWithoutDiscount.toFixed(2).replace('.', ',')}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-stone-900 pt-2 border-t border-stone-200/60">
                    <span>Total com desconto do clube (-10%):</span>
                    <span className="text-stone-900 font-bold">R$ {weeklyTotalWithDiscount.toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <Truck className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                  <span>Entrega refrigerada semanal programada.</span>
                </div>
              </div>

              <button
                onClick={handleApplyFamilyPack}
                className="w-full py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-medium text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Adicionar {weeklyLitersFamily}L à Cesta</span>
              </button>

            </div>

          </div>
        ) : (
          /* B2B Cafeterias View */
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200/80 max-w-3xl mx-auto space-y-6">
            <div className="space-y-2">
              <span className="text-[11px] font-medium uppercase tracking-widest text-stone-400">
                Atendimento Comercial B2B
              </span>
              <h3 className="font-serif-display text-2xl font-normal text-stone-900">
                Fornecimento para Cafeterias Especiais
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
                Leite com microespuma estável para Latte Art e formulação especial sem queimar na vaporização contínua.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <div className="text-xs font-semibold text-stone-700">
                Média de cafés com leite servidos por dia: <strong className="text-stone-900 font-bold">{coffeePerDay} / dia</strong>
              </div>
              
              <input
                type="range"
                min="30"
                max="300"
                step="10"
                value={coffeePerDay}
                onChange={(e) => setCoffeePerDay(Number(e.target.value))}
                className="w-full accent-stone-900 cursor-pointer"
              />

              <div className="p-4 bg-stone-50 rounded-xl text-xs space-y-1 border border-stone-100">
                <div className="text-stone-600">Demanda semanal estimada:</div>
                <div className="text-xl font-serif-display font-medium text-stone-900">
                  ~{b2bWeeklyLiters} Litros por semana
                </div>
              </div>

              <a
                href={`https://wa.me/5535998765432?text=Olá!%20Gostaria%20de%20um%20orçamento%20B2B%20para%20minha%20cafeteria%20(consumo%20estimado%20de%20${b2bWeeklyLiters}L/semana).`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-medium text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Solicitar Cotação B2B via WhatsApp</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};


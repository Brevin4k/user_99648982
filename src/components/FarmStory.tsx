import React, { useState } from 'react';
import { 
  Check
} from 'lucide-react';

export const FarmStory: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      number: '01',
      title: 'Pasto Livre & Bem-Estar',
      subtitle: 'Alimentação natural na Serra da Mantiqueira',
      description: 'Nossas vacas Jersey e Girolando vivem livres em pastagens com capim fresco e água mineral de nascente. Respeitamos o ciclo biológico de cada animal sem uso de hormônios ou confinamento forçado.',
      imageUrl: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
    },
    {
      number: '02',
      title: 'Ordenha em Circuito Fechado',
      subtitle: 'Higiene rigorosa e temperatura controlada',
      description: 'A ordenha ocorre em ambiente calmo e climatizado. O leite é transportado diretamente em tubulações de aço inox 316L aos tanques de expansão a 3°C, preservando sua pureza intacta.',
      imageUrl: 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=800&q=80'
    },
    {
      number: '03',
      title: 'Pasteurização Tipo A',
      subtitle: '72°C por 15 segundos: preserva a nata e nutrientes',
      description: 'Diferente do leite ultraprocessado UHT de prateleira que é fervido a 140°C, nossa pasteurização branda elimina bactérias nocivas mantendo as enzimas ativas e o sabor puro do campo.',
      imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'
    },
    {
      number: '04',
      title: 'Envase em Vidro Retornável',
      subtitle: 'Entrega refrigerada em até 24 horas',
      description: 'O leite envasado nas primeiras horas do dia chega a cafeterias, empórios e residências em menos de 24 horas, mantendo a cadeia fria e reduzindo o descarte com o sistema de retorno de garrafas.',
      imageUrl: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=800&q=80'
    }
  ];

  return (
    <section id="fazenda" className="py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Clean Heading */}
        <div className="max-w-2xl space-y-2 mb-12">
          <span className="text-[11px] font-medium uppercase tracking-widest text-stone-400">
            Origem e Processo
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-stone-900 tracking-tight">
            Do pasto à sua mesa em menos de 24 horas
          </h2>
          <p className="text-stone-500 text-sm leading-relaxed">
            Processo transparente de ponta a ponta com respeito animal, rastreabilidade e foco no sabor autêntico.
          </p>
        </div>

        {/* Minimal Step Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-8 border-b border-stone-100 pb-4">
          {steps.map((s, index) => {
            const isActive = activeStep === index;
            return (
              <button
                key={s.number}
                onClick={() => setActiveStep(index)}
                className={`py-2 text-left transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? 'border-stone-900 text-stone-900 font-medium'
                    : 'border-transparent text-stone-400 hover:text-stone-700'
                }`}
              >
                <div className="text-[11px]">Etapa {s.number}</div>
                <div className="text-xs sm:text-sm truncate mt-0.5">{s.title}</div>
              </button>
            );
          })}
        </div>

        {/* Active Step Clean Display */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
          
          {/* Image */}
          <div className="lg:col-span-6 relative aspect-4/3 rounded-2xl overflow-hidden bg-stone-100">
            <img
              src={steps[activeStep].imageUrl}
              alt={steps[activeStep].title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-semibold text-stone-400">
              Etapa {steps[activeStep].number}
            </span>
            <h3 className="font-serif-display text-2xl sm:text-3xl font-normal text-stone-900">
              {steps[activeStep].title}
            </h3>
            <h4 className="text-sm font-medium text-stone-700">
              {steps[activeStep].subtitle}
            </h4>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              {steps[activeStep].description}
            </p>

            {/* Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-4 border-t border-stone-100 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                <span>Zero antibióticos residuais</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                <span>Rastreabilidade de lote</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                <span>Sem aditivos ou estabilizantes</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                <span>Energia solar na ordenha</span>
              </div>
            </div>
          </div>

        </div>

        {/* Minimal metrics strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-16 mt-16 border-t border-stone-100 text-center md:text-left">
          <div>
            <div className="font-serif-display text-2xl sm:text-3xl font-light text-stone-900">100%</div>
            <div className="text-xs text-stone-500 mt-1">Leite fresco Tipo A</div>
          </div>
          <div>
            <div className="font-serif-display text-2xl sm:text-3xl font-light text-stone-900">&lt; 24h</div>
            <div className="text-xs text-stone-500 mt-1">Do campo à entrega</div>
          </div>
          <div>
            <div className="font-serif-display text-2xl sm:text-3xl font-light text-stone-900">0%</div>
            <div className="text-xs text-stone-500 mt-1">Conservantes químicos</div>
          </div>
          <div>
            <div className="font-serif-display text-2xl sm:text-3xl font-light text-stone-900">85%</div>
            <div className="text-xs text-stone-500 mt-1">Garrafas reutilizadas</div>
          </div>
        </div>

      </div>
    </section>
  );
};


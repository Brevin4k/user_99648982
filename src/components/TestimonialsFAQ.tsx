import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  MessageCircle, 
  Phone, 
  Mail, 
  MapPin
} from 'lucide-react';
import { FAQItem } from '../types';

interface TestimonialsFAQProps {
  faqItems: FAQItem[];
}

export const TestimonialsFAQ: React.FC<TestimonialsFAQProps> = ({ faqItems }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const testimonials = [
    {
      name: 'Camila Alcantara',
      role: 'Barista & Sócia na Cafeteria Origem',
      text: 'O Leite A2A2 revolucionou nossas bebidas com espresso. A microespuma é densa, sedosa e tem um dulçor natural inacreditável.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
    },
    {
      name: 'Dr. Rodrigo Menezes',
      role: 'Médico Gastroenterologista',
      text: 'Sempre sofria com estufamento ao tomar leite comum, até testar o Leite A2A2. Minha digestão foi perfeita desde o primeiro copo.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
    },
    {
      name: 'Beatriz Vasconcelos',
      role: 'Assinante Semanal',
      text: 'A entrega das garrafas de vidro toda terça é um hábito da casa. O leite tem nata de verdade no gargalo, lembra minha infância.',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'
    }
  ];

  return (
    <section id="faq" className="py-20 bg-stone-50/60 border-t border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Testimonials */}
        <div className="mb-20">
          <div className="max-w-xl mb-10 space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-widest text-stone-400">
              Experiências
            </span>
            <h2 className="font-serif-display text-3xl font-normal text-stone-900 tracking-tight">
              O que dizem sobre nosso leite
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div 
                key={idx}
                className="space-y-4"
              >
                <p className="text-xs sm:text-sm text-stone-600 italic leading-relaxed">
                  &quot;{t.text}&quot;
                </p>

                <div className="flex items-center gap-3 pt-3 border-t border-stone-200/60">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-9 h-9 rounded-full object-cover grayscale opacity-90"
                  />
                  <div>
                    <h4 className="font-medium text-xs text-stone-900">
                      {t.name}
                    </h4>
                    <p className="text-[11px] text-stone-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pt-10 border-t border-stone-200/60">
          
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[11px] font-medium uppercase tracking-widest text-stone-400">
              Dúvidas Frequentes
            </span>
            <h3 className="font-serif-display text-3xl font-normal text-stone-900 tracking-tight">
              Perguntas e Respostas
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              Dúvidas sobre pasteurização, entrega em garrafas de vidro retornáveis ou pedidos comerciais.
            </p>

            <div className="pt-3 space-y-2 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>WhatsApp: (35) 99876-5432</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-stone-400" />
                <span>contato@fazendapurocampo.com.br</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                <span>Estrada da Mantiqueira, Km 14 - Pouso Alto / MG</span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href="https://wa.me/5535998765432?text=Olá!%20Gostaria%20de%20tirar%20uma%20dúvida%20sobre%20os%20leites%20da%20Fazenda%20Puro%20Campo."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-medium text-xs transition-colors cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Conversar no WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Accordion FAQ Items */}
          <div className="lg:col-span-7 divide-y divide-stone-200/80">
            {faqItems.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className="py-4"
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full text-left flex items-center justify-between gap-4 font-serif-display font-medium text-sm sm:text-base text-stone-900 hover:text-stone-600 cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <span className="text-stone-400 shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="mt-2 text-xs sm:text-sm text-stone-500 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
};


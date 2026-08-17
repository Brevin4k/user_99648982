import React from 'react';
import { SiteSettings } from '../types';

interface FooterProps {
  siteSettings?: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({
  siteSettings = {
    siteName: 'Puro Campo',
    tagline: 'Vitrine de Leites Selecionados',
    description: '',
    phone: '',
    footerText: 'Catálogo das principais marcas de leite do Brasil.',
  },
}) => {
  return (
    <footer className="bg-stone-900 text-stone-300 py-10 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
        <div>
          <span className="font-serif-display text-white font-semibold text-base">{siteSettings.siteName}</span>
          <span className="ml-2 text-stone-500">• {siteSettings.footerText || siteSettings.tagline || 'Catálogo das principais marcas de leite do Brasil.'}</span>
        </div>
        <div className="text-stone-500 text-[11px]">
          © {new Date().getFullYear()} {siteSettings.siteName}. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};

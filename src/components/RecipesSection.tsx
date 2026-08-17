import React, { useState } from 'react';
import { 
  Clock, 
  Users, 
  ArrowRight, 
  X, 
  Plus
} from 'lucide-react';
import { Recipe, MilkProduct } from '../types';

interface RecipesSectionProps {
  recipes: Recipe[];
  products: MilkProduct[];
  onAddToCart: (product: MilkProduct) => void;
}

export const RecipesSection: React.FC<RecipesSectionProps> = ({
  recipes,
  products,
  onAddToCart,
}) => {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const handleAddMilkFromRecipe = (milkId: string) => {
    const milk = products.find(p => p.id === milkId) || products[0];
    onAddToCart(milk);
  };

  return (
    <section id="receitas" className="py-20 bg-white border-t border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Clean Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-widest text-stone-400">
              Culinária & Harmonização
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-stone-900 tracking-tight mt-1">
              Receitas com Leite Puro
            </h2>
            <p className="text-stone-500 text-sm mt-1 max-w-lg">
              Explore o comportamento e a textura do leite fresco em sobremesas, cafés e pratos artesanais.
            </p>
          </div>
        </div>

        {/* Recipes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              onClick={() => setSelectedRecipe(recipe)}
              className="group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-stone-100 mb-3">
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-white/90 text-stone-700 text-[10px] font-medium px-2 py-0.5 rounded border border-stone-200/50">
                    {recipe.category}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] text-stone-400">
                    <span>{recipe.timeMinutes} min</span>
                    <span>•</span>
                    <span>{recipe.servings} porções</span>
                  </div>

                  <h3 className="font-serif-display font-medium text-base text-stone-900 group-hover:text-stone-600 transition-colors line-clamp-1">
                    {recipe.title}
                  </h3>

                  <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                    {recipe.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 mt-2 flex items-center text-xs font-medium text-stone-900 group-hover:text-stone-600 transition-colors">
                <span>Ver receita</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Recipe Modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setSelectedRecipe(null)} />
          
          <div className="relative bg-white rounded-2xl border border-stone-200/80 w-full max-w-xl max-h-[85vh] overflow-hidden flex flex-col z-10">
            
            {/* Modal Header */}
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-stone-100 flex items-center justify-between z-20">
              <span className="text-xs text-stone-500 uppercase tracking-wider">
                {selectedRecipe.category}
              </span>
              <button
                onClick={() => setSelectedRecipe(null)}
                className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6 space-y-6">
              
              <div className="relative aspect-16/9 rounded-xl overflow-hidden bg-stone-100">
                <img
                  src={selectedRecipe.imageUrl}
                  alt={selectedRecipe.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h3 className="font-serif-display text-2xl font-normal text-stone-900">
                  {selectedRecipe.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-500 mt-1 leading-relaxed">
                  {selectedRecipe.description}
                </p>

                <div className="flex items-center gap-3 mt-3 text-xs text-stone-500">
                  <span>Tempo: <strong>{selectedRecipe.timeMinutes} min</strong></span>
                  <span>•</span>
                  <span>Porções: <strong>{selectedRecipe.servings}</strong></span>
                  <span>•</span>
                  <span>Dificuldade: <strong>{selectedRecipe.difficulty}</strong></span>
                </div>
              </div>

              {/* Recommended milk badge */}
              <div className="bg-stone-50 border border-stone-200/80 p-3.5 rounded-xl flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-stone-400 block text-[11px]">Leite recomendado:</span>
                  <span className="font-medium text-stone-900">{selectedRecipe.recommendedMilkName}</span>
                </div>
                <button
                  onClick={() => handleAddMilkFromRecipe(selectedRecipe.recommendedMilkId)}
                  className="px-3 py-1.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar leite</span>
                </button>
              </div>

              {/* Ingredients */}
              <div className="space-y-2">
                <h4 className="font-medium text-xs text-stone-900 uppercase tracking-wider">
                  Ingredientes
                </h4>
                <ul className="space-y-1 text-xs text-stone-600">
                  {selectedRecipe.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1 h-1 rounded-full bg-stone-400 mt-2 shrink-0"></span>
                      <span>{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Instructions */}
              <div className="space-y-2">
                <h4 className="font-medium text-xs text-stone-900 uppercase tracking-wider">
                  Modo de Preparo
                </h4>
                <ol className="space-y-2 text-xs text-stone-600">
                  {selectedRecipe.instructions.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-stone-400 font-semibold text-xs shrink-0">
                        {i + 1}.
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

            </div>

          </div>
        </div>
      )}

    </section>
  );
};


import React from 'react';
import { X, Flame, Sparkles, CheckCircle2, ShoppingBag, AlertCircle } from 'lucide-react';
import FoodImage from './FoodImage';
import { DietBadge } from './FoodCard';
import { useSmartBite } from '../context/SmartBiteContext';

export default function KnowYourFoodModal({ food, onClose }) {
  const { addToCart, logMeal } = useSmartBite();

  if (!food) return null;

  const macroItems = [
    { label: 'Protein', value: `${food.nutrition.protein}g`, color: 'bg-emerald-500' },
    { label: 'Carbs', value: `${food.nutrition.carbs}g`, color: 'bg-amber-500' },
    { label: 'Fats', value: `${food.nutrition.fat}g`, color: 'bg-rose-500' },
    { label: 'Fibre', value: `${food.nutrition.fibre}g`, color: 'bg-indigo-500' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Top Image */}
        <div className="relative h-52 w-full shrink-0">
          <FoodImage
            src={food.image}
            alt={food.name}
            fallbackEmoji={food.fallbackEmoji}
            className="w-full h-full"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-swiggy-charcoal shadow-md transition"
            aria-label="Close Know Your Food modal"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            <DietBadge dietType={food.dietType} />
            <span className="bg-swiggy-charcoal/85 text-white text-xs font-bold px-2.5 py-1 rounded-full">
              ₹{food.price}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-swiggy-orange">
              Know Your Food • {food.category}
            </p>
            <h2 className="text-xl font-extrabold text-swiggy-charcoal mt-1">{food.name}</h2>
            <p className="text-sm text-swiggy-muted">{food.restaurant}</p>
          </div>

          {/* Calories & Macros */}
          <div className="p-4 rounded-2xl bg-swiggy-cream border border-orange-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-swiggy-slate">
                Estimated Nutritional Profile (Illustrative)
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-extrabold text-swiggy-orangeDark">
                <Flame className="w-4 h-4" />
                ~{food.nutrition.calories} kcal
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {macroItems.map((m) => (
                <div key={m.label} className="bg-white rounded-xl p-2.5 text-center border border-orange-100/70">
                  <div className={`w-2 h-2 rounded-full ${m.color} mx-auto mb-1`} />
                  <p className="text-sm font-bold text-swiggy-charcoal">{m.value}</p>
                  <p className="text-[11px] text-swiggy-muted">{m.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <h4 className="text-sm font-bold text-swiggy-charcoal mb-2">Typical Ingredients</h4>
            <div className="flex flex-wrap gap-1.5">
              {food.ingredients.map((ing) => (
                <span
                  key={ing}
                  className="text-xs bg-slate-100 text-swiggy-slate px-2.5 py-1 rounded-full"
                >
                  {ing}
                </span>
              ))}
            </div>
            {food.allergens.length > 0 && (
              <p className="text-xs text-amber-700 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                Contains: {food.allergens.join(', ')}
              </p>
            )}
          </div>

          {/* Practical Student Tip */}
          <div className="p-3.5 rounded-2xl bg-swiggy-greenLight border border-emerald-200 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-swiggy-green shrink-0 mt-0.5" />
            <p className="text-xs text-emerald-950 leading-relaxed">{food.studentTip}</p>
          </div>

          <p className="text-[11px] text-swiggy-muted leading-relaxed">
            Disclaimer: Nutrition values are illustrative estimates for educational awareness, not verified restaurant lab data or medical advice.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-swiggy-border bg-slate-50 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              logMeal(food, 'Know Your Food Log');
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-swiggy-orange text-swiggy-orange font-bold text-sm hover:bg-swiggy-orangeLight transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            Log Meal Now
          </button>
          <button
            type="button"
            onClick={() => {
              addToCart(food);
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-swiggy-orange hover:bg-swiggy-orangeDark text-white font-bold text-sm shadow-sm transition"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart • ₹{food.price}
          </button>
        </div>
      </div>
    </div>
  );
}

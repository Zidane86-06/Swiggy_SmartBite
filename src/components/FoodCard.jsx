import React from 'react';
import { Plus, Minus, Info, Sparkles, Flame } from 'lucide-react';
import FoodImage from './FoodImage';
import { useSmartBite } from '../context/SmartBiteContext';

export function DietBadge({ dietType }) {
  const isVeg = dietType === 'Vegetarian' || dietType === 'Vegan';
  const colorClass = isVeg ? 'border-swiggy-green text-swiggy-green' : 'border-red-600 text-red-600';
  const dotClass = isVeg ? 'bg-swiggy-green' : 'bg-red-600';

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-1.5 py-0.5 rounded border ${colorClass} bg-white/95`}
      title={dietType}
    >
      <span className={`w-2 h-2 rounded-full ${dotClass}`} />
      {dietType === 'Vegan' ? 'Vegan' : isVeg ? 'Veg' : 'Non-Veg'}
    </span>
  );
}

export default function FoodCard({ food, onInspect, showRemainingAfter = false, remainingBudget }) {
  const { cart, addToCart, updateCartQuantity } = useSmartBite();
  const cartItem = cart.find((item) => item.id === food.id);
  const qty = cartItem?.quantity || 0;

  return (
    <div className="group bg-white rounded-2xl border border-swiggy-border shadow-card hover:shadow-cardHover transition-all duration-200 overflow-hidden flex flex-col">
      {/* Image Header */}
      <div className="relative h-44 w-full overflow-hidden bg-swiggy-orangeLight">
        <FoodImage
          src={food.image}
          alt={food.name}
          fallbackEmoji={food.fallbackEmoji}
          className="w-full h-full group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <DietBadge dietType={food.dietType} />
          {food.isLight && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/95 text-swiggy-slate shadow-sm">
              Light Meal
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 bg-swiggy-charcoal/85 text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm">
          ₹{food.price}
        </div>
        <button
          type="button"
          onClick={() => onInspect(food)}
          className="absolute bottom-3 right-3 flex items-center gap-1 bg-white/95 hover:bg-white text-swiggy-charcoal text-xs font-semibold px-2.5 py-1.5 rounded-full shadow-sm transition"
          title="Know Your Food – Illustrative nutrition details"
        >
          <Info className="w-3.5 h-3.5 text-swiggy-orange" />
          Know Your Food
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-base text-swiggy-charcoal leading-snug line-clamp-1">
                {food.name}
              </h3>
              <p className="text-xs text-swiggy-muted mt-0.5">{food.restaurant} • {food.category}</p>
            </div>
          </div>

          {/* Illustrative Nutrition Pills */}
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-swiggy-orangeLight text-swiggy-orangeDark px-2 py-1 rounded-lg">
              <Flame className="w-3.5 h-3.5" />
              ~{food.nutrition.calories} kcal
            </span>
            <span className="text-xs font-medium bg-slate-100 text-swiggy-slate px-2 py-1 rounded-lg">
              P: {food.nutrition.protein}g
            </span>
            <span className="text-xs font-medium bg-slate-100 text-swiggy-slate px-2 py-1 rounded-lg">
              C: {food.nutrition.carbs}g
            </span>
            <span className="text-xs font-medium bg-slate-100 text-swiggy-slate px-2 py-1 rounded-lg">
              F: {food.nutrition.fat}g
            </span>
          </div>

          {/* Why Recommended */}
          {food.explanation && (
            <div className="mt-3 p-2.5 rounded-xl bg-swiggy-cream border border-orange-100 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-swiggy-orange shrink-0 mt-0.5" />
              <p className="text-xs text-swiggy-slate leading-relaxed">
                {food.explanation}
              </p>
            </div>
          )}

          {showRemainingAfter && typeof remainingBudget === 'number' && (
            <div className="mt-2.5 text-xs font-medium flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-swiggy-muted">Remaining after meal:</span>
              <span
                className={
                  remainingBudget - food.price >= 0
                    ? 'text-swiggy-green font-bold'
                    : 'text-red-500 font-bold'
                }
              >
                {remainingBudget - food.price >= 0
                  ? `₹${remainingBudget - food.price} left`
                  : `₹${Math.abs(remainingBudget - food.price)} over`}
              </span>
            </div>
          )}
        </div>

        {/* Action Row */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="text-[11px] text-swiggy-muted">Illustrative nutrition</span>

          {qty === 0 ? (
            <button
              type="button"
              onClick={() => addToCart(food)}
              className="inline-flex items-center gap-1.5 bg-swiggy-orange hover:bg-swiggy-orangeDark text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              Add to Cart
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-swiggy-orange text-white rounded-xl px-2 py-1 shadow-sm">
              <button
                type="button"
                onClick={() => updateCartQuantity(food.id, -1)}
                className="p-1 hover:bg-white/20 rounded-lg transition"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold min-w-[16px] text-center">{qty}</span>
              <button
                type="button"
                onClick={() => updateCartQuantity(food.id, 1)}
                className="p-1 hover:bg-white/20 rounded-lg transition"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useMemo } from 'react';
import { Wallet, SlidersHorizontal, ArrowDownRight, Sparkles } from 'lucide-react';
import { useSmartBite } from '../context/SmartBiteContext';
import {
  MEAL_CATEGORIES,
  matchesDietPreference,
  hasAllergenConflict,
} from '../engine/recommendationEngine';
import FoodCard from '../components/FoodCard';

const PRICE_FILTERS = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-60', label: 'Under ₹60' },
  { id: '60-100', label: '₹60 – ₹100' },
  { id: '100-150', label: '₹100 – ₹150' },
];

export default function BudgetBiteScreen({ onInspectFood }) {
  const {
    foods,
    profile,
    dailyBudget,
    updateBudget,
    todaySpent,
    remainingBudget,
  } = useSmartBite();

  const [priceFilter, setPriceFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Rank by: 1. Budget compatibility, 2. Nutritional balance, 3. Personal preferences
  const rankedFoods = useMemo(() => {
    const eligible = foods.filter((food) => {
      if (!matchesDietPreference(food, profile?.dietPreference)) return false;
      if (hasAllergenConflict(food, profile?.restrictions)) return false;
      if (categoryFilter !== 'All' && food.category !== categoryFilter) return false;

      if (priceFilter === 'under-60' && food.price >= 60) return false;
      if (priceFilter === '60-100' && (food.price < 60 || food.price > 100)) return false;
      if (priceFilter === '100-150' && (food.price < 100 || food.price > 150)) return false;

      return true;
    });

    return eligible
      .map((food) => {
        const fitsRemaining = food.price <= remainingBudget;
        const nutritionBalanceScore =
          food.nutrition.protein * 1.5 +
          food.nutrition.fibre * 2 -
          Math.max(0, food.nutrition.fat - 18);

        const budgetScore = fitsRemaining ? 100 - food.price * 0.4 : -50 - (food.price - remainingBudget);
        const prefMatchScore =
          profile?.goal === 'High protein'
            ? food.nutrition.protein
            : profile?.goal === 'Budget-friendly meals'
              ? Math.max(0, 100 - food.price)
              : 20;

        const totalRank = budgetScore * 2 + nutritionBalanceScore + prefMatchScore;

        // Find an affordable alternative in the same category if there is a cheaper option
        const cheaperAlt = foods
          .filter(
            (alt) =>
              alt.id !== food.id &&
              alt.category === food.category &&
              alt.price < food.price &&
              matchesDietPreference(alt, profile?.dietPreference) &&
              !hasAllergenConflict(alt, profile?.restrictions)
          )
          .sort((a, b) => a.price - b.price)[0];

        const explanation = fitsRemaining
          ? `Fits your ₹${remainingBudget} remaining budget (leaves ₹${remainingBudget - food.price}) with ${food.nutrition.protein}g protein.`
          : `Exceeds remaining ₹${remainingBudget} budget by ₹${food.price - remainingBudget}. Consider a lighter swap below.`;

        return {
          ...food,
          fitsRemaining,
          totalRank,
          cheaperAlt,
          explanation,
        };
      })
      .sort((a, b) => b.totalRank - a.totalRank);
  }, [foods, profile, categoryFilter, priceFilter, remainingBudget]);

  // Top affordable combo suggestion within remaining budget
  const affordableCombos = useMemo(() => {
    const safe = foods.filter(
      (f) =>
        matchesDietPreference(f, profile?.dietPreference) &&
        !hasAllergenConflict(f, profile?.restrictions) &&
        f.price <= remainingBudget
    );
    return safe
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
  }, [foods, profile, remainingBudget]);

  return (
    <div className="space-y-6">
      {/* Header & Budget Slider Card */}
      <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-swiggy-orange uppercase tracking-wider">
              <Wallet className="w-4 h-4" />
              BudgetBite Smart Planner
            </div>
            <h1 className="text-2xl font-extrabold text-swiggy-charcoal mt-1">
              Eat Well Within Your Daily Budget
            </h1>
            <p className="text-xs text-swiggy-muted mt-0.5">
              Ranked by budget compatibility, nutritional balance, and your {profile?.dietPreference?.toLowerCase()} preference.
            </p>
          </div>

          <div className="bg-swiggy-cream border border-orange-100 rounded-2xl px-4 py-3 text-right shrink-0">
            <p className="text-[11px] font-semibold text-swiggy-muted">Remaining Today</p>
            <p className="text-2xl font-extrabold text-swiggy-orangeDark">
              ₹{remainingBudget}
              <span className="text-xs font-semibold text-swiggy-slate ml-1">
                / ₹{dailyBudget}
              </span>
            </p>
            <p className="text-[11px] text-swiggy-muted">Spent today: ₹{todaySpent}</p>
          </div>
        </div>

        {/* Interactive Budget Slider */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-swiggy-charcoal">
              Adjust Daily Food Budget
            </label>
            <span className="text-sm font-extrabold text-swiggy-orangeDark">
              ₹{dailyBudget} / day
            </span>
          </div>
          <input
            type="range"
            min={50}
            max={300}
            step={10}
            value={dailyBudget}
            onChange={(e) => updateBudget(Number(e.target.value))}
            className="w-full swiggy-slider"
          />
          <div className="flex justify-between text-[11px] text-swiggy-muted mt-1.5">
            <span>₹50</span>
            <span>₹150 (Recommended Student)</span>
            <span>₹300</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-swiggy-slate inline-flex items-center gap-1 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-swiggy-orange" />
              Price:
            </span>
            {PRICE_FILTERS.map((pf) => (
              <button
                key={pf.id}
                type="button"
                onClick={() => setPriceFilter(pf.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  priceFilter === pf.id
                    ? 'bg-swiggy-orange text-white border-swiggy-orange'
                    : 'bg-white text-swiggy-slate border-swiggy-border hover:border-swiggy-orange'
                }`}
              >
                {pf.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {['All', ...MEAL_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  categoryFilter === cat
                    ? 'bg-swiggy-charcoal text-white border-swiggy-charcoal'
                    : 'bg-white text-swiggy-slate border-swiggy-border hover:border-swiggy-charcoal'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Affordable Alternatives Strip */}
      {affordableCombos.length > 0 && (
        <div className="bg-swiggy-greenLight border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-swiggy-green shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-extrabold text-emerald-950">
                Top Pocket-Friendly Picks Under Your ₹{remainingBudget} Remaining Budget
              </p>
              <p className="text-xs text-emerald-900 mt-0.5">
                {affordableCombos.map((c) => `${c.name} (₹${c.price})`).join(' • ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Ranked Meal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {rankedFoods.map((food) => (
          <div key={food.id} className="flex flex-col gap-2">
            <FoodCard
              food={food}
              onInspect={onInspectFood}
              showRemainingAfter
              remainingBudget={remainingBudget}
            />
            {food.cheaperAlt && (
              <div className="px-3.5 py-2 rounded-xl bg-white border border-swiggy-border text-xs flex items-center justify-between">
                <span className="text-swiggy-muted inline-flex items-center gap-1 truncate pr-2">
                  <ArrowDownRight className="w-3.5 h-3.5 text-swiggy-green shrink-0" />
                  Save ₹{food.price - food.cheaperAlt.price}:{' '}
                  <strong className="text-swiggy-charcoal truncate">{food.cheaperAlt.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onInspectFood(food.cheaperAlt)}
                  className="text-swiggy-orange font-bold shrink-0 hover:underline"
                >
                  ₹{food.cheaperAlt.price}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

import React, { useState, useMemo } from 'react';
import { Sparkles, Cpu, Sliders } from 'lucide-react';
import { useSmartBite } from '../context/SmartBiteContext';
import {
  MEAL_CATEGORIES,
  getSmartRecommendations,
  RuleBasedRecommendationProvider,
} from '../engine/recommendationEngine';
import FoodCard from '../components/FoodCard';

const DIET_OPTIONS = ['Vegetarian', 'Non-vegetarian', 'Vegan'];
const GOAL_OPTIONS = [
  'Balanced eating',
  'High protein',
  'Budget-friendly meals',
  'General nutrition awareness',
];

export default function RecommendationsScreen({ onInspectFood }) {
  const {
    foods,
    profile,
    remainingBudget,
    dailyBudget,
    currentMealCategory,
    loggedMeals,
  } = useSmartBite();

  const [mealTime, setMealTime] = useState(currentMealCategory);
  const [dietPreference, setDietPreference] = useState(profile?.dietPreference || 'Vegetarian');
  const [budgetCap, setBudgetCap] = useState(remainingBudget || dailyBudget || 150);
  const [goal, setGoal] = useState(profile?.goal || 'Balanced eating');

  const recentMealIds = useMemo(
    () => loggedMeals.slice(0, 10).map((m) => m.foodId),
    [loggedMeals]
  );

  const recommendations = useMemo(() => {
    return getSmartRecommendations(
      {
        mealCategory: mealTime,
        dietPreference,
        restrictions: profile?.restrictions || [],
        remainingBudget: budgetCap,
        dailyBudget: budgetCap,
        goal,
        activityLevel: profile?.activityLevel || 'Moderately Active',
        recentMealIds,
      },
      foods,
      RuleBasedRecommendationProvider
    );
  }, [foods, mealTime, dietPreference, profile, budgetCap, goal, recentMealIds]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-swiggy-orange uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              AI Smart Recommendations
            </div>
            <h1 className="text-2xl font-extrabold text-swiggy-charcoal mt-1">
              Transparent Meal Recommendation Engine
            </h1>
            <p className="text-xs text-swiggy-muted mt-0.5">
              Considers meal time, food preference, budget, nutritional goal, and your recent meal history.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-semibold text-swiggy-slate self-start">
            <Cpu className="w-4 h-4 text-swiggy-orange" />
            <span>{RuleBasedRecommendationProvider.label}</span>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-swiggy-cream border border-orange-100">
          <div>
            <label className="text-[11px] font-bold text-swiggy-slate uppercase tracking-wide flex items-center gap-1 mb-1.5">
              <Sliders className="w-3 h-3 text-swiggy-orange" />
              Meal Time
            </label>
            <select
              value={mealTime}
              onChange={(e) => setMealTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-swiggy-border bg-white text-xs font-bold text-swiggy-charcoal outline-none focus:border-swiggy-orange"
            >
              {MEAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-swiggy-slate uppercase tracking-wide block mb-1.5">
              Preference
            </label>
            <select
              value={dietPreference}
              onChange={(e) => setDietPreference(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-swiggy-border bg-white text-xs font-bold text-swiggy-charcoal outline-none focus:border-swiggy-orange"
            >
              {DIET_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-swiggy-slate uppercase tracking-wide block mb-1.5">
              Nutritional Goal
            </label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-swiggy-border bg-white text-xs font-bold text-swiggy-charcoal outline-none focus:border-swiggy-orange"
            >
              {GOAL_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] font-bold text-swiggy-slate uppercase tracking-wide">
                Meal Budget
              </label>
              <span className="text-xs font-extrabold text-swiggy-orangeDark">₹{budgetCap}</span>
            </div>
            <input
              type="range"
              min={40}
              max={300}
              step={10}
              value={budgetCap}
              onChange={(e) => setBudgetCap(Number(e.target.value))}
              className="w-full swiggy-slider mt-1"
            />
          </div>
        </div>

        <p className="text-[11px] text-swiggy-muted">
          Architecture note: Recommendations are currently computed locally using deterministic rule-based scoring (`RuleBasedRecommendationProvider`) and do not call an external LLM or live Swiggy API. The provider interface is modular for future ML/LLM integration.
        </p>
      </div>

      {/* Ranked Results with Score Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {recommendations.map((food, idx) => (
          <div key={food.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-extrabold text-swiggy-charcoal">
                #{idx + 1} Match
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-swiggy-orangeLight text-swiggy-orangeDark">
                Score: {food.recommendationScore}/100
              </span>
            </div>
            <FoodCard
              food={food}
              onInspect={onInspectFood}
              showRemainingAfter
              remainingBudget={budgetCap}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

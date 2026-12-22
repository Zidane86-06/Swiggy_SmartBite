import React, { useState, useMemo, useEffect } from 'react';
import { Clock, Wallet, Sparkles, Sun, Sunset, Moon, Coffee, ArrowRight } from 'lucide-react';
import { useSmartBite } from '../context/SmartBiteContext';
import { getSmartRecommendations, MEAL_CATEGORIES } from '../engine/recommendationEngine';
import FoodCard from '../components/FoodCard';

const TIME_SLOTS = [
  { hour: 8, label: '8:30 AM', meal: 'Breakfast', icon: Coffee },
  { hour: 13, label: '1:15 PM', meal: 'Lunch', icon: Sun },
  { hour: 17, label: '5:15 PM', meal: 'Snacks', icon: Sunset },
  { hour: 20, label: '8:30 PM', meal: 'Dinner', icon: Moon },
];

export default function DashboardScreen({ onInspectFood, onNavigate }) {
  const {
    foods,
    profile,
    dailyBudget,
    remainingBudget,
    todaySpent,
    todayNutrition,
    loggedMeals,
    simulatedHour,
    setSimulatedHour,
    currentMealCategory,
    currentGreeting,
  } = useSmartBite();

  const [selectedCategory, setSelectedCategory] = useState(currentMealCategory);

  useEffect(() => {
    setSelectedCategory(currentMealCategory);
  }, [currentMealCategory]);

  const recentMealIds = useMemo(
    () => loggedMeals.slice(0, 12).map((m) => m.foodId),
    [loggedMeals]
  );

  const recommendedFoods = useMemo(() => {
    return getSmartRecommendations(
      {
        mealCategory: selectedCategory === 'All' ? currentMealCategory : selectedCategory,
        dietPreference: profile?.dietPreference,
        restrictions: profile?.restrictions,
        remainingBudget,
        dailyBudget,
        goal: profile?.goal,
        activityLevel: profile?.activityLevel,
        recentMealIds,
        includeAllCategories: selectedCategory === 'All',
      },
      foods
    );
  }, [
    foods,
    selectedCategory,
    currentMealCategory,
    profile,
    remainingBudget,
    dailyBudget,
    recentMealIds,
  ]);

  const budgetPercent = Math.min(100, Math.round((todaySpent / dailyBudget) * 100));
  const activeTimeSlot = TIME_SLOTS.find((t) => t.hour === simulatedHour) || TIME_SLOTS[0];

  return (
    <div className="space-y-6">
      {/* Hero Greeting + Budget + Time Simulator */}
      <div className="bg-gradient-to-r from-swiggy-orange to-[#FF9B3D] rounded-3xl p-6 text-white shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold mb-3">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {activeTimeSlot.label} • {currentMealCategory} Time
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {currentGreeting}, {profile?.name?.split(' ')[0] || 'Student'}!
            </h1>
            <p className="text-white/90 text-sm mt-1">
              {profile?.college} • {profile?.dietPreference} • Goal: {profile?.goal}
            </p>
          </div>

          {/* Budget Remaining Card */}
          <div className="bg-white text-swiggy-charcoal rounded-2xl p-4 min-w-[260px] shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-swiggy-muted flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-swiggy-orange" />
                Daily Budget Remaining
              </span>
              <span className="text-xs font-semibold text-swiggy-slate">
                ₹{todaySpent} / ₹{dailyBudget} spent
              </span>
            </div>
            <div className="flex items-baseline justify-between mt-1.5">
              <span className="text-2xl font-extrabold text-swiggy-charcoal">
                ₹{remainingBudget}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('budget')}
                className="text-xs font-bold text-swiggy-orange hover:underline inline-flex items-center gap-0.5"
              >
                BudgetBite <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="w-full h-2 bg-orange-100 rounded-full overflow-hidden mt-2.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  budgetPercent > 90 ? 'bg-red-500' : 'bg-swiggy-orange'
                }`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Interactive Demo Time-of-Day Switcher */}
        <div className="mt-5 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white/90">
            Simulate Campus Time (Demo Journey):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TIME_SLOTS.map((slot) => {
              const Icon = slot.icon;
              const active = simulatedHour === slot.hour;
              return (
                <button
                  key={slot.hour}
                  type="button"
                  onClick={() => setSimulatedHour(slot.hour)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                    active
                      ? 'bg-white text-swiggy-orangeDark shadow-sm'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {slot.label} ({slot.meal})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Today's Quick Snapshot + Category Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['All', ...MEAL_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition ${
                  active
                    ? 'bg-swiggy-charcoal text-white border-swiggy-charcoal shadow-sm'
                    : 'bg-white text-swiggy-slate border-swiggy-border hover:border-swiggy-orange'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('nutrition')}
          className="inline-flex items-center gap-2 bg-white border border-swiggy-border px-3.5 py-2 rounded-full text-xs font-semibold text-swiggy-charcoal hover:border-swiggy-orange transition self-start sm:self-auto"
        >
          <span>Today: ~{todayNutrition.calories} kcal • {todayNutrition.protein}g protein</span>
          <span className="text-swiggy-orange font-bold">Insights →</span>
        </button>
      </div>

      {/* Recommended for You Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-swiggy-orange" />
              <h2 className="text-xl font-extrabold text-swiggy-charcoal">
                Recommended for You
              </h2>
            </div>
            <p className="text-xs text-swiggy-muted mt-0.5">
              Curated for {selectedCategory === 'All' ? 'all meal times' : selectedCategory.toLowerCase()} based on your {profile?.dietPreference?.toLowerCase()} preference, ₹{remainingBudget} remaining budget, and {profile?.goal?.toLowerCase()} goal.
            </p>
          </div>
          <span className="text-[11px] font-medium text-swiggy-muted bg-slate-100 px-2.5 py-1 rounded-full self-start">
            Illustrative nutrition estimates
          </span>
        </div>

        {recommendedFoods.length === 0 ? (
          <div className="bg-white rounded-2xl border border-swiggy-border p-8 text-center">
            <p className="font-bold text-swiggy-charcoal">No matching dishes found</p>
            <p className="text-xs text-swiggy-muted mt-1">
              Try switching to &ldquo;All&rdquo; categories or adjusting your dietary restrictions in your profile.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {recommendedFoods.map((food) => (
              <FoodCard
                key={food.id}
                food={food}
                onInspect={onInspectFood}
                showRemainingAfter
                remainingBudget={remainingBudget}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

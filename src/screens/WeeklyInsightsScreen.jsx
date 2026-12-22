import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { CalendarDays, Flame, Wallet, UtensilsCrossed, Lightbulb, Award } from 'lucide-react';
import { useSmartBite } from '../context/SmartBiteContext';

const MACRO_COLORS = ['#10B981', '#F59E0B', '#F43F5E'];

export default function WeeklyInsightsScreen() {
  const { loggedMeals, dailyBudget } = useSmartBite();

  const insights = useMemo(() => {
    const last7Dates = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Dates.push(d.toISOString().split('T')[0]);
    }

    const weekLogs = loggedMeals.filter((m) => last7Dates.includes(m.date));
    const totalMeals = weekLogs.length;
    const totalCalories = weekLogs.reduce((s, m) => s + (m.nutrition?.calories || 0), 0);
    const totalSpent = weekLogs.reduce((s, m) => s + (m.price || 0), 0);
    const weeklyBudget = dailyBudget * 7;

    const activeDaysCount = new Set(weekLogs.map((m) => m.date)).size || 1;
    const avgDailyCalories = Math.round(totalCalories / activeDaysCount);

    // Macro distribution
    const totals = weekLogs.reduce(
      (acc, m) => ({
        protein: acc.protein + (m.nutrition?.protein || 0),
        carbs: acc.carbs + (m.nutrition?.carbs || 0),
        fat: acc.fat + (m.nutrition?.fat || 0),
      }),
      { protein: 0, carbs: 0, fat: 0 }
    );

    const macroPie = [
      { name: 'Protein (g)', value: totals.protein },
      { name: 'Carbs (g)', value: totals.carbs },
      { name: 'Fats (g)', value: totals.fat },
    ];

    // Most frequently selected meals
    const freqMap = {};
    weekLogs.forEach((m) => {
      if (!freqMap[m.foodId]) {
        freqMap[m.foodId] = { name: m.name, restaurant: m.restaurant, count: 0, price: m.price };
      }
      freqMap[m.foodId].count += 1;
    });
    const topMeals = Object.values(freqMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);

    // Missed meal patterns (check Breakfast, Lunch, Dinner across past 6 completed days + today if logged)
    const past6Dates = last7Dates.slice(0, 6);
    let missedBreakfast = 0;
    let missedLunch = 0;
    let missedDinner = 0;

    past6Dates.forEach((dateKey) => {
      const dayMeals = weekLogs.filter((m) => m.date === dateKey);
      if (!dayMeals.some((m) => m.category === 'Breakfast')) missedBreakfast += 1;
      if (!dayMeals.some((m) => m.category === 'Lunch')) missedLunch += 1;
      if (!dayMeals.some((m) => m.category === 'Dinner')) missedDinner += 1;
    });

    // Practical suggestions
    const suggestions = [];
    if (missedBreakfast >= 2) {
      suggestions.push(
        `You skipped breakfast on ${missedBreakfast} of the last 6 days. Quick ₹40–₹50 options like Kanda Poha or Steamed Idli can help keep morning energy steady.`
      );
    }
    if (totalSpent <= weeklyBudget) {
      suggestions.push(
        `Great budget discipline! You used ${Math.round((totalSpent / weeklyBudget) * 100)}% (₹${totalSpent} of ₹${weeklyBudget}) of your weekly food budget.`
      );
    } else {
      suggestions.push(
        `You exceeded your ₹${weeklyBudget} weekly budget by ₹${totalSpent - weeklyBudget}. Try swapping 2 dinners with ₹65 Moong Dal Khichdi or ₹65 Dal Tadka.`
      );
    }
    if (totals.protein / activeDaysCount < 45) {
      suggestions.push(
        'Your average daily protein is under 45g. Adding Moong Sprouts Chaat (14g) or Paneer Bhurji (24g) can boost protein affordably.'
      );
    } else {
      suggestions.push(
        'Your logged meals show a steady protein intake across the week—keep rotating between dal, sprouts, and paneer/egg options for variety.'
      );
    }

    return {
      totalMeals,
      avgDailyCalories,
      totalSpent,
      weeklyBudget,
      budgetPct: Math.min(100, Math.round((totalSpent / weeklyBudget) * 100)),
      macroPie,
      topMeals,
      missedBreakfast,
      missedLunch,
      missedDinner,
      suggestions,
    };
  }, [loggedMeals, dailyBudget]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-swiggy-charcoal">
          Weekly Food Insights
        </h1>
        <p className="text-xs text-swiggy-muted mt-0.5">
          7-day summary of your logged meals, illustrative nutrition balance, and campus budget utilisation.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-swiggy-border p-5 shadow-card">
          <div className="flex items-center justify-between text-swiggy-muted text-xs font-semibold">
            <span>Meals Logged (7d)</span>
            <UtensilsCrossed className="w-4 h-4 text-swiggy-orange" />
          </div>
          <p className="text-2xl font-extrabold text-swiggy-charcoal mt-2">
            {insights.totalMeals}
          </p>
          <p className="text-[11px] text-swiggy-muted mt-1">Across Breakfast, Lunch, Snacks & Dinner</p>
        </div>

        <div className="bg-white rounded-2xl border border-swiggy-border p-5 shadow-card">
          <div className="flex items-center justify-between text-swiggy-muted text-xs font-semibold">
            <span>Avg Daily Calories</span>
            <Flame className="w-4 h-4 text-swiggy-orange" />
          </div>
          <p className="text-2xl font-extrabold text-swiggy-charcoal mt-2">
            ~{insights.avgDailyCalories} <span className="text-sm font-semibold text-swiggy-muted">kcal</span>
          </p>
          <p className="text-[11px] text-swiggy-muted mt-1">Illustrative daily estimate</p>
        </div>

        <div className="bg-white rounded-2xl border border-swiggy-border p-5 shadow-card">
          <div className="flex items-center justify-between text-swiggy-muted text-xs font-semibold">
            <span>Budget Utilisation</span>
            <Wallet className="w-4 h-4 text-swiggy-green" />
          </div>
          <p className="text-2xl font-extrabold text-swiggy-charcoal mt-2">
            ₹{insights.totalSpent}{' '}
            <span className="text-xs font-semibold text-swiggy-muted">/ ₹{insights.weeklyBudget}</span>
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-swiggy-green rounded-full"
              style={{ width: `${insights.budgetPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-swiggy-border p-5 shadow-card">
          <div className="flex items-center justify-between text-swiggy-muted text-xs font-semibold">
            <span>Missed Meal Pattern</span>
            <CalendarDays className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold text-swiggy-charcoal mt-2">
            {insights.missedBreakfast} <span className="text-sm font-semibold text-swiggy-muted">Breakfasts</span>
          </p>
          <p className="text-[11px] text-swiggy-muted mt-1">
            Lunch missed: {insights.missedLunch} • Dinner missed: {insights.missedDinner}
          </p>
        </div>
      </div>

      {/* Charts & Top Meals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Nutrient Distribution */}
        <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 flex flex-col">
          <h2 className="font-extrabold text-base text-swiggy-charcoal">
            Weekly Nutrient Distribution (grams)
          </h2>
          <p className="text-xs text-swiggy-muted mb-2">
            Total Protein, Carbohydrates, and Fats from logged meals.
          </p>
          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={insights.macroPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {insights.macroPie.map((entry, index) => (
                    <Cell key={entry.name} fill={MACRO_COLORS[index % MACRO_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Frequently Selected Meals */}
        <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 space-y-4">
          <h2 className="font-extrabold text-base text-swiggy-charcoal flex items-center gap-2">
            <Award className="w-5 h-5 text-swiggy-orange" />
            Most Frequently Selected Meals
          </h2>
          <div className="space-y-3">
            {insights.topMeals.map((meal, idx) => (
              <div
                key={meal.name}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-swiggy-cream border border-orange-100"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-swiggy-orange text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-swiggy-charcoal truncate">{meal.name}</p>
                    <p className="text-xs text-swiggy-muted truncate">{meal.restaurant} • ₹{meal.price}</p>
                  </div>
                </div>
                <span className="text-xs font-bold bg-white px-2.5 py-1 rounded-full border border-orange-200 text-swiggy-orangeDark shrink-0">
                  {meal.count}x logged
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Practical Suggestions */}
      <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 space-y-3">
        <h2 className="font-extrabold text-base text-swiggy-charcoal flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-swiggy-orange" />
          Practical Suggestions Based on Your Week
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {insights.suggestions.map((tip, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-swiggy-slate leading-relaxed"
            >
              {tip}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

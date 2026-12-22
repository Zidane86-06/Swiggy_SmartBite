import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Flame, PlusCircle, Search, Info, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useSmartBite } from '../context/SmartBiteContext';
import { getIllustrativeTargets, matchesDietPreference } from '../engine/recommendationEngine';

export default function NutritionScreen({ onInspectFood }) {
  const { foods, profile, todayNutrition, todayLogs, loggedMeals, logMeal } = useSmartBite();
  const [searchTerm, setSearchTerm] = useState('');
  const [showLogModal, setShowLogModal] = useState(false);

  const targets = useMemo(() => getIllustrativeTargets(profile), [profile]);

  const macroProgress = [
    {
      label: 'Calories',
      value: todayNutrition.calories,
      target: targets.calories,
      unit: 'kcal',
      color: 'bg-swiggy-orange',
    },
    {
      label: 'Protein',
      value: todayNutrition.protein,
      target: targets.protein,
      unit: 'g',
      color: 'bg-emerald-500',
    },
    {
      label: 'Carbohydrates',
      value: todayNutrition.carbs,
      target: targets.carbs,
      unit: 'g',
      color: 'bg-amber-500',
    },
    {
      label: 'Fats',
      value: todayNutrition.fat,
      target: targets.fat,
      unit: 'g',
      color: 'bg-rose-500',
    },
    {
      label: 'Fibre',
      value: todayNutrition.fibre,
      target: targets.fibre,
      unit: 'g',
      color: 'bg-indigo-500',
    },
  ];

  // Build last 7 days eating pattern data
  const weeklyChartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().split('T')[0];
      const dayLabel = i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' });
      const dayMeals = loggedMeals.filter((m) => m.date === dateKey);
      const calories = dayMeals.reduce((sum, m) => sum + (m.nutrition?.calories || 0), 0);
      days.push({ day: dayLabel, calories, meals: dayMeals.length });
    }
    return days;
  }, [loggedMeals]);

  const filteredFoods = useMemo(() => {
    return foods.filter(
      (f) =>
        matchesDietPreference(f, profile?.dietPreference) &&
        (f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          f.category.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [foods, profile, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-swiggy-charcoal">
            Smart Nutrition Insights
          </h1>
          <p className="text-xs text-swiggy-muted mt-0.5">
            Track estimated daily intake, inspect food nutrition, and log meals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowLogModal((v) => !v)}
          className="inline-flex items-center gap-2 bg-swiggy-orange hover:bg-swiggy-orangeDark text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          {showLogModal ? 'Hide Quick Logger' : 'Log a Meal Manually'}
        </button>
      </div>

      {/* Non-medical Disclaimer */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-swiggy-slate shrink-0 mt-0.5" />
        <p className="text-xs text-swiggy-slate leading-relaxed">
          <strong>Illustrative Nutrition Awareness:</strong> All calorie and macro values are illustrative estimates for everyday food awareness. SmartBite Campus does not provide medical diagnoses or treat stress or nutritional deficiencies.
        </p>
      </div>

      {/* Optional Manual Meal Logger */}
      {showLogModal && (
        <div className="bg-white rounded-3xl border border-swiggy-orange/40 shadow-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-swiggy-charcoal">
              Quick Manual Meal Log (Adds to Today)
            </h3>
            <span className="text-xs text-swiggy-muted">Click any dish to log</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
            {foods
              .filter((f) => matchesDietPreference(f, profile?.dietPreference))
              .map((food) => (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => logMeal(food, 'Manual Log')}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-swiggy-border hover:border-swiggy-orange hover:bg-swiggy-cream text-left transition"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-swiggy-charcoal truncate">{food.name}</p>
                    <p className="text-[11px] text-swiggy-muted">
                      {food.category} • ~{food.nutrition.calories} kcal • ₹{food.price}
                    </p>
                  </div>
                  <PlusCircle className="w-4 h-4 text-swiggy-orange shrink-0" />
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Daily Progress Bars + Weekly Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Macro Breakdown */}
        <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-swiggy-charcoal flex items-center gap-2">
              <Flame className="w-5 h-5 text-swiggy-orange" />
              Today&apos;s Estimated Intake
            </h2>
            <span className="text-xs font-semibold text-swiggy-muted">
              {todayLogs.length} meal(s) logged today
            </span>
          </div>

          <div className="space-y-3.5">
            {macroProgress.map((item) => {
              const pct = Math.min(100, Math.round((item.value / item.target) * 100));
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-swiggy-charcoal">{item.label}</span>
                    <span className="text-swiggy-slate">
                      {item.value} / {item.target} {item.unit} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Eating Pattern Chart */}
        <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="font-extrabold text-base text-swiggy-charcoal">
              Weekly Eating Pattern (Estimated kcal)
            </h2>
            <p className="text-xs text-swiggy-muted">
              Last 7 days of logged meals (updates live when you log today&apos;s meals).
            </p>
          </div>
          <div className="flex-1 min-h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#535665' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#7e808c' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e9e9eb',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="calories" name="Est. Calories (kcal)" fill="#FC8019" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Today's Logged Meals */}
      <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6">
        <h2 className="font-extrabold text-base text-swiggy-charcoal mb-3">
          Today&apos;s Logged Meals
        </h2>
        {todayLogs.length === 0 ? (
          <p className="text-xs text-swiggy-muted py-4">
            No meals logged yet today. Add a dish to your cart from the Dashboard or click &ldquo;Log a Meal Manually&rdquo; above!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {todayLogs.map((log) => (
              <div
                key={log.logId}
                className="flex items-center justify-between p-3 rounded-2xl bg-swiggy-cream border border-orange-100"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-swiggy-green shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-swiggy-charcoal truncate">{log.name}</p>
                    <p className="text-xs text-swiggy-muted">
                      {log.timeLabel} • {log.source} • ₹{log.price}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-swiggy-orangeDark shrink-0 ml-2">
                  ~{log.nutrition.calories} kcal
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Know Your Food Explorer */}
      <div className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-base text-swiggy-charcoal flex items-center gap-2">
              <Info className="w-5 h-5 text-swiggy-orange" />
              Know Your Food
            </h2>
            <p className="text-xs text-swiggy-muted">
              Click any dish to inspect its illustrative calories, protein, carbs, fats, fibre, and ingredients.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-swiggy-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search idli, paneer, sprouts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-swiggy-border text-xs focus:border-swiggy-orange outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredFoods.map((food) => (
            <button
              key={food.id}
              type="button"
              onClick={() => onInspectFood(food)}
              className="flex items-center justify-between p-3.5 rounded-2xl border border-swiggy-border hover:border-swiggy-orange hover:bg-swiggy-cream text-left transition group"
            >
              <div className="min-w-0 pr-2">
                <p className="text-sm font-bold text-swiggy-charcoal group-hover:text-swiggy-orangeDark truncate">
                  {food.name}
                </p>
                <p className="text-xs text-swiggy-muted mt-0.5">
                  ~{food.nutrition.calories} kcal • {food.nutrition.protein}g protein • ₹{food.price}
                </p>
              </div>
              <span className="text-xs font-bold text-swiggy-orange shrink-0">Inspect →</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

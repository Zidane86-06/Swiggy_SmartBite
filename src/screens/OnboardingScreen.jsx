import React, { useState } from 'react';
import { Sparkles, User, GraduationCap, Wallet, Utensils, ShieldAlert, Target, Activity, ArrowRight } from 'lucide-react';
import { useSmartBite, DEMO_PROFILE } from '../context/SmartBiteContext';

const DIET_OPTIONS = ['Vegetarian', 'Non-vegetarian', 'Vegan'];
const RESTRICTION_OPTIONS = ['None', 'Dairy-free', 'Nut-free', 'Gluten-free', 'Egg-free'];
const GOAL_OPTIONS = [
  'Balanced eating',
  'High protein',
  'Budget-friendly meals',
  'General nutrition awareness',
];
const ACTIVITY_OPTIONS = [
  'Sedentary',
  'Lightly Active',
  'Moderately Active',
  'Very Active',
];

export default function OnboardingScreen({ onComplete }) {
  const { profile, setProfile, loadDemoScenario } = useSmartBite();

  const [form, setForm] = useState(
    profile || {
      name: '',
      college: '',
      dailyBudget: 150,
      dietPreference: 'Vegetarian',
      restrictions: ['None'],
      goal: 'Balanced eating',
      activityLevel: 'Moderately Active',
    }
  );
  const [error, setError] = useState('');

  const toggleRestriction = (item) => {
    setForm((prev) => {
      if (item === 'None') {
        return { ...prev, restrictions: ['None'] };
      }
      const withoutNone = prev.restrictions.filter((r) => r !== 'None');
      const exists = withoutNone.includes(item);
      const next = exists
        ? withoutNone.filter((r) => r !== item)
        : [...withoutNone, item];
      return { ...prev, restrictions: next.length === 0 ? ['None'] : next };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.college.trim()) {
      setError('Please enter your name and college name to continue.');
      return;
    }
    setError('');
    setProfile({
      ...form,
      name: form.name.trim(),
      college: form.college.trim(),
    });
    onComplete();
  };

  const handleQuickDemo = () => {
    loadDemoScenario();
    onComplete();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-swiggy-cream via-white to-orange-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white border border-orange-200 px-3.5 py-1.5 rounded-full shadow-sm mb-4">
            <span className="w-2.5 h-2.5 rounded-full bg-swiggy-orange animate-pulse" />
            <span className="text-xs font-bold text-swiggy-orangeDark tracking-wide uppercase">
              Conceptual Companion for Swiggy Food
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-swiggy-charcoal tracking-tight">
            SmartBite <span className="text-swiggy-orange">Campus</span>
          </h1>
          <p className="text-sm sm:text-base font-medium text-swiggy-slate mt-1.5">
            Eat Smart. Spend Smart. Live Better.
          </p>

          <button
            type="button"
            onClick={handleQuickDemo}
            className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-swiggy-orangeDark bg-swiggy-orangeLight hover:bg-orange-200/70 px-4 py-2 rounded-full transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Load 8:30 AM Student Demo (₹150 Budget • Veg • Balanced)
          </button>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-swiggy-border shadow-card p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-extrabold text-swiggy-charcoal">
              Create Your Student Food Profile
            </h2>
            <p className="text-xs text-swiggy-muted mt-1">
              Saved locally in your browser so your dashboard, budget, and recommendations stay personalized.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-600">
              {error}
            </div>
          )}

          {/* Name & College */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-swiggy-charcoal mb-2">
                <User className="w-3.5 h-3.5 text-swiggy-orange" />
                Student Name
              </label>
              <input
                type="text"
                placeholder="e.g., Aarav Sharma"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-swiggy-border focus:border-swiggy-orange focus:ring-2 focus:ring-swiggy-orange/20 outline-none text-sm transition"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-swiggy-charcoal mb-2">
                <GraduationCap className="w-3.5 h-3.5 text-swiggy-orange" />
                College Name
              </label>
              <input
                type="text"
                placeholder="e.g., NIT Trichy"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-swiggy-border focus:border-swiggy-orange focus:ring-2 focus:ring-swiggy-orange/20 outline-none text-sm transition"
              />
            </div>
          </div>

          {/* Daily Budget Slider */}
          <div className="p-4 rounded-2xl bg-swiggy-cream border border-orange-100">
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-swiggy-charcoal">
                <Wallet className="w-4 h-4 text-swiggy-orange" />
                Daily Food Budget
              </label>
              <span className="text-lg font-extrabold text-swiggy-orangeDark">
                ₹{form.dailyBudget} / day
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={300}
              step={10}
              value={form.dailyBudget}
              onChange={(e) => setForm({ ...form, dailyBudget: Number(e.target.value) })}
              className="w-full swiggy-slider"
            />
            <div className="flex justify-between text-[11px] text-swiggy-muted mt-1.5 font-medium">
              <span>₹50 (Tight)</span>
              <span>₹150 (Popular Student)</span>
              <span>₹300 (Flexible)</span>
            </div>
          </div>

          {/* Food Preference */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-swiggy-charcoal mb-2.5">
              <Utensils className="w-3.5 h-3.5 text-swiggy-orange" />
              Food Preference
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {DIET_OPTIONS.map((opt) => {
                const active = form.dietPreference === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setForm({ ...form, dietPreference: opt })}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                      active
                        ? 'bg-swiggy-orange text-white border-swiggy-orange shadow-sm'
                        : 'bg-white text-swiggy-slate border-swiggy-border hover:border-swiggy-orange/60'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dietary Restrictions & Allergies */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-swiggy-charcoal mb-2.5">
              <ShieldAlert className="w-3.5 h-3.5 text-swiggy-orange" />
              Dietary Restrictions & Allergies
            </label>
            <div className="flex flex-wrap gap-2">
              {RESTRICTION_OPTIONS.map((item) => {
                const active = form.restrictions.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleRestriction(item)}
                    className={`py-1.5 px-3.5 rounded-full text-xs font-semibold border transition ${
                      active
                        ? 'bg-swiggy-charcoal text-white border-swiggy-charcoal'
                        : 'bg-slate-50 text-swiggy-slate border-swiggy-border hover:bg-slate-100'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Food Goal & Activity Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-swiggy-charcoal mb-2">
                <Target className="w-3.5 h-3.5 text-swiggy-orange" />
                Food Goal
              </label>
              <select
                value={form.goal}
                onChange={(e) => setForm({ ...form, goal: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-swiggy-border bg-white text-sm font-medium text-swiggy-charcoal focus:border-swiggy-orange outline-none"
              >
                {GOAL_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-swiggy-charcoal mb-2">
                <Activity className="w-3.5 h-3.5 text-swiggy-orange" />
                Typical Activity Level
              </label>
              <select
                value={form.activityLevel}
                onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-swiggy-border bg-white text-sm font-medium text-swiggy-charcoal focus:border-swiggy-orange outline-none"
              >
                {ACTIVITY_OPTIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-swiggy-orange hover:bg-swiggy-orangeDark text-white font-extrabold text-sm sm:text-base shadow-md hover:shadow-lg transition active:scale-[0.99]"
          >
            Create My SmartBite Profile
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import {
  Home,
  PieChart,
  Wallet,
  Sparkles,
  CalendarDays,
  ShoppingBag,
  UserCog,
  RotateCcw,
} from 'lucide-react';
import { SmartBiteProvider, useSmartBite } from './context/SmartBiteContext';
import OnboardingScreen from './screens/OnboardingScreen';
import DashboardScreen from './screens/DashboardScreen';
import NutritionScreen from './screens/NutritionScreen';
import BudgetBiteScreen from './screens/BudgetBiteScreen';
import RecommendationsScreen from './screens/RecommendationsScreen';
import WeeklyInsightsScreen from './screens/WeeklyInsightsScreen';
import KnowYourFoodModal from './components/KnowYourFoodModal';
import CartDrawer from './components/CartDrawer';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'nutrition', label: 'Nutrition', icon: PieChart },
  { id: 'budget', label: 'BudgetBite', icon: Wallet },
  { id: 'recommendations', label: 'Smart Picks', icon: Sparkles },
  { id: 'weekly', label: 'Weekly', icon: CalendarDays },
];

function SmartBiteShell() {
  const { profile, cart, loadDemoScenario, toast } = useSmartBite();
  const [activeScreen, setActiveScreen] = useState(profile ? 'dashboard' : 'onboarding');
  const [inspectedFood, setInspectedFood] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // If user has no profile yet, show Onboarding
  if (!profile || activeScreen === 'onboarding') {
    return (
      <>
        <OnboardingScreen onComplete={() => setActiveScreen('dashboard')} />
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-swiggy-charcoal text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg">
            {toast.message}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] pb-20 md:pb-8">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-swiggy-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveScreen('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-swiggy-orange text-white font-extrabold flex items-center justify-center shadow-sm text-lg">
              S
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base text-swiggy-charcoal tracking-tight">
                  SmartBite <span className="text-swiggy-orange">Campus</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-swiggy-orangeLight text-swiggy-orangeDark">
                  Swiggy Food Concept
                </span>
              </div>
              <p className="text-[11px] text-swiggy-muted hidden sm:block">
                Eat Smart. Spend Smart. Live Better.
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScreen(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-swiggy-orangeLight text-swiggy-orangeDark'
                      : 'text-swiggy-slate hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                loadDemoScenario();
                setActiveScreen('dashboard');
              }}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-swiggy-border text-xs font-semibold text-swiggy-slate hover:border-swiggy-orange hover:text-swiggy-orangeDark transition"
              title="Reset to 8:30 AM Student Demo"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              8:30 AM Demo
            </button>

            <button
              type="button"
              onClick={() => setActiveScreen('onboarding')}
              className="p-2 rounded-xl border border-swiggy-border text-swiggy-slate hover:border-swiggy-orange hover:text-swiggy-orangeDark transition"
              title="Edit Student Profile"
              aria-label="Edit Student Profile"
            >
              <UserCog className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 bg-swiggy-orange hover:bg-swiggy-orangeDark text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {totalCartItems > 0 && (
                <span className="bg-white text-swiggy-orangeDark text-[11px] font-extrabold px-1.5 py-0.2 rounded-full">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeScreen === 'dashboard' && (
          <DashboardScreen
            onInspectFood={setInspectedFood}
            onNavigate={setActiveScreen}
          />
        )}
        {activeScreen === 'nutrition' && (
          <NutritionScreen onInspectFood={setInspectedFood} />
        )}
        {activeScreen === 'budget' && (
          <BudgetBiteScreen onInspectFood={setInspectedFood} />
        )}
        {activeScreen === 'recommendations' && (
          <RecommendationsScreen onInspectFood={setInspectedFood} />
        )}
        {activeScreen === 'weekly' && <WeeklyInsightsScreen />}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 text-center text-[11px] text-swiggy-muted border-t border-swiggy-border/60">
        SmartBite Campus • Conceptual Student Companion Prototype inspired by Swiggy Food (Not an official Swiggy product; uses local illustrative nutrition & restaurant data).
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-swiggy-border flex items-center justify-around py-2 px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveScreen(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition ${
                active ? 'text-swiggy-orange' : 'text-swiggy-muted'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Drawers */}
      <KnowYourFoodModal
        food={inspectedFood}
        onClose={() => setInspectedFood(null)}
      />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-swiggy-charcoal text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg">
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SmartBiteProvider>
      <SmartBiteShell />
    </SmartBiteProvider>
  );
}

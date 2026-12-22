import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import foodsData from '../data/foods.json';
import { getMealCategoryForHour, getGreetingForHour } from '../engine/recommendationEngine';

const SmartBiteContext = createContext(null);

const STORAGE_KEYS = {
  PROFILE: 'smartbite_profile_v1',
  LOGS: 'smartbite_logs_v1',
  CART: 'smartbite_cart_v1',
  SIM_HOUR: 'smartbite_sim_hour_v1',
};

export const DEMO_PROFILE = {
  name: 'Aarav Sharma',
  college: 'NIT Trichy / Campus Demo',
  dailyBudget: 150,
  dietPreference: 'Vegetarian',
  restrictions: ['None'],
  goal: 'Balanced eating',
  activityLevel: 'Moderately Active',
};

function getDateKey(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

/**
 * Generates realistic past-6-days illustrative meal logs for the Weekly Food Insights
 * screen so charts and patterns are immediately meaningful on first load.
 * Today (daysAgo = 0) starts empty so the user's live actions drive today's totals.
 */
function generateSeedWeeklyLogs() {
  const findFood = (id) => foodsData.find((f) => f.id === id);
  const seedEntries = [
    // 6 days ago
    { daysAgo: 6, foodId: 'idli-sambar', timeLabel: '08:30 AM' },
    { daysAgo: 6, foodId: 'mini-veg-rice-meal', timeLabel: '01:15 PM' },
    { daysAgo: 6, foodId: 'moong-dal-khichdi', timeLabel: '08:45 PM' },
    // 5 days ago (missed breakfast)
    { daysAgo: 5, foodId: 'rajma-chawal-bowl', timeLabel: '01:30 PM' },
    { daysAgo: 5, foodId: 'grilled-paneer-sandwich', timeLabel: '05:15 PM' },
    { daysAgo: 5, foodId: 'chana-masala-roti', timeLabel: '09:00 PM' },
    // 4 days ago
    { daysAgo: 4, foodId: 'kanda-poha', timeLabel: '08:45 AM' },
    { daysAgo: 4, foodId: 'dal-tadka-chapati', timeLabel: '01:10 PM' },
    { daysAgo: 4, foodId: 'roasted-chana-peanut-cup', timeLabel: '05:30 PM' },
    { daysAgo: 4, foodId: 'palak-paneer-roti', timeLabel: '08:30 PM' },
    // 3 days ago
    { daysAgo: 3, foodId: 'idli-sambar', timeLabel: '08:20 AM' },
    { daysAgo: 3, foodId: 'chapati-paneer-bhurji', timeLabel: '01:40 PM' },
    { daysAgo: 3, foodId: 'moong-dal-khichdi', timeLabel: '08:50 PM' },
    // 2 days ago (missed breakfast)
    { daysAgo: 2, foodId: 'mini-veg-rice-meal', timeLabel: '01:20 PM' },
    { daysAgo: 2, foodId: 'veg-grilled-sandwich', timeLabel: '05:00 PM' },
    { daysAgo: 2, foodId: 'paneer-tikka-wrap', timeLabel: '09:10 PM' },
    // Yesterday
    { daysAgo: 1, foodId: 'sprouts-chaat-bowl', timeLabel: '08:40 AM' },
    { daysAgo: 1, foodId: 'rajma-chawal-bowl', timeLabel: '01:15 PM' },
    { daysAgo: 1, foodId: 'chana-masala-roti', timeLabel: '08:30 PM' },
  ];

  return seedEntries
    .map((entry, idx) => {
      const food = findFood(entry.foodId);
      if (!food) return null;
      return {
        logId: `seed-${idx}-${entry.foodId}`,
        foodId: food.id,
        name: food.name,
        restaurant: food.restaurant,
        price: food.price,
        category: food.category,
        nutrition: food.nutrition,
        date: getDateKey(entry.daysAgo),
        timeLabel: entry.timeLabel,
        source: 'History',
      };
    })
    .filter(Boolean);
}

export function SmartBiteProvider({ children }) {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loggedMeals, setLoggedMeals] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
      return saved ? JSON.parse(saved) : generateSeedWeeklyLogs();
    } catch {
      return generateSeedWeeklyLogs();
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Default to 8:30 AM (hour 8) for the realistic student demo scenario
  const [simulatedHour, setSimulatedHour] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SIM_HOUR);
      return saved !== null ? Number(saved) : 8;
    } catch {
      return 8;
    }
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (profile) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } else {
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(loggedMeals));
  }, [loggedMeals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SIM_HOUR, String(simulatedHour));
  }, [simulatedHour]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2800 ? null : prev));
    }, 3000);
  };

  const todayKey = getDateKey(0);

  const todayLogs = useMemo(
    () => loggedMeals.filter((m) => m.date === todayKey),
    [loggedMeals, todayKey]
  );

  const todaySpent = useMemo(
    () => todayLogs.reduce((sum, m) => sum + Number(m.price || 0), 0),
    [todayLogs]
  );

  const dailyBudget = profile?.dailyBudget ?? 150;
  const remainingBudget = Math.max(0, dailyBudget - todaySpent);

  const todayNutrition = useMemo(() => {
    return todayLogs.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.nutrition?.calories || 0),
        protein: acc.protein + (m.nutrition?.protein || 0),
        carbs: acc.carbs + (m.nutrition?.carbs || 0),
        fat: acc.fat + (m.nutrition?.fat || 0),
        fibre: acc.fibre + (m.nutrition?.fibre || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 }
    );
  }, [todayLogs]);

  const currentMealCategory = getMealCategoryForHour(simulatedHour);
  const currentGreeting = getGreetingForHour(simulatedHour);

  const updateBudget = (newBudget) => {
    setProfile((prev) => (prev ? { ...prev, dailyBudget: newBudget } : prev));
  };

  const addToCart = (food) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === food.id);
      if (existing) {
        return prev.map((item) =>
          item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...food, quantity: 1 }];
    });
    showToast(`Added ${food.name} to cart`);
  };

  const updateCartQuantity = (foodId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === foodId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);

  const logMeal = (food, source = 'Manual Log') => {
    const timeMap = {
      8: '08:30 AM',
      13: '01:15 PM',
      17: '05:15 PM',
      20: '08:30 PM',
    };
    const newEntry = {
      logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodId: food.id,
      name: food.name,
      restaurant: food.restaurant,
      price: food.price,
      category: food.category,
      nutrition: food.nutrition,
      date: todayKey,
      timeLabel: timeMap[simulatedHour] || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source,
    };
    setLoggedMeals((prev) => [newEntry, ...prev]);
    showToast(`Logged ${food.name} (${food.nutrition.calories} kcal)`);
  };

  const placeSimulatedOrder = () => {
    if (cart.length === 0) return;
    const newLogs = [];
    const timeMap = {
      8: '08:30 AM',
      13: '01:15 PM',
      17: '05:15 PM',
      20: '08:30 PM',
    };
    cart.forEach((item) => {
      for (let i = 0; i < item.quantity; i += 1) {
        newLogs.push({
          logId: `order-${Date.now()}-${item.id}-${i}`,
          foodId: item.id,
          name: item.name,
          restaurant: item.restaurant,
          price: item.price,
          category: item.category,
          nutrition: item.nutrition,
          date: todayKey,
          timeLabel: timeMap[simulatedHour] || 'Now',
          source: 'Simulated Swiggy Order',
        });
      }
    });
    setLoggedMeals((prev) => [...newLogs, ...prev]);
    setCart([]);
    showToast(`Simulated order placed & ${newLogs.length} meal(s) logged!`);
  };

  const loadDemoScenario = () => {
    setProfile(DEMO_PROFILE);
    setSimulatedHour(8);
    setCart([]);
    setLoggedMeals(generateSeedWeeklyLogs());
    showToast('Loaded 8:30 AM Student Demo (₹150 Budget, Veg, Balanced)');
  };

  const value = {
    foods: foodsData,
    profile,
    setProfile,
    updateBudget,
    loggedMeals,
    todayLogs,
    todaySpent,
    dailyBudget,
    remainingBudget,
    todayNutrition,
    cart,
    addToCart,
    updateCartQuantity,
    clearCart,
    logMeal,
    placeSimulatedOrder,
    simulatedHour,
    setSimulatedHour,
    currentMealCategory,
    currentGreeting,
    loadDemoScenario,
    toast,
  };

  return (
    <SmartBiteContext.Provider value={value}>
      {children}
    </SmartBiteContext.Provider>
  );
}

export function useSmartBite() {
  const ctx = useContext(SmartBiteContext);
  if (!ctx) throw new Error('useSmartBite must be used inside SmartBiteProvider');
  return ctx;
}

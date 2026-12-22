/**
 * SmartBite Campus – Modular Rule-Based Recommendation Engine
 *
 * Designed with a clean provider interface so a future ML model or LLM
 * endpoint can replace or augment `RuleBasedProvider` without changing UI code.
 */

export const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];

/**
 * Maps hour of day (0-23) to the active Indian student meal category.
 */
export function getMealCategoryForHour(hour) {
  if (hour >= 5 && hour < 12) return 'Breakfast';
  if (hour >= 12 && hour < 16) return 'Lunch';
  if (hour >= 16 && hour < 19) return 'Snacks';
  return 'Dinner';
}

export function getGreetingForHour(hour) {
  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 21) return 'Good Evening';
  return 'Good Night';
}

/**
 * Check if a food item matches the student's dietary preference.
 */
export function matchesDietPreference(food, preference) {
  if (!preference || preference === 'Non-vegetarian') return true;
  if (preference === 'Vegetarian') {
    return food.dietType === 'Vegetarian' || food.dietType === 'Vegan';
  }
  if (preference === 'Vegan') {
    return food.dietType === 'Vegan';
  }
  return true;
}

/**
 * Check if a food item violates any declared allergies/restrictions.
 */
export function hasAllergenConflict(food, restrictions = []) {
  if (!restrictions || restrictions.length === 0) return false;
  const normalized = restrictions.map((r) => r.toLowerCase());
  if (normalized.includes('none')) return false;

  const allergenMap = {
    'dairy-free': 'dairy',
    'nut-free': 'nuts',
    'gluten-free': 'gluten',
    'egg-free': 'egg',
  };

  for (const restriction of normalized) {
    const mapped = allergenMap[restriction] || restriction;
    if (food.allergens.some((a) => a.toLowerCase() === mapped)) {
      return true;
    }
  }
  return false;
}

/**
 * Rule-based scoring provider.
 * Future ML/LLM providers can implement the same `recommend(context, foods)` signature.
 */
export const RuleBasedRecommendationProvider = {
  id: 'rule-based-v1',
  label: 'Transparent Rule-Based Engine (v1)',

  recommend(context, foods) {
    const {
      mealCategory,
      dietPreference = 'Vegetarian',
      restrictions = [],
      remainingBudget = 150,
      dailyBudget = 150,
      goal = 'Balanced eating',
      activityLevel = 'Moderately Active',
      recentMealIds = [],
      includeAllCategories = false,
    } = context;

    // 1. Hard filters: diet preference & allergen safety
    const safeFoods = foods.filter(
      (food) =>
        matchesDietPreference(food, dietPreference) &&
        !hasAllergenConflict(food, restrictions)
    );

    // 2. Category filter (unless exploring all)
    const candidates = includeAllCategories
      ? safeFoods
      : safeFoods.filter((f) => f.category === mealCategory);

    // Target per-meal budget heuristic (~35% of daily budget or remaining budget)
    const idealMealBudget = Math.min(remainingBudget, Math.max(45, dailyBudget * 0.45));

    const scored = candidates.map((food) => {
      let score = 50;
      const reasons = [];
      const breakdown = {
        mealTimeFit: 0,
        budgetFit: 0,
        goalFit: 0,
        varietyBonus: 0,
      };

      // Meal time fit
      if (food.category === mealCategory) {
        breakdown.mealTimeFit = 20;
        score += 20;
        reasons.push(`fits your ${mealCategory.toLowerCase()} slot`);
      }

      // Budget compatibility
      if (food.price <= remainingBudget) {
        if (food.price <= idealMealBudget) {
          breakdown.budgetFit = 25;
          score += 25;
          reasons.push(`fits comfortably within your ₹${remainingBudget} remaining budget`);
        } else {
          breakdown.budgetFit = 12;
          score += 12;
          reasons.push(`fits within your ₹${remainingBudget} remaining budget`);
        }
      } else {
        breakdown.budgetFit = -25;
        score -= 25;
        reasons.push(`slightly above your ₹${remainingBudget} remaining budget`);
      }

      // Goal alignment
      if (goal === 'High protein') {
        if (food.nutrition.protein >= 18) {
          breakdown.goalFit = 25;
          score += 25;
          reasons.push(`delivers ${food.nutrition.protein}g protein for your high-protein goal`);
        } else if (food.nutrition.protein >= 12) {
          breakdown.goalFit = 14;
          score += 14;
          reasons.push(`provides ${food.nutrition.protein}g protein`);
        }
      } else if (goal === 'Budget-friendly meals') {
        if (food.price <= 65) {
          breakdown.goalFit = 25;
          score += 25;
          reasons.push(`great value at ₹${food.price}`);
        } else if (food.price <= 90) {
          breakdown.goalFit = 12;
          score += 12;
        }
      } else if (goal === 'Balanced eating') {
        // Don't assume everyone needs a heavy breakfast; reward balanced macros & fibre
        const hasBalancedMacros =
          food.nutrition.protein >= 9 &&
          food.nutrition.fibre >= 4 &&
          food.nutrition.calories <= 550;
        if (hasBalancedMacros) {
          breakdown.goalFit = 20;
          score += 20;
          reasons.push('offers balanced macros and fibre');
        } else {
          breakdown.goalFit = 10;
          score += 10;
        }
        if (mealCategory === 'Breakfast' && food.isLight && activityLevel === 'Sedentary') {
          score += 8;
          reasons.push('keeps breakfast light and easy to digest');
        }
      } else {
        // General nutrition awareness
        if (food.nutrition.fibre >= 5 || food.nutrition.protein >= 12) {
          breakdown.goalFit = 18;
          score += 18;
          reasons.push(`nutrient-dense with ${food.nutrition.protein}g protein & ${food.nutrition.fibre}g fibre`);
        }
      }

      // Variety / previously selected meals check
      const repeatCount = recentMealIds.filter((id) => id === food.id).length;
      if (repeatCount === 0) {
        breakdown.varietyBonus = 8;
        score += 8;
      } else if (repeatCount >= 2) {
        breakdown.varietyBonus = -6;
        score -= 6;
        reasons.push('logged often recently (variety boost lowered slightly)');
      }

      // Build concise human-readable explanation
      const dietLabel = dietPreference.toLowerCase();
      const topReasons = reasons.slice(0, 3).join(', ');
      const explanation = `Recommended because it matches your ${dietLabel} preference, ${topReasons}.`;

      return {
        ...food,
        recommendationScore: Math.max(0, Math.min(100, score)),
        scoreBreakdown: breakdown,
        explanation,
        withinRemainingBudget: food.price <= remainingBudget,
      };
    });

    return scored.sort((a, b) => b.recommendationScore - a.recommendationScore);
  },
};

/**
 * Public entry point used by UI screens.
 * Swap `provider` here to integrate an ML API or LLM reranker later.
 */
export function getSmartRecommendations(
  context,
  foods,
  provider = RuleBasedRecommendationProvider
) {
  return provider.recommend(context, foods);
}

/**
 * Estimate illustrative daily nutrition targets based on goal & activity level.
 * Clearly presented as non-medical illustrative benchmarks.
 */
export function getIllustrativeTargets(profile) {
  const activityCalories = {
    Sedentary: 1850,
    'Lightly Active': 2050,
    'Moderately Active': 2250,
    'Very Active': 2500,
  };

  const baseCal = activityCalories[profile?.activityLevel] || 2100;
  const isHighProtein = profile?.goal === 'High protein';

  return {
    calories: baseCal,
    protein: isHighProtein ? 85 : 65,
    carbs: Math.round((baseCal * 0.52) / 4),
    fat: Math.round((baseCal * 0.25) / 9),
    fibre: 28,
  };
}

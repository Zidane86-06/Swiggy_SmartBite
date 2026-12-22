# SmartBite Campus

**Eat Smart. Spend Smart. Live Better.**

SmartBite Campus is an interactive, mobile-first web application prototype designed for Indian college students to make informed, budget-conscious, and nutrition-aware food choices. It is built as a conceptual companion experience inspired by **Swiggy Food**.

> **Prototype & Data Disclaimer:** SmartBite Campus is an independent conceptual prototype—it is not an officially integrated Swiggy product and does not use Swiggy APIs. All restaurant names, prices, and nutrition values (calories, protein, carbohydrates, fats, fibre) are illustrative estimates for educational and demonstration purposes, and the app does not provide medical diagnoses or treat stress or nutritional deficiencies.

---

## Key Features

### 1. Student Onboarding (`OnboardingScreen`)
- Collects **Student Name**, **College Name**, **Daily Food Budget** (`₹50–₹300` slider), **Food Preference** (`Vegetarian`, `Non-vegetarian`, `Vegan`), **Dietary Restrictions & Allergies** (`None`, `Dairy-free`, `Nut-free`, `Gluten-free`, `Egg-free`), **Food Goal** (`Balanced eating`, `High protein`, `Budget-friendly meals`, `General nutrition awareness`), and **Activity Level**.
- Persists the profile in `localStorage` (`smartbite_profile_v1`) and supports editing anytime via the header profile button.
- Includes a one-click **Load 8:30 AM Student Demo** button (`₹150` daily budget, Vegetarian, Balanced eating).

### 2. Personalized Dashboard (`DashboardScreen`)
- Time-aware greeting and meal category mapping:
  - **Morning (5 AM – 11:59 AM):** Breakfast
  - **Afternoon (12 PM – 3:59 PM):** Lunch
  - **Evening (4 PM – 6:59 PM):** Snacks
  - **Night (7 PM – 4:59 AM):** Dinner
- Interactive **Simulate Campus Time** switcher (`8:30 AM`, `1:15 PM`, `5:15 PM`, `8:30 PM`) to demonstrate the full student day journey.
- Live **Daily Budget Remaining** tracker, meal category tabs, and **Recommended for You** cards featuring realistic Indian campus dishes (idli, dosa, poha, ven pongal, sprouts chaat, rajma chawal, chapati & paneer bhurji, boiled eggs, khichdi, sandwiches, etc.).

### 3. Smart Nutrition Insights (`NutritionScreen`)
- Tracks today's estimated **Calories**, **Protein**, **Carbohydrates**, **Fats**, and **Fibre** with progress bars against illustrative activity- and goal-based targets.
- Interactive 7-day **Weekly Eating Pattern** bar chart (Recharts).
- **Know Your Food** modal & searchable dish explorer to inspect ingredients, allergens, macros, and practical student tips.
- Supports both **Manual Meal Logging** and **Simulated Swiggy Orders** from the cart.

### 4. BudgetBite (`BudgetBiteScreen`)
- Interactive **Daily Food Budget** slider (`₹50–₹300`) synced with the student profile.
- Price filters (`All Prices`, `Under ₹60`, `₹60 – ₹100`, `₹100 – ₹150`) and meal category filters.
- Ranks dishes by **budget compatibility**, **nutritional balance**, and **personal preferences**.
- Displays **remaining daily budget after each meal** and suggests **cheaper category alternatives** (e.g., saving `₹25–₹40` per meal).

### 5. AI Smart Recommendations (`RecommendationsScreen`)
- Interactive playground to tune **Meal Time**, **Preference**, **Nutritional Goal**, and **Meal Budget**.
- Uses a transparent, deterministic **Rule-Based Recommendation Engine** (`RuleBasedRecommendationProvider`) that computes a `0–100` match score and generates a plain-English explanation of why each meal was suggested.
- Clearly notes that recommendations are rule-based locally rather than connected to an external LLM, while keeping the provider interface modular for future ML/LLM integration.

### 6. Weekly Food Insights (`WeeklyInsightsScreen`)
- Summarizes 7-day activity: **Meals Logged**, **Average Daily Calories**, **Budget Utilisation**, and **Missed Meal Patterns** (Breakfast/Lunch/Dinner).
- Displays a **Weekly Nutrient Distribution** donut chart (Recharts), **Most Frequently Selected Meals**, and **Practical Suggestions** derived from logged data.

### 7. Cart & Simulated Order Flow (`CartDrawer`)
- Add/remove dishes, adjust quantities, preview order subtotal and post-order remaining daily budget, and click **Place Simulated Order & Log Meals** to update today's nutrition and budget dashboards immediately.

---

## Tech Stack

- **Frontend:** React 18, Vite 6
- **Styling:** Tailwind CSS 3 (`Plus Jakarta Sans` typography, Swiggy-inspired `#FC8019` orange & white palette)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Persistence:** Browser `localStorage` + local JSON dataset (`src/data/foods.json`)

---

## Project Structure

```text
Swiggy_SmartBite/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── src/
    ├── App.jsx                          # App shell, desktop/mobile navigation, toast & modals
    ├── index.css                        # Tailwind entry & custom slider/scrollbar styles
    ├── main.jsx                         # React root mount
    ├── components/
    │   ├── CartDrawer.jsx               # Slide-over cart & simulated order checkout
    │   ├── FoodCard.jsx                 # Reusable dish card with macros, reason & cart controls
    │   ├── FoodImage.jsx                # Image component with offline emoji/gradient fallback
    │   └── KnowYourFoodModal.jsx        # Detailed illustrative nutrition & ingredients modal
    ├── context/
    │   └── SmartBiteContext.jsx         # Global state, demo preset & localStorage persistence
    ├── data/
    │   └── foods.json                   # 22 Indian student dishes with illustrative nutrition data
    ├── engine/
    │   └── recommendationEngine.js      # Modular rule-based scoring & target estimation
    └── screens/
        ├── BudgetBiteScreen.jsx         # Screen 4: Budget planner & affordable alternatives
        ├── DashboardScreen.jsx          # Screen 2: Personalized home & time simulator
        ├── NutritionScreen.jsx          # Screen 3: Macro progress, chart & Know Your Food
        ├── OnboardingScreen.jsx         # Screen 1: Student profile setup
        ├── RecommendationsScreen.jsx    # Screen 5: Transparent rule-based recommender
        └── WeeklyInsightsScreen.jsx     # Screen 6: 7-day eating & budget report
```

---

## Recommendation Engine Architecture

`src/engine/recommendationEngine.js` exposes `getSmartRecommendations(context, foods, provider)` defaulting to `RuleBasedRecommendationProvider`. To integrate an ML model or LLM reranker later:
1. Implement a provider object with `recommend(context, foods)` returning scored items (`recommendationScore`, `explanation`, `withinRemainingBudget`).
2. Pass the new provider into `getSmartRecommendations(...)` without modifying any screen components.

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Install & Run Locally
```powershell
npm install
npm run dev
```
Open the local URL shown in the terminal (typically `http://localhost:5173`).

### Production Build
```powershell
npm run build
```

---

## Demo Walkthrough (8:30 AM Student Scenario)

1. On the onboarding screen, click **Load 8:30 AM Student Demo** (sets **Aarav Sharma**, `₹150` daily budget, **Vegetarian**, **Balanced eating**, `8:30 AM` Breakfast).
2. On the **Dashboard**, inspect a breakfast option such as **Steamed Idli & Sambar (`₹45`)** or **Moong Sprouts & Veggie Chaat (`₹50`)** using **Know Your Food**, then click **Add to Cart**.
3. Open the **Cart** and click **Place Simulated Order & Log Meals**—your remaining daily budget and nutrition intake update immediately.
4. Click **1:15 PM (Lunch)** in the **Simulate Campus Time** bar to switch to Lunch recommendations within your remaining budget, then explore **Nutrition**, **BudgetBite**, **Smart Picks**, and **Weekly** insights.

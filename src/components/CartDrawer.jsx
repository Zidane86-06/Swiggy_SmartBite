import React from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, Sparkles, CheckCircle2 } from 'lucide-react';
import { useSmartBite } from '../context/SmartBiteContext';
import FoodImage from './FoodImage';

export default function CartDrawer({ isOpen, onClose }) {
  const {
    cart,
    updateCartQuantity,
    clearCart,
    placeSimulatedOrder,
    remainingBudget,
  } = useSmartBite();

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCalories = cart.reduce(
    (sum, item) => sum + (item.nutrition?.calories || 0) * item.quantity,
    0
  );
  const totalProtein = cart.reduce(
    (sum, item) => sum + (item.nutrition?.protein || 0) * item.quantity,
    0
  );
  const budgetAfterOrder = remainingBudget - subtotal;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-swiggy-border flex items-center justify-between bg-swiggy-cream">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-swiggy-orange text-white flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-swiggy-charcoal">Your SmartBite Cart</h2>
              <p className="text-xs text-swiggy-muted">Simulated Swiggy Food Order</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white text-swiggy-slate transition"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-swiggy-orangeLight flex items-center justify-center text-3xl mb-3">
                🍽️
              </div>
              <h3 className="font-bold text-swiggy-charcoal">Your cart is empty</h3>
              <p className="text-xs text-swiggy-muted mt-1 max-w-xs">
                Add meals from the Dashboard, BudgetBite, or Smart Recommendations to simulate an order and log your nutrition.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-2xl border border-swiggy-border bg-white"
              >
                <FoodImage
                  src={item.image}
                  alt={item.name}
                  fallbackEmoji={item.fallbackEmoji}
                  className="w-16 h-16 rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-swiggy-charcoal truncate">{item.name}</h4>
                  <p className="text-xs text-swiggy-muted truncate">{item.restaurant}</p>
                  <p className="text-xs font-bold text-swiggy-orangeDark mt-1">
                    ₹{item.price * item.quantity} • ~{item.nutrition.calories * item.quantity} kcal
                  </p>
                </div>
                <div className="flex items-center gap-1.5 bg-swiggy-orangeLight rounded-xl px-2 py-1">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, -1)}
                    className="p-1 text-swiggy-orangeDark hover:bg-white rounded-lg transition"
                    aria-label="Decrease"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold text-swiggy-charcoal min-w-[16px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, 1)}
                    className="p-1 text-swiggy-orangeDark hover:bg-white rounded-lg transition"
                    aria-label="Increase"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-swiggy-border bg-slate-50 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-swiggy-slate">
                <span>Order Total</span>
                <span className="font-bold text-swiggy-charcoal">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-swiggy-slate">
                <span>Estimated Nutrition</span>
                <span className="font-semibold">~{totalCalories} kcal • {totalProtein}g protein</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                <span className="text-xs text-swiggy-muted">Daily Budget After Order</span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    budgetAfterOrder >= 0
                      ? 'bg-swiggy-greenLight text-swiggy-green'
                      : 'bg-red-100 text-red-600'
                  }`}
                >
                  {budgetAfterOrder >= 0
                    ? `₹${budgetAfterOrder} remaining`
                    : `₹${Math.abs(budgetAfterOrder)} over daily budget`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCart}
                className="p-3 rounded-xl border border-swiggy-border bg-white text-swiggy-muted hover:text-red-500 transition"
                title="Clear cart"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  placeSimulatedOrder();
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-swiggy-orange hover:bg-swiggy-orangeDark text-white font-bold text-sm shadow-md transition active:scale-[0.99]"
              >
                <CheckCircle2 className="w-4 h-4" />
                Place Simulated Order & Log Meals
              </button>
            </div>
            <p className="text-[11px] text-center text-swiggy-muted flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-swiggy-orange" />
              Demo action: logs meals to your Nutrition & Budget dashboard
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

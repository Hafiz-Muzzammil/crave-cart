// Shared shop constants — used by both frontend and backend.

export const DELIVERY_FEE = 2.99;
export const FREE_DELIVERY_THRESHOLD = 35;
export const TAX_RATE = 0.08;

export const ORDER_FLOW = [
  "placed",
  "preparing",
  "out_for_delivery",
  "delivered",
] as const;

export type FlowStatus = (typeof ORDER_FLOW)[number];

export const STATUS_META: Record<
  string,
  { label: string; icon: string; color: string; description: string }
> = {
  placed: {
    label: "Order Placed",
    icon: "📝",
    color: "#f59e0b",
    description: "We've received your order and sent it to the kitchen.",
  },
  preparing: {
    label: "Preparing Food",
    icon: "👨‍🍳",
    color: "#fb923c",
    description: "Our chefs are cooking your meal fresh right now.",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    icon: "🚴",
    color: "#38bdf8",
    description: "Your rider is on the way with your order.",
  },
  delivered: {
    label: "Delivered",
    icon: "✅",
    color: "#4ade80",
    description: "Enjoy your meal! Don't forget to rate your food.",
  },
  cancelled: {
    label: "Cancelled",
    icon: "❌",
    color: "#f87171",
    description: "This order was cancelled.",
  },
};

export const PAYMENT_METHODS = [
  { id: "card", label: "Credit / Debit Card", icon: "💳" },
  { id: "upi", label: "UPI", icon: "📲" },
  { id: "netbanking", label: "Net Banking", icon: "🏦" },
  { id: "wallet", label: "Wallet", icon: "👛" },
  { id: "cod", label: "Cash on Delivery", icon: "💵" },
] as const;

// Demo simulation: how long an order stays in each status before advancing.
export const ADVANCE_AFTER_MS: Record<string, number> = {
  placed: 45_000,
  preparing: 120_000,
  out_for_delivery: 240_000,
};

export function money(n: number): number {
  return Math.round(n * 100) / 100;
}

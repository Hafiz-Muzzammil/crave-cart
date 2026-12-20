import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  foodId: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (foodId: number) => void;
  setQuantity: (foodId: number, quantity: number) => void;
  clear: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  lastAddedAt: number;
};

const CartContext = createContext<CartContextType | null>(null);

const STORAGE_KEY = "cravecart-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.foodId === item.foodId);
      if (existing) {
        return prev.map((i) =>
          i.foodId === item.foodId
            ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
            : i,
        );
      }
      return [...prev, { ...item, quantity }];
    });
    setLastAddedAt(Date.now());
  }, []);

  const removeItem = useCallback((foodId: number) => {
    setItems((prev) => prev.filter((i) => i.foodId !== foodId));
  }, []);

  const setQuantity = useCallback((foodId: number, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.foodId !== foodId)
        : prev.map((i) => (i.foodId === foodId ? { ...i, quantity: Math.min(20, quantity) } : i)),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextType>(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    return {
      items,
      count,
      subtotal,
      addItem,
      removeItem,
      setQuantity,
      clear,
      isOpen,
      setIsOpen,
      lastAddedAt,
    };
  }, [items, addItem, removeItem, setQuantity, clear, isOpen, lastAddedAt]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

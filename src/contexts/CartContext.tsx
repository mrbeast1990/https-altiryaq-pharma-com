import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { catalogSource } from "@/lib/flow/catalogSource";
import { keepCatalogItems } from "@/lib/store/rules";
import { toast } from "@/hooks/use-toast";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clear: () => void;
  total: number;
  count: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "altiryaq_cart";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Saved carts may hold products that are no longer in the published catalog
  // (such as old test products): drop them. A failed check leaves the cart alone.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const status = await catalogSource.getStatus();
        if (status.state === "error") return;
        const products = status.state === "connected" ? await catalogSource.listProducts({}) : [];
        if (cancelled) return;
        const ids = products.map((p) => p.id);
        setItems((prev) => {
          const kept = keepCatalogItems(prev, ids);
          if (kept.length === prev.length) return prev;
          queueMicrotask(() =>
            toast({ title: "تم تحديث السلة", description: "أُزيلت منتجات لم تعد معروضة في المتجر." }),
          );
          return kept;
        });
      } catch {
        // keep the cart as is
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const addItem: CartContextValue["addItem"] = (item, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { ...item, quantity: qty }];
    });
  };

  const removeItem = (id: string) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) return removeItem(id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  };

  const clear = () => setItems([]);

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clear, total, count }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
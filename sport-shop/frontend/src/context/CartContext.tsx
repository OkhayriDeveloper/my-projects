
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface CartItem {
  id: number;
  variantId: number;
  name: string;
  slug: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  discountPrice?: number | null;
  image: string;
  quantity: number;
  stock: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (variantId: number) => void;
  increaseQuantity: (variantId: number) => void;
  decreaseQuantity: (variantId: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

const STORAGE_KEY = "sport-shop-cart";

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);
      if (!savedCart) return [];

      const parsed: unknown = JSON.parse(savedCart);
      if (!Array.isArray(parsed)) return [];

      // حذف آیتم‌های قدیمی که variantId ندارند.
      return parsed.filter(
        (item): item is CartItem =>
          item !== null &&
          typeof item === "object" &&
          Number.isInteger(item.variantId) &&
          Number.isInteger(item.id) &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0 &&
          Number.isInteger(item.stock) &&
          item.stock >= 0
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addToCart(item: Omit<CartItem, "quantity">) {
    if (item.stock < 1) {
      alert("این تنوع از محصول موجود نیست.");
      return;
    }

    setItems((currentItems) => {
      const existing = currentItems.find(
        (cartItem) => cartItem.variantId === item.variantId
      );

      if (existing) {
        if (existing.quantity >= item.stock) {
          alert("تعداد انتخاب‌شده به حداکثر موجودی رسیده است.");
          return currentItems;
        }

        return currentItems.map((cartItem) =>
          cartItem.variantId === item.variantId
            ? {
                ...cartItem,
                quantity: Math.min(
                  cartItem.quantity + 1,
                  item.stock
                ),
              }
            : cartItem
        );
      }

      return [...currentItems, { ...item, quantity: 1 }];
    });
  }

  function removeFromCart(variantId: number) {
    setItems((currentItems) =>
      currentItems.filter(
        (item) => item.variantId !== variantId
      )
    );
  }

  function increaseQuantity(variantId: number) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.variantId === variantId
          ? {
              ...item,
              quantity: Math.min(
                item.quantity + 1,
                item.stock
              ),
            }
          : item
      )
    );
  }

  function decreaseQuantity(variantId: number) {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = useMemo(
    () =>
      items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
    [items]
  );

  const totalPrice = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          (item.discountPrice ?? item.price) * item.quantity,
        0
      ),
    [items]
  );

  const value: CartContextType = {
    items,
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    totalItems,
    totalPrice,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart باید داخل CartProvider استفاده شود."
    );
  }

  return context;
}

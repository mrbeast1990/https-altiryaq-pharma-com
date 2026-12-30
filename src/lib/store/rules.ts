import type { StoreCategoryStatus } from "./categories";

export interface Viewer {
  signedIn: boolean;
  /** Approved by the pharmacy (admins count as approved). */
  approved: boolean;
}

/** Only approved customers may see prices. */
export const canSeePrices = (viewer: Viewer) => viewer.signedIn && viewer.approved;

export type AddToCartBlock = "not_signed_in" | "not_approved" | "coming_soon" | "unknown_category" | "unavailable" | "no_price";

export interface PurchasableProduct {
  available: boolean;
  price: number | null;
}

/** Returns null when the product may be added to the cart, else why not. */
export const addToCartBlock = (
  viewer: Viewer,
  product: PurchasableProduct,
  categoryStatus: StoreCategoryStatus | undefined,
): AddToCartBlock | null => {
  if (!viewer.signedIn) return "not_signed_in";
  if (!viewer.approved) return "not_approved";
  if (!categoryStatus) return "unknown_category";
  if (categoryStatus === "coming_soon") return "coming_soon";
  if (!product.available) return "unavailable";
  if (product.price == null || !(product.price > 0)) return "no_price";
  return null;
};

export const ADD_TO_CART_MESSAGES: Record<AddToCartBlock, string> = {
  not_signed_in: "سجّل الدخول أولاً",
  not_approved: "حسابك قيد المراجعة، ستتمكن من الطلب بعد موافقة الإدارة",
  coming_soon: "هذا القسم سيتوفر قريبًا",
  unknown_category: "هذا المنتج غير متاح للطلب",
  unavailable: "غير متوفر حالياً",
  no_price: "السعر غير متاح لهذا المنتج",
};

/** Keeps only cart items that still exist in the published catalog. */
export const keepCatalogItems = <T extends { id: string }>(items: T[], catalogIds: string[]): T[] => {
  const ids = new Set(catalogIds);
  return items.filter((i) => ids.has(i.id));
};

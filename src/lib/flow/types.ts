// Store-facing shapes for the catalog that Teryaq Flow will publish.
// Deliberately excludes purchase cost, supplier, accounting and raw inventory data.

export interface CatalogProduct {
  id: string;
  /** Customer-facing name chosen in Flow. */
  name: string;
  description: string | null;
  imageUrl: string | null;
  /** Slug of the store category the product is published under. */
  categorySlug: string;
  /** Selling unit shown to the customer, e.g. "علبة". */
  unit: string | null;
  available: boolean;
  /** Approved selling price. null when the viewer may not see prices. */
  price: number | null;
}

export interface CatalogCategory {
  slug: string;
  name: string;
  status: "available" | "coming_soon";
}

export type CatalogConnectionState = "not_connected" | "connected" | "error";

export interface CatalogConnectionStatus {
  state: CatalogConnectionState;
  message: string;
}

export interface CatalogProductQuery {
  categorySlug?: string;
  search?: string;
}

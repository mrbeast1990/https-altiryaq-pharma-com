import type {
  CatalogCategory,
  CatalogConnectionStatus,
  CatalogProduct,
  CatalogProductQuery,
} from "./types";
import { notConnectedSource } from "./notConnectedSource";

/**
 * Base path of the future Teryaq Flow store API. No endpoint under it is
 * defined here yet: they are added only from the real Flow specification, and
 * are called from a backend function, never from the browser.
 */
export const FLOW_STORE_API_BASE_PATH = "/api/store/v1";

/** The only way the storefront reads catalog data. */
export interface StoreCatalogSource {
  getStatus(): Promise<CatalogConnectionStatus>;
  listCategories(): Promise<CatalogCategory[]>;
  listProducts(query: CatalogProductQuery): Promise<CatalogProduct[]>;
  getProduct(id: string): Promise<CatalogProduct | null>;
}

/** Active source. Stays the not-connected one until a real Flow API exists. */
export const catalogSource: StoreCatalogSource = notConnectedSource;

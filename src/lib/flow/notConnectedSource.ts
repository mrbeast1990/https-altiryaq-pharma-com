import type { StoreCatalogSource } from "./catalogSource";

/** Makes no network call and returns no products: Flow is not connected yet. */
export const notConnectedSource: StoreCatalogSource = {
  async getStatus() {
    return { state: "not_connected", message: "لم يتم ربط Teryaq Flow بعد" };
  },
  async listCategories() {
    return [];
  },
  async listProducts() {
    return [];
  },
  async getProduct() {
    return null;
  },
};

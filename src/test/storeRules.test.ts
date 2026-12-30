import { describe, it, expect } from "vitest";
import { addToCartBlock, canSeePrices, keepCatalogItems } from "@/lib/store/rules";
import { notConnectedSource } from "@/lib/flow/notConnectedSource";
import { STORE_CATEGORIES } from "@/lib/store/categories";

const approved = { signedIn: true, approved: true };
const pending = { signedIn: true, approved: false };
const product = { available: true, price: 10 };

describe("price visibility", () => {
  it("shows prices only to approved customers", () => {
    expect(canSeePrices(approved)).toBe(true);
    expect(canSeePrices(pending)).toBe(false);
    expect(canSeePrices({ signedIn: false, approved: false })).toBe(false);
  });
});

describe("adding to cart", () => {
  it("allows an approved customer to buy an available product in an available category", () => {
    expect(addToCartBlock(approved, product, "available")).toBeNull();
  });
  it("blocks customers awaiting approval", () => {
    expect(addToCartBlock(pending, product, "available")).toBe("not_approved");
  });
  it("blocks purchases from coming-soon categories", () => {
    expect(addToCartBlock(approved, product, "coming_soon")).toBe("coming_soon");
  });
  it("blocks unavailable products and products without an approved price", () => {
    expect(addToCartBlock(approved, { available: false, price: 10 }, "available")).toBe("unavailable");
    expect(addToCartBlock(approved, { available: true, price: null }, "available")).toBe("no_price");
  });
});

describe("store categories", () => {
  it("opens exactly the three agreed categories and marks the rest coming soon", () => {
    const open = STORE_CATEGORIES.filter((c) => c.status === "available").map((c) => c.name);
    expect(open).toEqual(["الكوزمتك", "مستلزمات الأطفال", "الفيتامينات والمكملات"]);
    expect(STORE_CATEGORIES.filter((c) => c.status === "coming_soon").length).toBeGreaterThan(0);
  });
});

describe("catalog before Flow is connected", () => {
  it("reports not connected and returns no products", async () => {
    expect((await notConnectedSource.getStatus()).state).toBe("not_connected");
    expect(await notConnectedSource.listProducts({})).toEqual([]);
    expect(await notConnectedSource.getProduct("any")).toBeNull();
  });
  it("drops saved cart items that are not in the published catalog", () => {
    const cart = [{ id: "demo-1" }, { id: "real-1" }];
    expect(keepCatalogItems(cart, ["real-1"])).toEqual([{ id: "real-1" }]);
    expect(keepCatalogItems(cart, [])).toEqual([]);
  });
});

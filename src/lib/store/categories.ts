import { Baby, Droplets, Pill, Scissors, Sparkles, Stethoscope, Tablets, type LucideIcon } from "lucide-react";

export type StoreCategoryStatus = "available" | "coming_soon";

export interface StoreCategory {
  slug: string;
  name: string;
  description: string;
  icon: LucideIcon;
  status: StoreCategoryStatus;
}

// Presentation list used until Teryaq Flow supplies the store categories.
export const STORE_CATEGORIES: StoreCategory[] = [
  { slug: "cosmetics", name: "الكوزمتك", description: "العناية بالبشرة والجمال", icon: Sparkles, status: "available" },
  { slug: "baby", name: "مستلزمات الأطفال", description: "كل ما يحتاجه طفلك", icon: Baby, status: "available" },
  { slug: "vitamins", name: "الفيتامينات والمكملات", description: "لصحة ونشاط يومي", icon: Pill, status: "available" },
  { slug: "medicines", name: "الأدوية", description: "قريبًا", icon: Tablets, status: "coming_soon" },
  { slug: "personal-care", name: "العناية الشخصية", description: "قريبًا", icon: Droplets, status: "coming_soon" },
  { slug: "medical-supplies", name: "المستلزمات الطبية", description: "قريبًا", icon: Stethoscope, status: "coming_soon" },
  { slug: "hair-care", name: "العناية بالشعر", description: "قريبًا", icon: Scissors, status: "coming_soon" },
];

export const getStoreCategory = (slug: string | undefined) =>
  STORE_CATEGORIES.find((c) => c.slug === slug);

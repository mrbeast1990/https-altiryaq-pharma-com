import { useQuery } from "@tanstack/react-query";
import { catalogSource } from "@/lib/flow/catalogSource";
import type { CatalogProductQuery } from "@/lib/flow/types";

export const useCatalogStatus = () =>
  useQuery({ queryKey: ["catalog", "status"], queryFn: () => catalogSource.getStatus() });

export const useCatalogProducts = (query: CatalogProductQuery, viewerKey: string) =>
  useQuery({
    queryKey: ["catalog", "products", viewerKey, query.categorySlug ?? "", query.search ?? ""],
    queryFn: () => catalogSource.listProducts(query),
  });

export const useCatalogProduct = (id: string | undefined, viewerKey: string) =>
  useQuery({
    queryKey: ["catalog", "product", viewerKey, id],
    queryFn: () => catalogSource.getProduct(id as string),
    enabled: !!id,
  });

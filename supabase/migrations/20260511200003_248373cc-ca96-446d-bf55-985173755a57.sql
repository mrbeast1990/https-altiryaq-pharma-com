
-- 1. Orders status enum
CREATE TYPE public.order_status AS ENUM ('new', 'processing', 'completed', 'cancelled');

-- 2. Orders table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  notes TEXT,
  total NUMERIC(12,2) NOT NULL DEFAULT 0,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  status public.order_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX idx_orders_user_id ON public.orders (user_id);
CREATE INDEX idx_orders_status ON public.orders (status);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved users insert own orders"
ON public.orders FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id AND public.is_approved(auth.uid()));

CREATE POLICY "Users view own orders"
ON public.orders FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins view all orders"
ON public.orders FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update orders"
ON public.orders FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete orders"
ON public.orders FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_orders_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Tighten products SELECT: only approved users + admins see full data
DROP POLICY IF EXISTS "Anyone can view products" ON public.products;

CREATE POLICY "Approved users view products"
ON public.products FOR SELECT
TO authenticated
USING (public.is_approved(auth.uid()) OR public.has_role(auth.uid(), 'admin'));

-- 4. Public view without price columns (for anon/pending users)
CREATE OR REPLACE VIEW public.products_public
WITH (security_invoker = on) AS
SELECT
  id, name, description, image_url, category_id,
  in_stock, stock, is_featured, display_order, created_at, updated_at
FROM public.products;

-- The view needs its own permissive read policy on the underlying table for anon/pending users,
-- but security_invoker means it uses the caller's RLS. So we add a SELECT policy that
-- allows reading non-price columns is not possible per-column in RLS. Instead:
-- We set view to security_definer-like by using SECURITY INVOKER OFF (i.e. definer).
DROP VIEW IF EXISTS public.products_public;
CREATE VIEW public.products_public
WITH (security_invoker = off) AS
SELECT
  id, name, description, image_url, category_id,
  in_stock, stock, is_featured, display_order, created_at, updated_at
FROM public.products;

GRANT SELECT ON public.products_public TO anon, authenticated;


-- Drop the SECURITY DEFINER view (linter ERROR)
DROP VIEW IF EXISTS public.products_public;

-- Create a security-definer function that returns products without price columns
CREATE OR REPLACE FUNCTION public.get_public_products()
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  image_url text,
  category_id uuid,
  in_stock boolean,
  stock integer,
  is_featured boolean,
  display_order integer,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, name, description, image_url, category_id,
         in_stock, stock, is_featured, display_order, created_at, updated_at
  FROM public.products;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_products() TO anon, authenticated;

DROP POLICY IF EXISTS "Approved users insert own orders" ON public.orders;

CREATE POLICY "Authenticated users insert own orders"
ON public.orders
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);
-- 1. Public content: anon sees only active rows; staff sees all (authenticated)
DROP POLICY IF EXISTS "Anyone can view active hero slides" ON public.hero_slides;
CREATE POLICY "Public can view active hero slides"
  ON public.hero_slides FOR SELECT TO anon
  USING (is_active = true);
CREATE POLICY "Authenticated can view hero slides"
  ON public.hero_slides FOR SELECT TO authenticated
  USING (is_active = true OR public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Anyone can view active promo tiles" ON public.promo_tiles;
CREATE POLICY "Public can view active promo tiles"
  ON public.promo_tiles FOR SELECT TO anon
  USING (is_active = true);
CREATE POLICY "Authenticated can view promo tiles"
  ON public.promo_tiles FOR SELECT TO authenticated
  USING (is_active = true OR public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'editor'::public.app_role));

DROP POLICY IF EXISTS "Anyone can view active sets" ON public.sets;
CREATE POLICY "Public can view active sets"
  ON public.sets FOR SELECT TO anon
  USING (is_active = true);
CREATE POLICY "Authenticated can view sets"
  ON public.sets FOR SELECT TO authenticated
  USING (is_active = true OR public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'editor'::public.app_role));

-- 2. system_settings: remove redundant public-role INSERT policy (ALL policy for authenticated admins remains)
DROP POLICY IF EXISTS "Admins can insert system settings" ON public.system_settings;
DROP POLICY IF EXISTS "Anyone can view system settings" ON public.system_settings;
CREATE POLICY "Anyone can view system settings"
  ON public.system_settings FOR SELECT TO anon, authenticated
  USING (true);

-- 3. Storage: scope write policies to authenticated staff only
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Staff can upload product images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'editor'::public.app_role)));
CREATE POLICY "Staff can update product images"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images' AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'editor'::public.app_role)))
  WITH CHECK (bucket_id = 'product-images' AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'editor'::public.app_role)));
CREATE POLICY "Staff can delete product images"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'editor'::public.app_role)));

-- 4. Storage: stop anonymous bucket listing. Public buckets still serve files over public URLs.
DROP POLICY IF EXISTS "Anyone can view product images" ON storage.objects;
DROP POLICY IF EXISTS "Public can read product images" ON storage.objects;
DROP POLICY IF EXISTS "Public can read sitemap" ON storage.objects;
CREATE POLICY "Staff can list product images"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'product-images' AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'editor'::public.app_role)));
CREATE POLICY "Staff can list sitemap"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'sitemap' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- 5. Lock down direct API execution of SECURITY DEFINER / internal functions
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.amocrm_test_lead() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.amocrm_test_lead() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.notify_amocrm_new_order() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trigger_sitemap_regeneration() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ensure_single_active_theme() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.generate_order_number() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "Anyone can submit offer requests" ON public.offer_requests;
DROP POLICY IF EXISTS "Anyone can upload logos" ON storage.objects;
CREATE POLICY "Signed-in sessions upload own logos" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'client-logos' AND owner_id = (select auth.uid()::text));
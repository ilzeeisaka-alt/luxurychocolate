ALTER TABLE public.products
  ADD COLUMN seo_title text,
  ADD COLUMN seo_description text,
  ADD COLUMN seo_title_i18n jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN seo_description_i18n jsonb NOT NULL DEFAULT '{}'::jsonb;
COMMENT ON COLUMN public.products.seo_title IS 'Optional administrator-defined search title; falls back to product name.';
COMMENT ON COLUMN public.products.seo_description IS 'Optional administrator-defined meta description; falls back to product descriptions.';
CREATE TABLE public.product_seo_translation_import (id uuid PRIMARY KEY, seo_title_i18n jsonb NOT NULL, seo_description_i18n jsonb NOT NULL);
GRANT ALL ON public.product_seo_translation_import TO service_role;
ALTER TABLE public.product_seo_translation_import ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.product_seo_translation_import IS 'Private one-off staging for requested product SEO translations; no application access.';
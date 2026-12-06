import type { HTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { useCurrentLang } from "@/i18n/useCurrentLang";
import { homepageProductHref } from "@/lib/homepagePhotoProducts";

interface Props extends Omit<HTMLAttributes<HTMLAnchorElement>, "onClick"> {
  image: string;
  children: ReactNode;
}

/** Photo navigation is separate from catalog/document image enlargement. */
export default function HomepageProductLink({ image, children, ...props }: Props) {
  const lang = useCurrentLang();
  const href = homepageProductHref(image, lang);
  if (!href) return <div className={props.className}>{children}</div>;
  return <Link {...props} to={href} data-homepage-product-photo>{children}</Link>;
}
import Link from "next/link";
import React from "react";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

// Internal links use next/link. External links open in a new tab.
export default function SmartLink({ href, ...props }: Props) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  if (href.startsWith("#")) return <a href={href} {...props} />;
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
}

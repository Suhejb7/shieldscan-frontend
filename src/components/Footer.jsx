import { BRAND } from "../config/brand";

export function Footer() {
  return (
    <p className="text-center text-[11px] text-zinc-700 mt-8 pb-2 lg:pb-0">
      {BRAND.footerLine}
    </p>
  );
}

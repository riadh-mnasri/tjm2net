import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";

export function Header() {
  const t = useTranslations("header");

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-foreground">
            TJM<span className="text-primary">2</span>Net
          </span>
        </Link>
        <LocaleSwitcher />
      </div>
      <p className="mx-auto max-w-3xl px-6 pb-5 text-sm text-muted">{t("tagline")}</p>
    </header>
  );
}

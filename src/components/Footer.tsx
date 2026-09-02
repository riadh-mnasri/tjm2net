import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 px-6 py-6 text-sm text-muted sm:flex-row sm:justify-between">
        <span>
          {t.rich("copyright", {
            year,
            a: (chunks) => (
              <a href="https://riadh-mnasri.pro" className="hover:underline">
                {chunks}
              </a>
            ),
          })}
        </span>
        <a
          href="https://github.com/riadh-mnasri/tjm2net"
          target="_blank"
          rel="noreferrer"
          className="underline decoration-border underline-offset-4 hover:text-foreground"
        >
          {t("sourceCode")}
        </a>
      </div>
    </footer>
  );
}

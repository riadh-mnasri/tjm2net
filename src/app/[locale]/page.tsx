import { setRequestLocale } from "next-intl/server";
import { Simulateur } from "@/components/Simulateur";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <Simulateur />;
}

import { getTranslations } from "next-intl/server";
import { LazyBallStage } from "@/components/3d/lazy";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="container-site grid min-h-svh items-center gap-10 pt-28 pb-16 md:grid-cols-[1fr_1fr]"
      >
        <div>
          <p className="figure text-brand text-[clamp(4rem,14vw,9rem)] leading-none">404</p>
          <h1 className="mt-6 text-[clamp(1.5rem,4vw,2.25rem)] font-semibold">{t("title")}</h1>
          <p className="text-text-2 mt-3 max-w-md text-lg">{t("text")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/">{t("home")}</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/players">{t("squad")}</Link>
            </Button>
          </div>
        </div>
        <div className="mx-auto aspect-square w-full max-w-[26rem]">
          <LazyBallStage label="" />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

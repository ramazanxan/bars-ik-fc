import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/ui/logo";
import { OrnamentDivider } from "@/components/ui/ornament";
import { InstagramIcon } from "@/components/ui/social-icons";
import { Link } from "@/i18n/navigation";
import { footerItems, siteConfig } from "@/lib/site";

const socials = [
  { name: "Instagram", href: siteConfig.social.instagram, Icon: InstagramIcon },
] as const;

export async function SiteFooter() {
  const t = await getTranslations();
  const year = new Date().getFullYear();

  return (
    <footer className="border-hairline bg-surface relative mt-24 overflow-hidden border-t">
      <div className="bg-ornament absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="container-site relative pt-12 pb-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_auto]">
          <div>
            <Logo />
            <p className="text-text-2 mt-4 max-w-sm text-sm">{t("footer.tagline")}</p>
          </div>

          <nav aria-label={t("footer.sections")}>
            <h2 className="text-text-3 mb-3 font-sans text-sm font-medium">
              {t("footer.sections")}
            </h2>
            <ul className="grid grid-cols-2 gap-x-6 text-[15px]">
              {footerItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-text-2 hover:text-text inline-flex h-9 items-center transition-colors duration-150"
                  >
                    {t(`nav.${item.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-text-3 mb-3 font-sans text-sm font-medium">{t("footer.follow")}</h2>
            <ul className="flex gap-2">
              {socials.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className="rounded-control border-hairline bg-raised text-text-2 hover:text-text grid size-11 place-items-center border transition-colors duration-150"
                  >
                    <Icon className="size-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <OrnamentDivider className="mt-12 mb-6" />

        <div className="text-text-3 flex flex-col gap-2 text-[13px] sm:flex-row sm:justify-between">
          <p>
            © {year} {siteConfig.name}. {t("footer.rights")}
          </p>
          <p>
            {t("footer.source")}{" "}
            <a
              href={siteConfig.source}
              target="_blank"
              rel="noopener noreferrer"
              className="decoration-hairline-strong hover:text-text underline underline-offset-4 transition-colors"
            >
              bars-issykkul-fc.kg
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

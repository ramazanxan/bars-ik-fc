import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/sections/contact-form";
import { PageHeader } from "@/components/ui/page-header";
import { InstagramIcon } from "@/components/ui/social-icons";
import type { Locale } from "@/i18n/routing";
import { siteConfig } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contacts" });
  return { title: t("title"), description: t("description") };
}

export default async function ContactsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contacts");
  return (
    <>
      <PageHeader title={t("title")} lead={t("description")} />
      <div className="container-site grid gap-14 pb-24 lg:grid-cols-[1.3fr_1fr]">
        <ContactForm />
        <aside className="grid content-start gap-8">
          <div>
            <h2 className="text-text-3 font-sans text-sm font-normal">{t("address")}</h2>
            <p className="mt-2 text-lg leading-[1.5]">{t("addressValue")}</p>
          </div>
          <div>
            <h2 className="text-text-3 font-sans text-sm font-normal">{t("social")}</h2>
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-hover mt-2 inline-flex h-11 items-center gap-2 text-lg transition-colors"
            >
              <InstagramIcon className="size-5" />
              @barsissykkul
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}

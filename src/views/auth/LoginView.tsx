import Image from "next/image";
import Link from "next/link";
import type { LoginPageData } from "@/types/auth";
import { Icon } from "@/components/ui/Icon";
import { LoginForm } from "@/features/auth/LoginForm";
import styles from "./LoginView.module.css";

type Props = {
  data: LoginPageData;
};

/** Full-viewport universal split-screen authentication template shared across all portals. */
export function LoginView({ data }: Props) {
  return (
    <main className={styles.page}>
      <div className={styles.backdropLayer} aria-hidden="true">
        <Image
          src={data.backdropSvgSrc}
          alt=""
          width={875}
          height={1011}
          priority
          className={styles.backdropVector}
        />
      </div>

      <div className={styles.shell}>
        <section
          className={styles.showcaseColumn}
          aria-labelledby="login-showcase-heading"
        >
          <div className={styles.heroCluster}>
            <div className={styles.photoFrame}>
              <Image
                src={data.heroImageSrc}
                alt={data.heroImageAlt}
                fill
                sizes="(max-width: 900px) 100vw, 420px"
                priority
                className={styles.heroPhoto}
              />
              <div className={styles.photoWash} aria-hidden="true" />
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureHeader}>
                <h2
                  id="login-showcase-heading"
                  className={`${styles.heroTitle} type-heading-h2`}
                >
                  {data.heroTitleLead}{" "}
                  <em className={styles.heroTitleAccent}>
                    {data.heroTitleAccent}
                  </em>
                </h2>
                <p className={`${styles.heroSubtitle} type-paragraph-medium`}>
                  {data.heroSubtitle}
                </p>
              </div>

              <hr className={styles.divider} />

              <ul className={styles.featureList}>
                {data.heroFeatures.map((point) => (
                  <li key={point.id} className={styles.featureItem}>
                    <span className={styles.checkBadge} aria-hidden="true">
                      <Icon name="check" size={12} />
                    </span>
                    <span className={`${styles.featureText} type-paragraph-medium`}>
                      {point.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.authColumn} aria-label="Account sign in">
          <div className={styles.brandWrap}>
            <Image
              src={data.brandLogoSrc}
              alt={data.brandLogoAlt}
              width={240}
              height={50}
              priority
              className={styles.brandLogo}
            />
          </div>

          <div className={styles.formSlot}>
            <LoginForm data={data} />
          </div>

          <p className={`${styles.legal} type-paragraph-xsmall`}>
            {data.legalPrefix}{" "}
            <Link href={data.links.termsHref} className={styles.legalLink}>
              {data.termsLabel}
            </Link>{" "}
            {data.legalMiddle}{" "}
            <Link href={data.links.privacyHref} className={styles.legalLink}>
              {data.privacyLabel}
            </Link>
            {data.legalSuffix}
          </p>
        </section>
      </div>
    </main>
  );
}

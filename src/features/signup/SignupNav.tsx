import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import styles from "./SignupNav.module.css";

type Props = {
  brandLogoSrc: string;
  brandLogoAlt: string;
  loginLabel: string;
  loginHref: string;
  helpLabel: string;
  helpHref: string;
};

/** Universal unauthenticated onboarding top bar with Samata Health brand mark, Log In link, and support button. */
export function SignupNav({
  brandLogoSrc,
  brandLogoAlt,
  loginLabel,
  loginHref,
  helpLabel,
  helpHref,
}: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link
          href={loginHref}
          className={styles.brandLink}
          aria-label={brandLogoAlt}
        >
          <Image
            src={brandLogoSrc}
            alt={brandLogoAlt}
            width={192}
            height={40}
            priority
            style={{ height: "auto" }}
            className={styles.brandLogo}
          />
        </Link>

        <nav className={styles.actions} aria-label="Account actions">
          <Link
            href={loginHref}
            className={`${styles.loginLink} type-label-semibold-medium`}
          >
            {loginLabel}
          </Link>
          <Button href={helpHref} variant="secondary" size="md">
            {helpLabel}
          </Button>
        </nav>
      </div>
    </header>
  );
}

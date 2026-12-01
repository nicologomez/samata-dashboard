import Image from "next/image";
import { SignupNav } from "@/features/signup/SignupNav";
import { SignupOnboardingFlow } from "@/features/signup/SignupOnboardingFlow";
import type { SignupPageData } from "@/types/signup";
import styles from "./SignupView.module.css";

type Props = {
  data: SignupPageData;
};

/** Full-viewport universal Create Account & onboarding shell template shared across all roles. */
export function SignupView({ data }: Props) {
  return (
    <div className={styles.page}>
      <div className={styles.backdropLayer} aria-hidden="true">
        <Image
          src={data.backdropImageSrc}
          alt=""
          width={1440}
          height={1024}
          priority
          className={styles.backdropArtwork}
        />
      </div>

      <SignupNav
        brandLogoSrc={data.brandLogoSrc}
        brandLogoAlt={data.brandLogoAlt}
        loginLabel={data.loginLabel}
        loginHref={data.loginHref}
        helpLabel={data.helpLabel}
        helpHref={data.helpHref}
      />

      <main className={styles.main}>
        <SignupOnboardingFlow data={data} />
      </main>
    </div>
  );
}

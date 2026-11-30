"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AsyncState } from "@/types/asyncState";
import type { LoginPageData } from "@/types/auth";
import { authenticateUser } from "@/services/authService";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { InputField } from "@/components/ui/InputField";
import styles from "./LoginForm.module.css";

type Props = {
  data: LoginPageData;
};

/** Universal credentials login organism; backend role detection determines destination portal. */
export function LoginForm({ data }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitState, setSubmitState] = useState<AsyncState>({
    status: "idle",
  });

  const canSubmit = email.trim().length > 0 && password.length > 0;
  const isSubmitting = submitState.status === "loading";

  function clearFeedback() {
    if (submitState.status === "error" || submitState.status === "success") {
      setSubmitState({ status: "idle" });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || isSubmitting) return;

    setSubmitState({ status: "loading" });

    const returnTo =
      typeof window !== "undefined"
        ? (new URLSearchParams(window.location.search).get("returnTo") ??
          undefined)
        : undefined;

    const result = await authenticateUser({
      email,
      password,
      rememberMe,
      returnTo,
    });

    if (!result.ok) {
      setSubmitState({ status: "error", message: result.message });
      return;
    }

    setSubmitState({
      status: "success",
      message: "Signed in. Redirecting to your portal...",
    });
    router.push(result.data.redirectPath);
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-labelledby="login-heading"
    >
      <h1 id="login-heading" className={`${styles.heading} type-heading-h1`}>
        {data.formTitle}
      </h1>

      <div className={styles.fields}>
        <InputField
          id="login-email"
          name="email"
          type="email"
          label={data.emailLabel}
          size="regular"
          autoComplete="email"
          required
          value={email}
          disabled={isSubmitting}
          onChange={(event) => {
            clearFeedback();
            setEmail(event.target.value);
          }}
        />

        <InputField
          id="login-password"
          name="password"
          type={showPassword ? "text" : "password"}
          label={data.passwordLabel}
          size="regular"
          autoComplete="current-password"
          required
          rightIcon={showPassword ? "eye" : "eye-off"}
          showRightIcon
          rightIconLabel={showPassword ? "Hide password" : "Show password"}
          onRightIconClick={() => setShowPassword((prev) => !prev)}
          value={password}
          disabled={isSubmitting}
          onChange={(event) => {
            clearFeedback();
            setPassword(event.target.value);
          }}
        />

        <div className={styles.optionsRow}>
          <label htmlFor="login-remember" className={styles.rememberControl}>
            <Checkbox
              id="login-remember"
              size="sm"
              label={data.rememberLabel}
              checked={rememberMe}
              disabled={isSubmitting}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            <span className={`${styles.rememberLabel} type-paragraph-medium`}>
              {data.rememberLabel}
            </span>
          </label>

          <Link
            href={data.links.forgotPasswordHref}
            className={`${styles.actionLink} type-link-14`}
          >
            {data.forgotPasswordLabel}
          </Link>
        </div>
      </div>

      {submitState.status === "error" && (
        <p role="alert" className={`${styles.feedbackError} type-paragraph-small`}>
          {submitState.message}
        </p>
      )}

      {submitState.status === "success" && (
        <p
          role="status"
          className={`${styles.feedbackSuccess} type-paragraph-small`}
        >
          {submitState.message}
        </p>
      )}

      <div className={styles.submitStack}>
        <Button
          type="submit"
          variant="primary"
          size="xl"
          disabled={!canSubmit || isSubmitting}
          className={styles.submitButton}
        >
          {isSubmitting ? data.submittingLabel : data.submitLabel}
        </Button>

        <p className={`${styles.signupPrompt} type-paragraph-small`}>
          <span>{data.createAccountPrompt}</span>{" "}
          <Link
            href={data.links.createAccountHref}
            className={`${styles.actionLink} type-link-14`}
          >
            {data.createAccountLabel}
          </Link>
        </p>
      </div>
    </form>
  );
}

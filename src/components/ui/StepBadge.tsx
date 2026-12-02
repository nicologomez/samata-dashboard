import styles from "./StepBadge.module.css";

export type StepBadgeStatus = "completed" | "active" | "upcoming";

type Props = {
  step: number;
  status?: StepBadgeStatus;
  className?: string;
};

/** Circular 32px numbered step indicator primitive shared by OnboardingSidebar and ConnectHrisModal. */
export function StepBadge({
  step,
  status = "active",
  className = "",
}: Props) {
  return (
    <span
      className={`${styles.badge} type-label-medium-semibold ${className}`}
      data-status={status}
      aria-current={status === "active" ? "step" : undefined}
    >
      {step}
    </span>
  );
}

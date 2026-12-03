import Link from "next/link";
import type { EmployeeBenefitRecord } from "@/types/signup";
import { ReviewDetailRows } from "./ReviewSummaryCards";
import styles from "./EmployeeSignupSteps.module.css";

type Props = {
  benefit: EmployeeBenefitRecord;
  supportPrompt: string;
  supportLinkLabel: string;
  supportHref: string;
};

/** Shared 6-cell Benefit Details box with support link reused in Employee Step 1 and Step 6. */
export function EmployeeBenefitDetailsBox({
  benefit,
  supportPrompt,
  supportLinkLabel,
  supportHref,
}: Props) {
  return (
    <ReviewDetailRows
      rows={[
        [
          { label: "Full Name", value: benefit.fullName },
          { label: "Benefit Status", value: benefit.benefitStatus },
        ],
        [
          { label: "Company Email", value: benefit.companyEmail },
          { label: "Company", value: benefit.companyName },
        ],
        [
          { label: "Employment Type", value: benefit.employmentType },
          { label: "Location", value: benefit.location },
        ],
      ]}
      footer={
        <p className={`${styles.supportRow} type-paragraph-small`}>
          {supportPrompt}{" "}
          <Link
            href={supportHref}
            className={`${styles.supportLink} type-label-medium-small`}
          >
            {supportLinkLabel}
          </Link>
        </p>
      }
    />
  );
}

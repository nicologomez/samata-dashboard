import type { IconName } from "@/components/ui/Icon";
import type { PillTone } from "@/components/ui/Pill";

export interface PrivacyControlCard {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly badge: string;
  readonly tone: PillTone;
  readonly icon: IconName;
}

export interface PrivacyHandlingRule {
  readonly id: string;
  readonly scope: string;
  readonly protection: string;
  readonly retention: string;
}

export interface EmployerPrivacySafeguardsData {
  readonly heading: string;
  readonly subtitle: string;
  readonly updatedAt: string;
  readonly complianceBadges: readonly {
    readonly label: string;
    readonly tone: PillTone;
  }[];
  readonly controls: readonly PrivacyControlCard[];
  readonly handlingRules: readonly PrivacyHandlingRule[];
}

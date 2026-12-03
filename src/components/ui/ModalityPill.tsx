import type { IconName } from "./Icon";
import { Pill, type PillTone } from "./Pill";

export type SessionModality = "video" | "in-person" | "call";

export const SESSION_MODALITY_META: Record<
  SessionModality,
  { readonly label: string; readonly icon: IconName; readonly tone: PillTone }
> = {
  "in-person": {
    label: "In-Person",
    icon: "walking",
    tone: "success",
  },
  video: {
    label: "Video",
    icon: "video-on",
    tone: "info",
  },
  call: {
    label: "Call",
    icon: "call",
    tone: "warning",
  },
};

type Props = {
  modality: SessionModality;
  className?: string;
};

/** Pre-configured borderless Action Pill UI primitive preset for Video, In-Person, and Call session modalities (Figma 2443:17591). */
export function ModalityPill({ modality, className = "" }: Props) {
  const meta = SESSION_MODALITY_META[modality];

  return (
    <Pill
      variant="action"
      tone={meta.tone}
      showBorder={false}
      showLeftIcon
      leftIcon={meta.icon}
      showRightIcon={false}
      className={className}
    >
      {meta.label}
    </Pill>
  );
}

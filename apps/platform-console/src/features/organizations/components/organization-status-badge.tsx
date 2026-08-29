import { ORGANIZATION_STATUS_LABELS, type OrganizationStatus } from "@stewardflow/shared";
import { Badge, type BadgeProps } from "@stewardflow/ui";

const VARIANT_BY_STATUS: Record<OrganizationStatus, BadgeProps["variant"]> = {
  trial: "secondary",
  active: "success",
  suspended: "warning",
  cancelled: "destructive",
};

export function OrganizationStatusBadge({ status }: { status: OrganizationStatus }) {
  return <Badge variant={VARIANT_BY_STATUS[status]}>{ORGANIZATION_STATUS_LABELS[status]}</Badge>;
}

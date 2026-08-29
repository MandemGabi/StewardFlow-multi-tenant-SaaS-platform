import { useState } from "react";
import {
  NOTIFICATION_CHANNEL_LABELS,
  NOTIFICATION_STATUSES,
  NOTIFICATION_STATUS_LABELS,
  type NotificationQueueItem,
  type NotificationStatus,
} from "@stewardflow/shared";
import {
  Badge,
  Card,
  DataTable,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type DataTableColumn,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useNotificationQueue } from "../hooks";
import { BroadcastDialog } from "../components/broadcast-dialog";

const STATUS_VARIANT: Record<NotificationStatus, "secondary" | "success" | "destructive" | "outline"> = {
  pending: "secondary",
  sent: "success",
  failed: "destructive",
  retrying: "outline",
};

export function NotificationQueuePage() {
  const { organization } = useCurrentOrganization();
  const [statusFilter, setStatusFilter] = useState<NotificationStatus | "all">("all");
  const queue = useNotificationQueue(organization.id, {
    status: statusFilter === "all" ? undefined : statusFilter,
  });

  const columns: DataTableColumn<NotificationQueueItem>[] = [
    { key: "channel", header: "Channel", render: (n) => NOTIFICATION_CHANNEL_LABELS[n.channel] },
    { key: "recipient", header: "Recipient", render: (n) => n.recipientPhone },
    { key: "message", header: "Message", render: (n) => <span className="line-clamp-2">{n.renderedMessage}</span> },
    {
      key: "status",
      header: "Status",
      render: (n) => <Badge variant={STATUS_VARIANT[n.status]}>{NOTIFICATION_STATUS_LABELS[n.status]}</Badge>,
    },
    { key: "attempts", header: "Attempts", render: (n) => n.attemptCount },
    { key: "created", header: "Queued", render: (n) => new Date(n.createdAt).toLocaleString() },
  ];

  return (
    <div>
      <PageHeader
        title="Notification Queue"
        description="SMS and WhatsApp delivery history — queued automatically on confirmation, or sent as a broadcast."
        actions={<BroadcastDialog />}
      />

      <div className="mb-4">
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as NotificationStatus | "all")}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {NOTIFICATION_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {NOTIFICATION_STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={queue.data ?? []}
          rowKey={(n) => n.id}
          isLoading={queue.isLoading}
          emptyMessage="No notifications yet."
        />
      </Card>
    </div>
  );
}

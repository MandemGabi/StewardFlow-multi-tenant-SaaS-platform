import { NOTIFICATION_CHANNEL_LABELS, type NotificationTemplate } from "@stewardflow/shared";
import { Badge, Button, Card, DataTable, PageHeader, toast, type DataTableColumn } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useDeleteNotificationTemplate, useNotificationTemplates } from "../hooks";
import { NotificationTemplateFormDialog } from "../components/notification-template-form-dialog";

export function NotificationTemplatesPage() {
  const { organization } = useCurrentOrganization();
  const templates = useNotificationTemplates(organization.id);
  const deleteTemplate = useDeleteNotificationTemplate(organization.id);

  async function onDelete(id: string) {
    try {
      await deleteTemplate.mutateAsync(id);
      toast.success("Template deleted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete template.");
    }
  }

  const columns: DataTableColumn<NotificationTemplate>[] = [
    { key: "name", header: "Name", render: (t) => <span className="font-medium">{t.name}</span> },
    { key: "channel", header: "Channel", render: (t) => <Badge variant="outline">{NOTIFICATION_CHANNEL_LABELS[t.channel]}</Badge> },
    { key: "event", header: "Event", render: (t) => t.eventType || "Broadcast only" },
    { key: "status", header: "Status", render: (t) => (t.isActive ? "Active" : "Inactive") },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (t) => (
        <div className="flex justify-end gap-2">
          <NotificationTemplateFormDialog
            organizationId={organization.id}
            template={t}
            trigger={
              <Button size="sm" variant="outline">
                Edit
              </Button>
            }
          />
          <Button size="sm" variant="ghost" onClick={() => onDelete(t.id)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Notification Templates"
        description="SMS and WhatsApp messages sent automatically or as broadcasts."
        actions={<NotificationTemplateFormDialog organizationId={organization.id} />}
      />
      <Card>
        <DataTable
          columns={columns}
          data={templates.data ?? []}
          rowKey={(t) => t.id}
          isLoading={templates.isLoading}
          emptyMessage="No templates yet."
        />
      </Card>
    </div>
  );
}

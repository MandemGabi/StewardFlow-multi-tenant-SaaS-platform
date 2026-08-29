import type { AuditLog } from "@stewardflow/shared";
import { Badge, Card, DataTable, PageHeader, type DataTableColumn } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useAuditLogs } from "../hooks";

const ACTION_VARIANT: Record<string, "success" | "secondary" | "destructive" | "outline"> = {
  INSERT: "success",
  UPDATE: "secondary",
  DELETE: "destructive",
};

export function AuditLogsPage() {
  const { organization } = useCurrentOrganization();
  const auditLogs = useAuditLogs(organization.id);

  const columns: DataTableColumn<AuditLog>[] = [
    { key: "time", header: "Time", render: (a) => new Date(a.createdAt).toLocaleString() },
    { key: "action", header: "Action", render: (a) => <Badge variant={ACTION_VARIANT[a.action] ?? "outline"}>{a.action}</Badge> },
    { key: "entity", header: "Entity", render: (a) => a.entityType },
    { key: "entityId", header: "Entity ID", render: (a) => <span className="font-mono text-xs">{a.entityId}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Audit Logs"
        description="Every important change to your organization's data, recorded automatically and immutably."
      />
      <Card>
        <DataTable
          columns={columns}
          data={auditLogs.data ?? []}
          rowKey={(a) => a.id}
          isLoading={auditLogs.isLoading}
          emptyMessage="No audit activity yet."
        />
      </Card>
    </div>
  );
}

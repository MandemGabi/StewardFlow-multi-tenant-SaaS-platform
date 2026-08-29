import { PLATFORM_ROLE_LABELS, type PlatformUser } from "@stewardflow/shared";
import { Badge, Card, DataTable, PageHeader, type DataTableColumn } from "@stewardflow/ui";
import { usePlatformUsers } from "../hooks";

const columns: DataTableColumn<PlatformUser>[] = [
  {
    key: "name",
    header: "Name",
    render: (u) => (
      <span className="font-medium">
        {u.firstName} {u.lastName}
      </span>
    ),
  },
  { key: "role", header: "Role", render: (u) => <Badge variant="outline">{PLATFORM_ROLE_LABELS[u.role]}</Badge> },
  { key: "status", header: "Status", render: (u) => (u.isActive ? "Active" : "Deactivated") },
];

export function PlatformUsersPage() {
  const platformUsers = usePlatformUsers();

  return (
    <div>
      <PageHeader
        title="Platform Users"
        description="FMG Media staff with access to the Platform Console. Invite new team members from the Supabase dashboard for now — a self-service invite flow lands with the Administration module."
      />
      <Card>
        <DataTable
          columns={columns}
          data={platformUsers.data ?? []}
          rowKey={(u) => u.id}
          isLoading={platformUsers.isLoading}
          emptyMessage="No platform users found."
        />
      </Card>
    </div>
  );
}

import { useNavigate } from "react-router-dom";
import { Card } from "@stewardflow/ui";
import { DataTable, PageHeader, type DataTableColumn } from "@stewardflow/ui";
import type { Organization } from "@stewardflow/shared";
import { useOrganizations } from "../hooks";
import { OrganizationStatusBadge } from "../components/organization-status-badge";
import { CreateOrganizationDialog } from "../components/create-organization-dialog";

export function OrganizationsListPage() {
  const navigate = useNavigate();
  const organizations = useOrganizations();

  const columns: DataTableColumn<Organization>[] = [
    { key: "name", header: "Organization", render: (org) => <span className="font-medium">{org.name}</span> },
    { key: "slug", header: "Slug", render: (org) => <span className="text-muted-foreground">{org.slug}</span> },
    { key: "status", header: "Status", render: (org) => <OrganizationStatusBadge status={org.status} /> },
    { key: "plan", header: "Plan", render: (org) => org.subscriptionPlan },
    { key: "contact", header: "Contact", render: (org) => org.contactEmail },
  ];

  return (
    <div>
      <PageHeader
        title="Organizations"
        description="Every tenant workspace on StewardFlow."
        actions={<CreateOrganizationDialog />}
      />
      <Card>
        <DataTable
          columns={columns}
          data={organizations.data ?? []}
          rowKey={(org) => org.id}
          isLoading={organizations.isLoading}
          onRowClick={(org) => navigate(`/organizations/${org.id}`)}
          emptyMessage="No organizations yet. Create the first one to get started."
        />
      </Card>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Contributor } from "@stewardflow/shared";
import {
  Badge,
  Card,
  DataTable,
  Input,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type DataTableColumn,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useContributors, useContributorTypes } from "../hooks";
import { ContributorFormDialog } from "../components/contributor-form-dialog";
import { ManageContributorTypesDialog } from "../components/manage-contributor-types-dialog";

export function ContributorsListPage() {
  const { organization } = useCurrentOrganization();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const contributorTypes = useContributorTypes(organization.id);
  const contributors = useContributors(organization.id, {
    search: search || undefined,
    contributorTypeId: typeFilter === "all" ? undefined : typeFilter,
  });

  const typeNameById = new Map((contributorTypes.data ?? []).map((t) => [t.id, t.name]));

  const columns: DataTableColumn<Contributor>[] = [
    { key: "name", header: "Name", render: (c) => <span className="font-medium">{c.displayName}</span> },
    {
      key: "type",
      header: "Type",
      render: (c) => <Badge variant="outline">{typeNameById.get(c.contributorTypeId) ?? "—"}</Badge>,
    },
    { key: "contact", header: "Contact", render: (c) => c.phone || c.email || "—" },
    {
      key: "status",
      header: "Status",
      render: (c) => <Badge variant={c.isActive ? "success" : "secondary"}>{c.isActive ? "Active" : "Inactive"}</Badge>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Contributors"
        description="Everyone who gives to your organization — individuals, families, ministries, and more."
        actions={
          <div className="flex items-center gap-2">
            <ManageContributorTypesDialog organizationId={organization.id} />
            <ContributorFormDialog organizationId={organization.id} />
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search by name, email, or phone…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="max-w-xs"
        />
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {(contributorTypes.data ?? []).map((type) => (
              <SelectItem key={type.id} value={type.id}>
                {type.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={contributors.data ?? []}
          rowKey={(c) => c.id}
          isLoading={contributors.isLoading}
          onRowClick={(c) => navigate(`/contributors/${c.id}`)}
          emptyMessage="No contributors yet. Add your first one to get started."
        />
      </Card>
    </div>
  );
}

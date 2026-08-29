import {
  ORGANIZATION_ROLES,
  ORGANIZATION_ROLE_LABELS,
  type OrganizationRole,
  type OrganizationUser,
} from "@stewardflow/shared";
import { useUser } from "@stewardflow/supabase-client";
import {
  Badge,
  Button,
  Card,
  DataTable,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
  type DataTableColumn,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import {
  useOrganizationUsers,
  useSetOrganizationUserActive,
  useUpdateOrganizationUserRole,
} from "../hooks";
import { InviteUserDialog } from "../components/invite-user-dialog";

export function OrganizationUsersPage() {
  const { organization } = useCurrentOrganization();
  const currentUser = useUser();
  const organizationUsers = useOrganizationUsers(organization.id);
  const updateRole = useUpdateOrganizationUserRole(organization.id);
  const setActive = useSetOrganizationUserActive(organization.id);

  async function onRoleChange(row: OrganizationUser, role: OrganizationRole) {
    try {
      await updateRole.mutateAsync({ organizationUserId: row.id, role });
      toast.success(`${row.firstName} is now ${ORGANIZATION_ROLE_LABELS[role]}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update role.");
    }
  }

  async function onToggleActive(row: OrganizationUser) {
    try {
      await setActive.mutateAsync({ organizationUserId: row.id, isActive: !row.isActive });
      toast.success(row.isActive ? `${row.firstName} was deactivated.` : `${row.firstName} was reactivated.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update user.");
    }
  }

  const columns: DataTableColumn<OrganizationUser>[] = [
    {
      key: "name",
      header: "Name",
      render: (u) => (
        <span className="font-medium">
          {u.firstName} {u.lastName}
        </span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (u) => {
        const isSelf = u.userId === currentUser?.id;
        return (
          <Select value={u.role} onValueChange={(role) => onRoleChange(u, role as OrganizationRole)} disabled={isSelf}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ORGANIZATION_ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {ORGANIZATION_ROLE_LABELS[role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (u) => (
        <Badge variant={u.isActive ? "success" : "secondary"}>{u.isActive ? "Active" : "Deactivated"}</Badge>
      ),
    },
    {
      key: "joined",
      header: "Joined",
      render: (u) => (u.joinedAt ? new Date(u.joinedAt).toLocaleDateString() : "Invited"),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (u) => {
        const isSelf = u.userId === currentUser?.id;
        return (
          <Button variant="ghost" size="sm" disabled={isSelf} onClick={() => onToggleActive(u)}>
            {u.isActive ? "Deactivate" : "Reactivate"}
          </Button>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Users"
        description="Everyone with access to this organization's StewardFlow workspace."
        actions={<InviteUserDialog organizationId={organization.id} />}
      />
      <Card>
        <DataTable
          columns={columns}
          data={organizationUsers.data ?? []}
          rowKey={(u) => u.id}
          isLoading={organizationUsers.isLoading}
          emptyMessage="No users yet."
        />
      </Card>
    </div>
  );
}

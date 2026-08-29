import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ORGANIZATION_STATUSES,
  ORGANIZATION_STATUS_LABELS,
  canChangeOrganizationStatus,
  canDeleteOrganizations,
  canManageOrganizations,
  updateOrganizationSchema,
  type UpdateOrganizationInput,
} from "@stewardflow/shared";
import { usePlatformProfile } from "@stewardflow/supabase-client";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataTable,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  toast,
  type DataTableColumn,
} from "@stewardflow/ui";
import type { OrganizationUser } from "@stewardflow/shared";
import {
  useDeleteOrganization,
  useOrganization,
  useOrganizationUsers,
  useUpdateOrganization,
  useUpdateOrganizationStatus,
} from "../hooks";
import { OrganizationStatusBadge } from "../components/organization-status-badge";

export function OrganizationDetailPage() {
  const { organizationId } = useParams<{ organizationId: string }>();
  const navigate = useNavigate();
  const organization = useOrganization(organizationId);
  const organizationUsers = useOrganizationUsers(organizationId);
  const platformProfile = usePlatformProfile();
  const updateOrganization = useUpdateOrganization(organizationId!);
  const updateStatus = useUpdateOrganizationStatus(organizationId!);
  const deleteOrganization = useDeleteOrganization(organizationId!);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmSlug, setConfirmSlug] = useState("");

  const canEdit = platformProfile.data ? canManageOrganizations(platformProfile.data.role) : false;
  const canEditStatus = platformProfile.data ? canChangeOrganizationStatus(platformProfile.data.role) : false;
  const canDelete = platformProfile.data ? canDeleteOrganizations(platformProfile.data.role) : false;

  const form = useForm<UpdateOrganizationInput>({
    resolver: zodResolver(updateOrganizationSchema),
    defaultValues: {
      name: "",
      contactEmail: "",
      contactPhone: "",
      timezone: "UTC",
      currency: "UGX",
      branding: { logoUrl: "", primaryColor: "", secondaryColor: "", receiptFooter: "" },
    },
  });

  useEffect(() => {
    if (!organization.data) return;
    form.reset({
      name: organization.data.name,
      contactEmail: organization.data.contactEmail,
      contactPhone: organization.data.contactPhone ?? "",
      timezone: organization.data.timezone,
      currency: organization.data.currency,
      branding: {
        logoUrl: organization.data.branding.logoUrl ?? "",
        primaryColor: organization.data.branding.primaryColor ?? "",
        secondaryColor: organization.data.branding.secondaryColor ?? "",
        receiptFooter: organization.data.branding.receiptFooter ?? "",
      },
    });
  }, [organization.data, form]);

  const userColumns: DataTableColumn<OrganizationUser>[] = [
    {
      key: "name",
      header: "Name",
      render: (u) => (
        <span className="font-medium">
          {u.firstName} {u.lastName}
        </span>
      ),
    },
    { key: "role", header: "Role", render: (u) => <Badge variant="outline">{u.role}</Badge> },
    { key: "status", header: "Status", render: (u) => (u.isActive ? "Active" : "Deactivated") },
    {
      key: "joined",
      header: "Joined",
      render: (u) => (u.joinedAt ? new Date(u.joinedAt).toLocaleDateString() : "Invited"),
    },
  ];

  async function onSubmit(values: UpdateOrganizationInput) {
    try {
      await updateOrganization.mutateAsync(values);
      toast.success("Organization updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update organization.");
    }
  }

  async function onStatusChange(status: string) {
    try {
      await updateStatus.mutateAsync({ status: status as (typeof ORGANIZATION_STATUSES)[number] });
      toast.success("Organization status updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update status.");
    }
  }

  async function onDelete() {
    try {
      await deleteOrganization.mutateAsync(confirmSlug);
      toast.success("Organization deleted.");
      navigate("/organizations");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete organization.");
    }
  }

  if (organization.isLoading || !organization.data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const org = organization.data;

  return (
    <div>
      <PageHeader
        title={org.name}
        description={org.slug}
        actions={
          <div className="flex items-center gap-3">
            <OrganizationStatusBadge status={org.status} />
            {canEditStatus ? (
              <Select value={org.status} onValueChange={onStatusChange}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Change status" />
                </SelectTrigger>
                <SelectContent>
                  {ORGANIZATION_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {ORGANIZATION_STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Organization profile</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input disabled={!canEdit} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="timezone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Timezone</FormLabel>
                        <FormControl>
                          <Input disabled={!canEdit} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <FormControl>
                          <Input disabled={!canEdit} maxLength={3} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="contactEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact email</FormLabel>
                      <FormControl>
                        <Input disabled={!canEdit} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact phone</FormLabel>
                      <FormControl>
                        <Input disabled={!canEdit} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="mt-2 border-t pt-4">
                  <p className="mb-3 text-sm font-medium">Branding</p>
                  <div className="flex flex-col gap-4">
                    <FormField
                      control={form.control}
                      name="branding.logoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Logo URL</FormLabel>
                          <FormControl>
                            <Input disabled={!canEdit} placeholder="https://…" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="branding.primaryColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Primary color</FormLabel>
                            <FormControl>
                              <Input disabled={!canEdit} placeholder="#1A2B3C" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="branding.secondaryColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Secondary color</FormLabel>
                            <FormControl>
                              <Input disabled={!canEdit} placeholder="#1A2B3C" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="branding.receiptFooter"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Receipt footer</FormLabel>
                          <FormControl>
                            <Input disabled={!canEdit} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {canEdit ? (
                  <Button type="submit" isLoading={form.formState.isSubmitting} className="mt-2 self-start">
                    Save changes
                  </Button>
                ) : null}
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Users</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <DataTable
              columns={userColumns}
              data={organizationUsers.data ?? []}
              rowKey={(u) => u.id}
              isLoading={organizationUsers.isLoading}
              emptyMessage="No users yet."
            />
          </CardContent>
        </Card>
      </div>

      {canDelete ? (
        <Card className="mt-6 border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">Danger zone</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Permanently delete this organization and everything in it — contributors, campaigns, transactions,
              receipts, and users. This cannot be undone.
            </p>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmSlug("");
                setDeleteDialogOpen(true);
              }}
            >
              Delete organization
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {org.name}?</DialogTitle>
            <DialogDescription>
              This permanently deletes the organization and all of its data. Type <strong>{org.slug}</strong> to
              confirm.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={confirmSlug}
            onChange={(e) => setConfirmSlug(e.target.value)}
            placeholder={org.slug}
            autoComplete="off"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={confirmSlug !== org.slug}
              isLoading={deleteOrganization.isPending}
              onClick={onDelete}
            >
              Delete permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

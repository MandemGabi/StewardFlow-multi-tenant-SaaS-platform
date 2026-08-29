import { useParams } from "react-router-dom";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PageHeader,
  Skeleton,
  toast,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useContributor, useContributorSummary, useContributorTypes, useSetContributorActive } from "../hooks";
import { ContributorFormDialog } from "../components/contributor-form-dialog";
import { CommitmentFormDialog } from "../../commitments/components/commitment-form-dialog";
import { CommitmentsTable } from "../../commitments/components/commitments-table";
import { useCommitmentsByContributor } from "../../commitments/hooks";

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

export function ContributorDetailPage() {
  const { contributorId } = useParams<{ contributorId: string }>();
  const { organization } = useCurrentOrganization();
  const contributor = useContributor(organization.id, contributorId);
  const summary = useContributorSummary(contributorId);
  const contributorTypes = useContributorTypes(organization.id);
  const setActive = useSetContributorActive(organization.id);

  if (contributor.isLoading || !contributor.data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const c = contributor.data;
  const typeName = contributorTypes.data?.find((t) => t.id === c.contributorTypeId)?.name ?? "—";

  async function onToggleActive() {
    try {
      await setActive.mutateAsync({ id: c.id, isActive: !c.isActive });
      toast.success(c.isActive ? "Contributor deactivated." : "Contributor reactivated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update contributor.");
    }
  }

  return (
    <div>
      <PageHeader
        title={c.displayName}
        description={typeName}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={c.isActive ? "success" : "secondary"}>{c.isActive ? "Active" : "Inactive"}</Badge>
            <ContributorFormDialog
              organizationId={organization.id}
              contributor={c}
              trigger={<Button variant="outline">Edit</Button>}
            />
            <Button variant="outline" onClick={onToggleActive}>
              {c.isActive ? "Deactivate" : "Reactivate"}
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Contact information</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium">{c.email || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Phone</span>
              <span className="font-medium">{c.phone || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Address</span>
              <span className="font-medium">{c.address || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Anonymous</span>
              <span className="font-medium">{c.isAnonymous ? "Yes" : "No"}</span>
            </div>
            {c.notes ? (
              <div>
                <span className="text-muted-foreground">Notes</span>
                <p className="mt-1">{c.notes}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Giving summary</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total given</p>
              <p className="text-2xl font-semibold">
                {summary.data ? formatMoney(summary.data.totalConfirmed, organization.currency) : "—"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Outstanding pledges</p>
              <p className="text-2xl font-semibold">
                {summary.data ? formatMoney(summary.data.totalOutstanding, organization.currency) : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Commitments</CardTitle>
          <CommitmentFormDialog
            organizationId={organization.id}
            defaultCurrency={organization.currency}
            fixedContributorId={c.id}
          />
        </CardHeader>
        <CardContent className="p-0">
          <CommitmentsTableSection contributorId={c.id} />
        </CardContent>
      </Card>
    </div>
  );
}

function CommitmentsTableSection({ contributorId }: { contributorId: string }) {
  const commitments = useCommitmentsByContributor(contributorId);
  return (
    <CommitmentsTable
      commitments={commitments.data ?? []}
      isLoading={commitments.isLoading}
      mode="by-contributor"
    />
  );
}

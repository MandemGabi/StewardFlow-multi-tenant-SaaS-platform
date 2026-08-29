import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  canRecordConfirmedTransactions,
  recordTransactionSchema,
  type RecordTransactionInput,
} from "@stewardflow/shared";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useCampaigns } from "../../campaigns/hooks";
import { useContributors } from "../../contributors/hooks";
import { useCommitmentsByContributor } from "../../commitments/hooks";
import { useRecordTransaction } from "../hooks";

function emptyValues(currency: string, canConfirm: boolean): RecordTransactionInput {
  return {
    campaignId: "",
    commitmentId: "",
    contributorId: "",
    amount: 0,
    currency,
    paymentMethod: "cash",
    transactionDate: new Date().toISOString().slice(0, 10),
    notes: "",
    confirmImmediately: canConfirm,
  };
}

export function RecordTransactionDialog() {
  const { organization, membership } = useCurrentOrganization();
  const canConfirm = canRecordConfirmedTransactions(membership.role);
  const [open, setOpen] = useState(false);

  const campaigns = useCampaigns(organization.id);
  const contributors = useContributors(organization.id);
  const recordTransaction = useRecordTransaction(organization.id);

  const form = useForm<RecordTransactionInput>({
    resolver: zodResolver(recordTransactionSchema),
    defaultValues: emptyValues(organization.currency, canConfirm),
  });

  useEffect(() => {
    if (open) form.reset(emptyValues(organization.currency, canConfirm));
  }, [open, organization.currency, canConfirm, form]);

  const selectedContributorId = form.watch("contributorId");
  const selectedCampaignId = form.watch("campaignId");
  const commitments = useCommitmentsByContributor(selectedContributorId || undefined);
  const matchingCommitments = useMemo(
    () =>
      (commitments.data ?? []).filter(
        (commitment) => commitment.campaignId === selectedCampaignId && commitment.status === "active",
      ),
    [commitments.data, selectedCampaignId],
  );

  async function onSubmit(values: RecordTransactionInput) {
    try {
      await recordTransaction.mutateAsync(values);
      toast.success(values.confirmImmediately ? "Contribution recorded and confirmed." : "Contribution recorded as pending.");
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to record transaction.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Record contribution
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Record a contribution</DialogTitle>
          <DialogDescription>
            {canConfirm
              ? "Confirmed contributions immediately generate a receipt and notification."
              : "This will be recorded as pending until an Administrator or Finance Officer confirms it."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="contributorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contributor</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a contributor" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(contributors.data ?? []).map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.displayName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="campaignId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Campaign</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a campaign" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(campaigns.data ?? []).map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {matchingCommitments.length > 0 ? (
              <FormField
                control={form.control}
                name="commitmentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Apply to commitment (optional)</FormLabel>
                    <Select value={field.value || "none"} onValueChange={(v) => field.onChange(v === "none" ? "" : v)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">No commitment — direct to campaign</SelectItem>
                        {matchingCommitments.map((commitment) => (
                          <SelectItem key={commitment.id} value={commitment.id}>
                            Pledged {commitment.pledgedAmount} {commitment.currency}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        value={field.value}
                        onChange={(event) => field.onChange(Number(event.target.value))}
                      />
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
                      <Input maxLength={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment method</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PAYMENT_METHODS.map((method) => (
                          <SelectItem key={method} value={method}>
                            {PAYMENT_METHOD_LABELS[method]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="transactionDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {canConfirm ? (
              <FormField
                control={form.control}
                name="confirmImmediately"
                render={({ field }) => (
                  <FormItem>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={(event) => field.onChange(event.target.checked)}
                        className="size-4 rounded border-input"
                      />
                      Confirm immediately
                    </label>
                    <FormDescription>
                      Generates a receipt and queues SMS/WhatsApp notifications right away. Leave unchecked to
                      hold as pending for later approval.
                    </FormDescription>
                  </FormItem>
                )}
              />
            ) : null}

            <DialogFooter className="mt-2">
              <Button type="submit" isLoading={form.formState.isSubmitting}>
                Record contribution
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

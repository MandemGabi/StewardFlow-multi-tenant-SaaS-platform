import { useEffect, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { commitmentSchema, type CommitmentInput } from "@stewardflow/shared";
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
import { useCampaigns } from "../../campaigns/hooks";
import { useContributors } from "../../contributors/hooks";
import { useCreateCommitment } from "../hooks";

interface CommitmentFormDialogProps {
  organizationId: string;
  defaultCurrency: string;
  /** Fix one side of the relationship when opening from that entity's detail page. */
  fixedCampaignId?: string;
  fixedContributorId?: string;
  trigger?: ReactNode;
}

export function CommitmentFormDialog({
  organizationId,
  defaultCurrency,
  fixedCampaignId,
  fixedContributorId,
  trigger,
}: CommitmentFormDialogProps) {
  const [open, setOpen] = useState(false);
  const campaigns = useCampaigns(organizationId);
  const contributors = useContributors(organizationId);
  const createCommitment = useCreateCommitment(organizationId);

  const form = useForm<CommitmentInput>({
    resolver: zodResolver(commitmentSchema),
    defaultValues: {
      campaignId: fixedCampaignId ?? "",
      contributorId: fixedContributorId ?? "",
      pledgedAmount: 0,
      currency: defaultCurrency,
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        campaignId: fixedCampaignId ?? "",
        contributorId: fixedContributorId ?? "",
        pledgedAmount: 0,
        currency: defaultCurrency,
        notes: "",
      });
    }
  }, [open, fixedCampaignId, fixedContributorId, defaultCurrency, form]);

  async function onSubmit(values: CommitmentInput) {
    try {
      await createCommitment.mutateAsync(values);
      toast.success("Commitment created.");
      setOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create commitment.";
      toast.error(
        message.includes("duplicate key") || message.includes("commitments_one_active")
          ? "This contributor already has an active commitment for this campaign."
          : message,
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm">
            <Plus />
            Add commitment
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New commitment</DialogTitle>
          <DialogDescription>A contributor's pledge toward a campaign.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {!fixedCampaignId ? (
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
            ) : null}

            {!fixedContributorId ? (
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
            ) : null}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="pledgedAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pledged amount</FormLabel>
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

            <DialogFooter className="mt-2">
              <Button type="submit" isLoading={form.formState.isSubmitting}>
                Create commitment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import {
  CAMPAIGN_STATUSES,
  CAMPAIGN_STATUS_LABELS,
  campaignSchema,
  type Campaign,
  type CampaignInput,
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
import { useCreateCampaign, useUpdateCampaign } from "../hooks";

function emptyValues(currency: string): CampaignInput {
  return {
    name: "",
    description: "",
    goalAmount: null,
    currency,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: "",
    status: "draft",
  };
}

function valuesFromCampaign(campaign: Campaign): CampaignInput {
  return {
    name: campaign.name,
    description: campaign.description ?? "",
    goalAmount: campaign.goalAmount,
    currency: campaign.currency,
    startDate: campaign.startDate,
    endDate: campaign.endDate ?? "",
    status: campaign.status,
  };
}

export function CampaignFormDialog({
  organizationId,
  defaultCurrency,
  campaign,
  trigger,
}: {
  organizationId: string;
  defaultCurrency: string;
  campaign?: Campaign;
  trigger?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const createCampaign = useCreateCampaign(organizationId);
  const updateCampaign = useUpdateCampaign(organizationId, campaign?.id ?? "");
  const isEditing = Boolean(campaign);

  const form = useForm<CampaignInput>({
    resolver: zodResolver(campaignSchema),
    defaultValues: campaign ? valuesFromCampaign(campaign) : emptyValues(defaultCurrency),
  });

  useEffect(() => {
    if (open) {
      form.reset(campaign ? valuesFromCampaign(campaign) : emptyValues(defaultCurrency));
    }
  }, [open, campaign, defaultCurrency, form]);

  async function onSubmit(values: CampaignInput) {
    try {
      if (isEditing && campaign) {
        await updateCampaign.mutateAsync(values);
        toast.success(`${values.name} was updated.`);
      } else {
        await createCampaign.mutateAsync(values);
        toast.success(`${values.name} was created.`);
      }
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save campaign.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus />
            New campaign
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit campaign" : "Create campaign"}</DialogTitle>
          <DialogDescription>Fundraising campaigns contributors can commit to and give toward.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Building Fund 2026" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="goalAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Goal amount (optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        value={field.value ?? ""}
                        onChange={(event) =>
                          field.onChange(event.target.value === "" ? null : Number(event.target.value))
                        }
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
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End date (optional)</FormLabel>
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
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CAMPAIGN_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {CAMPAIGN_STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-2">
              <Button type="submit" isLoading={form.formState.isSubmitting}>
                {isEditing ? "Save changes" : "Create campaign"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

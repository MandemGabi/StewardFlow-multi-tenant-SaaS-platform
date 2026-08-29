import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_CHANNEL_LABELS,
  broadcastSchema,
  type BroadcastInput,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useContributors } from "../../contributors/hooks";
import { useSendBroadcast } from "../hooks";

export function BroadcastDialog() {
  const { organization } = useCurrentOrganization();
  const [open, setOpen] = useState(false);
  const contributors = useContributors(organization.id, { isActive: true });
  const sendBroadcast = useSendBroadcast(organization.id);

  const form = useForm<BroadcastInput>({
    resolver: zodResolver(broadcastSchema),
    defaultValues: { channel: "sms", message: "", contributorIds: [] },
  });

  const selectedIds = form.watch("contributorIds");
  const withPhone = (contributors.data ?? []).filter((c) => c.phone);

  function toggleContributor(id: string) {
    const current = form.getValues("contributorIds");
    form.setValue(
      "contributorIds",
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
      { shouldValidate: true },
    );
  }

  async function onSubmit(values: BroadcastInput) {
    try {
      const result = await sendBroadcast.mutateAsync(values);
      toast.success(
        result.skipped > 0
          ? `Queued ${result.queued} messages (${result.skipped} skipped — no phone number).`
          : `Queued ${result.queued} messages.`,
      );
      form.reset({ channel: values.channel, message: "", contributorIds: [] });
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send broadcast.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Send />
          New broadcast
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Send a broadcast</DialogTitle>
          <DialogDescription>
            Use {"{{contributorName}}"} in your message to personalize it per recipient.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="channel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Channel</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {NOTIFICATION_CHANNELS.map((channel) => (
                        <SelectItem key={channel} value={channel}>
                          {NOTIFICATION_CHANNEL_LABELS[channel]}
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
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <textarea
                      rows={4}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contributorIds"
              render={() => (
                <FormItem>
                  <FormLabel>Recipients ({selectedIds.length} selected)</FormLabel>
                  <div className="max-h-48 overflow-y-auto rounded-md border p-2">
                    {withPhone.length === 0 ? (
                      <p className="p-2 text-sm text-muted-foreground">No contributors with a phone number.</p>
                    ) : (
                      withPhone.map((contributor) => (
                        <label
                          key={contributor.id}
                          className="flex items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent"
                        >
                          <input
                            type="checkbox"
                            className="size-4 rounded border-input"
                            checked={selectedIds.includes(contributor.id)}
                            onChange={() => toggleContributor(contributor.id)}
                          />
                          {contributor.displayName}
                        </label>
                      ))
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-2">
              <Button type="submit" isLoading={form.formState.isSubmitting}>
                Send broadcast
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

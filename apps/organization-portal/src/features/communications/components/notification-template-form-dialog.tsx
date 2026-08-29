import { useEffect, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_CHANNEL_LABELS,
  NOTIFICATION_TEMPLATE_PLACEHOLDERS,
  SAMPLE_TEMPLATE_PREVIEW_VALUES,
  notificationTemplateSchema,
  renderNotificationTemplate,
  type NotificationTemplate,
  type NotificationTemplateInput,
} from "@stewardflow/shared";
import {
  Badge,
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
import { useCreateNotificationTemplate, useUpdateNotificationTemplate } from "../hooks";

function emptyValues(): NotificationTemplateInput {
  return { channel: "sms", eventType: "", name: "", body: "", isActive: true };
}

function valuesFromTemplate(template: NotificationTemplate): NotificationTemplateInput {
  return {
    channel: template.channel,
    eventType: template.eventType ?? "",
    name: template.name,
    body: template.body,
    isActive: template.isActive,
  };
}

export function NotificationTemplateFormDialog({
  organizationId,
  template,
  trigger,
}: {
  organizationId: string;
  template?: NotificationTemplate;
  trigger?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const createTemplate = useCreateNotificationTemplate(organizationId);
  const updateTemplate = useUpdateNotificationTemplate(organizationId, template?.id ?? "");
  const isEditing = Boolean(template);

  const form = useForm<NotificationTemplateInput>({
    resolver: zodResolver(notificationTemplateSchema),
    defaultValues: template ? valuesFromTemplate(template) : emptyValues(),
  });

  useEffect(() => {
    if (open) form.reset(template ? valuesFromTemplate(template) : emptyValues());
  }, [open, template, form]);

  const body = form.watch("body");
  const preview = renderNotificationTemplate(body || "", SAMPLE_TEMPLATE_PREVIEW_VALUES);

  async function onSubmit(values: NotificationTemplateInput) {
    try {
      if (isEditing && template) {
        await updateTemplate.mutateAsync(values);
        toast.success("Template updated.");
      } else {
        await createTemplate.mutateAsync(values);
        toast.success("Template created.");
      }
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save template.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus />
            New template
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit template" : "New template"}</DialogTitle>
          <DialogDescription>
            Use placeholders like {"{{contributorName}}"} — they're filled in automatically when a message
            goes out.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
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
                name="eventType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event type</FormLabel>
                    <FormControl>
                      <Input placeholder="contribution_confirmed" {...field} />
                    </FormControl>
                    <FormDescription>Leave blank for a broadcast-only template.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Contribution Confirmed (SMS)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-wrap gap-1.5">
              {NOTIFICATION_TEMPLATE_PLACEHOLDERS.map((placeholder) => (
                <Badge
                  key={placeholder}
                  variant="outline"
                  className="cursor-pointer"
                  onClick={() => form.setValue("body", `${form.getValues("body")}{{${placeholder}}}`)}
                >
                  {`{{${placeholder}}}`}
                </Badge>
              ))}
            </div>

            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message body</FormLabel>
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

            <div className="rounded-md border bg-muted/30 p-3 text-sm">
              <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Preview</p>
              <p>{preview || "—"}</p>
            </div>

            <DialogFooter className="mt-2">
              <Button type="submit" isLoading={form.formState.isSubmitting}>
                {isEditing ? "Save changes" : "Create template"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

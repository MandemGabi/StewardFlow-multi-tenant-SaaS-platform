import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { platformSettingsSchema, type PlatformSettingsInput } from "@stewardflow/shared";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
} from "@stewardflow/ui";
import { usePlatformSettings, useUpdatePlatformSettings } from "../hooks";

export function SystemSettingsPage() {
  const settings = usePlatformSettings();
  const updateSettings = useUpdatePlatformSettings();

  const form = useForm<PlatformSettingsInput>({
    resolver: zodResolver(platformSettingsSchema),
    defaultValues: { defaultContributorTypes: [], defaultNotificationTemplates: [] },
  });

  const contributorTypes = useFieldArray({ control: form.control, name: "defaultContributorTypes" });
  const notificationTemplates = useFieldArray({ control: form.control, name: "defaultNotificationTemplates" });

  useEffect(() => {
    if (settings.data) form.reset(settings.data);
  }, [settings.data, form]);

  async function onSubmit(values: PlatformSettingsInput) {
    try {
      await updateSettings.mutateAsync(values);
      toast.success("Platform defaults updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update settings.");
    }
  }

  if (settings.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="System Settings"
        description="Defaults applied to every newly created organization — contributor types and notification templates."
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Default contributor types</CardTitle>
              <CardDescription>Seeded automatically when a new organization is created.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {contributorTypes.fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                  <FormField
                    control={form.control}
                    name={`defaultContributorTypes.${index}.name`}
                    render={({ field: nameField }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input {...nameField} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => contributorTypes.remove(index)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() => contributorTypes.append({ name: "" })}
              >
                <Plus />
                Add type
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Default notification templates</CardTitle>
              <CardDescription>Seeded automatically when a new organization is created.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {notificationTemplates.fields.map((field, index) => (
                <div key={field.id} className="flex flex-col gap-2 rounded-md border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid flex-1 grid-cols-2 gap-2">
                      <FormField
                        control={form.control}
                        name={`defaultNotificationTemplates.${index}.channel`}
                        render={({ field: channelField }) => (
                          <FormItem>
                            <FormLabel>Channel</FormLabel>
                            <Select value={channelField.value} onValueChange={channelField.onChange}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="sms">SMS</SelectItem>
                                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`defaultNotificationTemplates.${index}.eventType`}
                        render={({ field: eventField }) => (
                          <FormItem>
                            <FormLabel>Event type</FormLabel>
                            <FormControl>
                              <Input {...eventField} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-6"
                      onClick={() => notificationTemplates.remove(index)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <FormField
                    control={form.control}
                    name={`defaultNotificationTemplates.${index}.name`}
                    render={({ field: nameField }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input {...nameField} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`defaultNotificationTemplates.${index}.body`}
                    render={({ field: bodyField }) => (
                      <FormItem>
                        <FormLabel>Body</FormLabel>
                        <FormControl>
                          <textarea
                            rows={3}
                            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            {...bodyField}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() =>
                  notificationTemplates.append({ channel: "sms", eventType: "", name: "", body: "" })
                }
              >
                <Plus />
                Add template
              </Button>
            </CardContent>
          </Card>

          <Button type="submit" isLoading={form.formState.isSubmitting} className="self-start">
            Save defaults
          </Button>
        </form>
      </Form>
    </div>
  );
}

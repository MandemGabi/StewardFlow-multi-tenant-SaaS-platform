import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { updateOrganizationSettingsSchema, type UpdateOrganizationSettingsInput } from "@stewardflow/shared";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  PageHeader,
  Skeleton,
  toast,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useOrganizationSettings, useUpdateOrganizationSettings } from "../hooks";

export function OrganizationSettingsPage() {
  const { organization } = useCurrentOrganization();
  const settings = useOrganizationSettings(organization.id);
  const updateSettings = useUpdateOrganizationSettings(organization.id);

  const form = useForm<UpdateOrganizationSettingsInput>({
    resolver: zodResolver(updateOrganizationSettingsSchema),
    defaultValues: {
      receiptPrefix: "RCPT",
      defaultCurrency: organization.currency,
      fiscalYearStartMonth: 1,
      smsProvider: { provider: "", senderId: "", webhookUrl: "", apiKey: "", apiSecret: "" },
      whatsappProvider: { provider: "", phoneNumberId: "", webhookUrl: "", apiKey: "" },
    },
  });

  useEffect(() => {
    if (!settings.data) return;
    form.reset({
      receiptPrefix: settings.data.receiptPrefix,
      defaultCurrency: settings.data.defaultCurrency,
      fiscalYearStartMonth: settings.data.fiscalYearStartMonth,
      smsProvider: {
        provider: String(settings.data.smsProvider.provider ?? ""),
        senderId: String(settings.data.smsProvider.senderId ?? ""),
        webhookUrl: String(settings.data.smsProvider.webhookUrl ?? ""),
        apiKey: String(settings.data.smsProvider.apiKey ?? ""),
        apiSecret: String(settings.data.smsProvider.apiSecret ?? ""),
      },
      whatsappProvider: {
        provider: String(settings.data.whatsappProvider.provider ?? ""),
        phoneNumberId: String(settings.data.whatsappProvider.phoneNumberId ?? ""),
        webhookUrl: String(settings.data.whatsappProvider.webhookUrl ?? ""),
        apiKey: String(settings.data.whatsappProvider.apiKey ?? ""),
      },
    });
  }, [settings.data, form]);

  async function onSubmit(values: UpdateOrganizationSettingsInput) {
    try {
      await updateSettings.mutateAsync(values);
      toast.success("Settings updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update settings.");
    }
  }

  return (
    <div>
      <PageHeader title="Organization Settings" description="Configure how StewardFlow operates for your organization." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Organization profile</CardTitle>
            <CardDescription>
              Managed by FMG Media. Contact support to update your name, contact details, timezone, or branding.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{organization.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Contact email</span>
              <span className="font-medium">{organization.contactEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Timezone</span>
              <span className="font-medium">{organization.timezone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Currency</span>
              <span className="font-medium">{organization.currency}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Plan</span>
              <Badge variant="outline">{organization.subscriptionPlan}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stewardship settings</CardTitle>
            <CardDescription>Receipt numbering and fiscal year for reports.</CardDescription>
          </CardHeader>
          <CardContent>
            {settings.isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="receiptPrefix"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Receipt prefix</FormLabel>
                          <FormControl>
                            <Input placeholder="RCPT" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="defaultCurrency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Default currency</FormLabel>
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
                    name="fiscalYearStartMonth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fiscal year start month (1–12)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            max={12}
                            value={field.value}
                            onChange={(event) => field.onChange(Number(event.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="mt-2 border-t pt-4">
                    <p className="mb-3 text-sm font-medium">SMS provider</p>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="smsProvider.provider"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Provider</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Termii, Africa's Talking" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="smsProvider.senderId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sender ID</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="smsProvider.webhookUrl"
                      render={({ field }) => (
                        <FormItem className="mt-4">
                          <FormLabel>Delivery webhook URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://…" {...field} />
                          </FormControl>
                          <FormDescription>
                            An HTTP endpoint that receives {"{ to, message, senderId }"} and forwards it to your
                            SMS vendor — your own relay, Zapier, Make, or the vendor's native webhook.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="smsProvider.apiKey"
                      render={({ field }) => (
                        <FormItem className="mt-4">
                          <FormLabel>API key</FormLabel>
                          <FormControl>
                            <Input type="password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="mt-2 border-t pt-4">
                    <p className="mb-3 text-sm font-medium">WhatsApp provider</p>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="whatsappProvider.provider"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Provider</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Meta Cloud API, Twilio" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="whatsappProvider.phoneNumberId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone number ID</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="whatsappProvider.webhookUrl"
                      render={({ field }) => (
                        <FormItem className="mt-4">
                          <FormLabel>Delivery webhook URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://…" {...field} />
                          </FormControl>
                          <FormDescription>
                            An HTTP endpoint that receives {"{ to, message, senderId }"} and forwards it to your
                            WhatsApp vendor.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="whatsappProvider.apiKey"
                      render={({ field }) => (
                        <FormItem className="mt-4">
                          <FormLabel>API key</FormLabel>
                          <FormControl>
                            <Input type="password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button type="submit" isLoading={form.formState.isSubmitting} className="mt-2 self-start">
                    Save settings
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Settings } from "lucide-react";
import { createContributorTypeSchema, type CreateContributorTypeInput } from "@stewardflow/shared";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  toast,
} from "@stewardflow/ui";
import { useContributorTypes, useCreateContributorType } from "../hooks";

export function ManageContributorTypesDialog({ organizationId }: { organizationId: string }) {
  const [open, setOpen] = useState(false);
  const contributorTypes = useContributorTypes(organizationId);
  const createType = useCreateContributorType(organizationId);

  const form = useForm<CreateContributorTypeInput>({
    resolver: zodResolver(createContributorTypeSchema),
    defaultValues: { name: "" },
  });

  async function onSubmit(values: CreateContributorTypeInput) {
    try {
      await createType.mutateAsync(values);
      toast.success(`"${values.name}" added.`);
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add contributor type.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Settings />
        Contributor types
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Contributor types</DialogTitle>
          <DialogDescription>
            Individuals, families, ministries, choirs, sponsors — add any category your organization needs.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          {(contributorTypes.data ?? []).map((type) => (
            <Badge key={type.id} variant={type.isSystem ? "secondary" : "outline"}>
              {type.name}
            </Badge>
          ))}
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input placeholder="e.g. Building Committee" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" isLoading={form.formState.isSubmitting}>
              Add
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { contributorSchema, type Contributor, type ContributorInput } from "@stewardflow/shared";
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
import { useContributorTypes, useCreateContributor, useUpdateContributor } from "../hooks";

function emptyValues(): ContributorInput {
  return {
    contributorTypeId: "",
    displayName: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    isAnonymous: false,
    notes: "",
  };
}

function valuesFromContributor(contributor: Contributor): ContributorInput {
  return {
    contributorTypeId: contributor.contributorTypeId,
    displayName: contributor.displayName,
    firstName: contributor.firstName ?? "",
    lastName: contributor.lastName ?? "",
    email: contributor.email ?? "",
    phone: contributor.phone ?? "",
    address: contributor.address ?? "",
    isAnonymous: contributor.isAnonymous,
    notes: contributor.notes ?? "",
  };
}

export function ContributorFormDialog({
  organizationId,
  contributor,
  trigger,
}: {
  organizationId: string;
  contributor?: Contributor;
  trigger?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const contributorTypes = useContributorTypes(organizationId);
  const createContributor = useCreateContributor(organizationId);
  const updateContributor = useUpdateContributor(organizationId, contributor?.id ?? "");
  const isEditing = Boolean(contributor);

  const form = useForm<ContributorInput>({
    resolver: zodResolver(contributorSchema),
    defaultValues: contributor ? valuesFromContributor(contributor) : emptyValues(),
  });

  useEffect(() => {
    if (open) {
      form.reset(contributor ? valuesFromContributor(contributor) : emptyValues());
    }
  }, [open, contributor, form]);

  async function onSubmit(values: ContributorInput) {
    try {
      if (isEditing && contributor) {
        await updateContributor.mutateAsync(values);
        toast.success(`${values.displayName} was updated.`);
      } else {
        await createContributor.mutateAsync(values);
        toast.success(`${values.displayName} was added.`);
      }
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save contributor.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus />
            Add contributor
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit contributor" : "Add contributor"}</DialogTitle>
          <DialogDescription>
            Individuals, families, ministries, choirs, sponsors, companies — any contributor type your
            organization has configured.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="contributorTypeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contributor type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(contributorTypes.data ?? []).map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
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
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Display name</FormLabel>
                  <FormControl>
                    <Input placeholder="John & Jane Doe, The Doe Family, Grace Youth Choir…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First name (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last name (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="+234…" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                {isEditing ? "Save changes" : "Add contributor"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

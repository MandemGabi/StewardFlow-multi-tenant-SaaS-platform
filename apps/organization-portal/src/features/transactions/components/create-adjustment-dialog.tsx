import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { createAdjustmentSchema, type CreateAdjustmentInput, type Transaction } from "@stewardflow/shared";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { useCreateAdjustment } from "../hooks";

export function CreateAdjustmentDialog({
  transaction,
  open,
  onOpenChange,
}: {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { organization } = useCurrentOrganization();
  const createAdjustment = useCreateAdjustment(organization.id);

  const form = useForm<CreateAdjustmentInput>({
    resolver: zodResolver(createAdjustmentSchema),
    defaultValues: {
      referenceTransactionId: transaction?.id ?? "",
      transactionType: "reversal",
      amount: transaction ? -transaction.amount : 0,
      notes: "",
    },
  });

  useEffect(() => {
    if (transaction) {
      form.reset({
        referenceTransactionId: transaction.id,
        transactionType: "reversal",
        amount: -transaction.amount,
        notes: "",
      });
    }
  }, [transaction, form]);

  const transactionType = form.watch("transactionType");

  useEffect(() => {
    if (!transaction) return;
    if (transactionType === "reversal") {
      form.setValue("amount", -transaction.amount);
    }
  }, [transactionType, transaction, form]);

  async function onSubmit(values: CreateAdjustmentInput) {
    try {
      await createAdjustment.mutateAsync(values);
      toast.success("Correction recorded.");
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to record correction.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Correct transaction</DialogTitle>
          <DialogDescription>
            Confirmed transactions are never edited or deleted — this records a new, immutable correction
            referencing the original.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="transactionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correction type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="reversal">Full reversal</SelectItem>
                      <SelectItem value="adjustment">Partial adjustment</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    A reversal exactly offsets the original amount. An adjustment can be any nonzero amount.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      disabled={transactionType === "reversal"}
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
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason</FormLabel>
                  <FormControl>
                    <Input placeholder="Explain why this correction is needed" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit" isLoading={form.formState.isSubmitting}>
                Record correction
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

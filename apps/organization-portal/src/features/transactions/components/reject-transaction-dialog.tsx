import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { rejectTransactionSchema, type RejectTransactionInput } from "@stewardflow/shared";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  toast,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useRejectTransaction } from "../hooks";

export function RejectTransactionDialog({
  transactionId,
  open,
  onOpenChange,
}: {
  transactionId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { organization } = useCurrentOrganization();
  const rejectTransaction = useRejectTransaction(organization.id);

  const form = useForm<RejectTransactionInput>({
    resolver: zodResolver(rejectTransactionSchema),
    defaultValues: { rejectionReason: "" },
  });

  async function onSubmit(values: RejectTransactionInput) {
    if (!transactionId) return;
    try {
      await rejectTransaction.mutateAsync({ transactionId, rejectionReason: values.rejectionReason });
      toast.success("Transaction rejected.");
      form.reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reject transaction.");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) form.reset();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject transaction</DialogTitle>
          <DialogDescription>
            This transaction will never affect balances or campaign totals. Explain why it's being rejected.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="rejectionReason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Duplicate entry" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" variant="destructive" isLoading={form.formState.isSubmitting}>
                Reject
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

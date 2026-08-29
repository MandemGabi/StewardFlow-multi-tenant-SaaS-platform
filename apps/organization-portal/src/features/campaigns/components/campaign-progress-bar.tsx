function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

export function CampaignProgressBar({
  confirmedTotal,
  goalAmount,
  currency,
}: {
  confirmedTotal: number;
  goalAmount: number | null;
  currency: string;
}) {
  const percent = goalAmount ? Math.min(100, Math.round((confirmedTotal / goalAmount) * 100)) : null;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{formatMoney(confirmedTotal, currency)}</span>
        {goalAmount ? (
          <span className="text-muted-foreground">of {formatMoney(goalAmount, currency)}</span>
        ) : (
          <span className="text-muted-foreground">No goal set</span>
        )}
      </div>
      {percent !== null ? (
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
        </div>
      ) : null}
    </div>
  );
}

import { Skeleton } from "@stewardflow/ui";
import { useCampaignProgress } from "../hooks";
import { CampaignProgressBar } from "./campaign-progress-bar";

export function CampaignRowProgress({
  campaignId,
  goalAmount,
  currency,
}: {
  campaignId: string;
  goalAmount: number | null;
  currency: string;
}) {
  const progress = useCampaignProgress(campaignId);

  if (progress.isLoading) return <Skeleton className="h-8 w-40" />;

  return (
    <CampaignProgressBar
      confirmedTotal={progress.data?.confirmedTotal ?? 0}
      goalAmount={goalAmount}
      currency={currency}
    />
  );
}

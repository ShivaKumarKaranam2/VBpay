import { RedAlert } from '../components/RedAlert';

export function RedAlertScreen({
  savedAmount,
  strictMode,
  onCancel,
  onProceed,
}: {
  savedAmount: number;
  strictMode: boolean;
  onCancel: () => void;
  onProceed: (justification?: string) => void;
}) {
  return (
    <RedAlert
      savedAmount={savedAmount}
      strictMode={strictMode}
      onCancel={onCancel}
      onProceed={onProceed}
    />
  );
}

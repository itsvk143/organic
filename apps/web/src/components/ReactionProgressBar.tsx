export interface ReactionProgressBarProps {
  currentCardIndex: number;
  totalCards: number;
}

export function calculateReactionProgress(currentCardIndex: number, totalCards: number): number {
  if (totalCards <= 0) return 0;
  return Math.min(100, Math.max(0, ((currentCardIndex + 1) / totalCards) * 100));
}

export function ReactionProgressBar({
  currentCardIndex,
  totalCards,
}: ReactionProgressBarProps) {
  const progress = calculateReactionProgress(currentCardIndex, totalCards);

  return (
    <div
      className="reaction-progress-track"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      aria-label="Reaction learning progress"
    >
      <div
        className="reaction-progress-fill"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

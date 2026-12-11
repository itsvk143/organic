import { Bookmark, Info, Share2 } from 'lucide-react';

export interface ReactionCardHeaderProps {
  category: string;
  isBookmarked: boolean;
  onDetails: () => void;
  onBookmark: () => void;
  onShare: () => void;
}

export function ReactionCardHeader({
  category,
  isBookmarked,
  onDetails,
  onBookmark,
  onShare,
}: ReactionCardHeaderProps) {
  return (
    <div className="reaction-card-header" data-testid="reaction-card-header">
      <span className="reaction-category-badge" title={category}>
        {category}
      </span>

      <div className="reaction-header-actions">
        <button
          type="button"
          aria-label="View full details"
          onClick={onDetails}
        >
          <Info className="h-[19px] w-[19px]" />
        </button>

        <button
          type="button"
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark reaction'}
          aria-pressed={isBookmarked}
          className={isBookmarked ? 'bookmarked' : undefined}
          onClick={onBookmark}
        >
          <Bookmark
            className="h-[19px] w-[19px]"
            fill={isBookmarked ? 'currentColor' : 'none'}
          />
        </button>

        <button
          type="button"
          aria-label="Share reaction"
          onClick={onShare}
        >
          <Share2 className="h-[19px] w-[19px]" />
        </button>
      </div>
    </div>
  );
}

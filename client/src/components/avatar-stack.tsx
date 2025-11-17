import AvatarGroup from "@atlaskit/avatar-group";

interface AvatarStackProps {
  maxCount?: number;
  size?: "xsmall" | "small" | "medium" | "large" | "xlarge" | "xxlarge";
  appearance?: "grid" | "stack";
  isLoading?: boolean;
  showMoreLabel?: string;
  borderColor?: string;
  onAvatarClick?: (key: string, event?: React.MouseEvent) => void;
  onMoreClick?: (event?: React.MouseEvent) => void;
}

// Default avatar data - can be overridden by props in the future
const defaultAvatarData = [
  { key: "1", name: "Sarah Chen", src: "https://randomuser.me/api/portraits/women/15.jpg" },
  { key: "2", name: "Michael Rodriguez", src: "https://randomuser.me/api/portraits/men/28.jpg" },
  { key: "3", name: "Emily Thompson", src: "https://randomuser.me/api/portraits/women/73.jpg" },
  { key: "4", name: "David Kim", src: "https://randomuser.me/api/portraits/men/91.jpg" },
  { key: "5", name: "Jessica Martinez", src: "https://randomuser.me/api/portraits/women/8.jpg" },
  { key: "6", name: "Alex Johnson", src: "https://randomuser.me/api/portraits/men/54.jpg" },
  { key: "7", name: "Olivia Brown", src: "https://randomuser.me/api/portraits/women/62.jpg" },
];

export function AvatarStack({
  maxCount = 4,
  size = "small",
  appearance = "stack",
  isLoading = false,
  showMoreLabel,
  borderColor,
  onAvatarClick,
  onMoreClick,
}: AvatarStackProps) {
  return (
    <AvatarGroup
      appearance={appearance}
      data={defaultAvatarData}
      maxCount={maxCount}
      size={size}
      isLoading={isLoading}
      showMoreLabel={showMoreLabel}
      borderColor={borderColor}
      onAvatarClick={onAvatarClick}
      onMoreClick={onMoreClick}
    />
  );
}
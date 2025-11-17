// Helper functions for consistent space display across the application
import marketingAvatar from '../assets/space-avatars/marketing.png';
import facilitiesAvatar from '../assets/space-avatars/facilities.png';
import onlineOrderingAvatar from '../assets/space-avatars/online-ordering.png';

export const getSpaceColor = (spaceId: string): string => {
  switch(spaceId) {
    case 'marketing': return '%2336B37E'; // Green for marketing
    case 'facilities': return '%23FF5630'; // Red for facilities
    case 'online-ordering': return '%234C9AFF'; // Blue for software/online ordering
    default: return '%236554C0'; // Purple as default
  }
};

export const getSpaceEmoji = (spaceId: string): string => {
  switch(spaceId) {
    case 'marketing': return '📢'; // Megaphone for marketing
    case 'facilities': return '🏢'; // Building for facilities
    case 'online-ordering': return '🛒'; // Shopping cart for online ordering
    default: return '📁'; // Folder as default
  }
};

export const generateSpaceAvatar = (spaceId: string): string => {
  switch(spaceId) {
    case 'marketing': return marketingAvatar;
    case 'facilities': return facilitiesAvatar;
    case 'online-ordering': return onlineOrderingAvatar;
    default: {
      // Fallback to generated SVG if no custom avatar
      return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect fill='${getSpaceColor(spaceId)}' width='32' height='32'/%3E%3Ctext x='16' y='21' font-family='Arial' font-size='16' fill='white' text-anchor='middle'%3E${getSpaceEmoji(spaceId)}%3C/text%3E%3C/svg%3E`;
    }
  }
};
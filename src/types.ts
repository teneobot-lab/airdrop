export interface LinkItem {
  id: string;
  label: string;
  url: string;
}

export interface WalletItem {
  id: string;
  name: string;
  address: string;
}

export interface Profile {
  id: string;
  name: string;
  emoji: string;
  wallets: WalletItem[];
  links: LinkItem[]; // List of custom link chips
}

export interface DashboardStats {
  totalProfiles: number;
  totalWallets: number;
  totalLinks: number;
}

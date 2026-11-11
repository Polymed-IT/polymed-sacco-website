export interface NavItem {
  label: string;
  href: string;
}

export interface ProductCard {
  id: string;
  route: string;
  title: string;
  description: string;
  icon: string;
  badge?: string;
  interestRate?: string;
  features?: string[];
  category?: string;
}

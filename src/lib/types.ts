export type VariantOption = {
  id: string;
  name: string;
  priceDelta: number;
  isDefault: boolean;
};

export type VariantGroup = {
  id: string;
  name: string;
  required: boolean;
  options: VariantOption[];
};

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  image: string;
  isAvailable: boolean;
  isFeatured: boolean;
  stock: number;
  variantGroups: VariantGroup[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  order: number;
  menuItems: MenuItem[];
};

export type AddOn = {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
};

export type MenuResponse = {
  categories: Category[];
  addOns: AddOn[];
};

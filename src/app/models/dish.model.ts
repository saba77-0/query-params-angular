export interface Category {
  id: number;
  slug: string;
  nameEn: string;
  nameFr: string;
  sortOrder: number;
  dishCount: number;
}

export interface Dish {
  id: number;
  name: string;
  description: string;
  price: number;
  categorySlug: string;
  categoryName: string;
  imageFileName: string;
  imageUrl: string;
  slowImageUrl: string;
  isAvailable: boolean;
}


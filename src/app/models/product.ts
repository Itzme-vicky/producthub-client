export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  categoryId: number;
  categoryName: string;
}

export interface ProductSave {
  name: string;
  description: string | null;
  price: number;
  stock: number;
  categoryId: number;
}
export interface Product {
  id: number;
  name: string;
  supplier: string;
  unit: string;
  price: number;
  image: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface RecommendedProduct {
  name: string;
  price: number;
  quantity: number;
  total: number;
}
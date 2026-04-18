export interface ProductImage {
  url: string;
  name: string;
}

export interface ShopProduct {
  id: string;
  name: string;
  price: string;
  priceInCents: number;
  images: ProductImage[];
  description: string;
  category: string;
  availability: "In Stock" | "Out of Stock";
  isFeatured: boolean;
  occasionTags: string[];
  createdOn: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: string;
  quantity: number;
  priceInCents: number;
  image?: string;
}

export interface OrderFormData {
  productName: string;
  quantity: number;
  customerName: string;
  email: string;
  phone: string;
  deliveryLocation: string;
  preferredDate: string;
  preferredTime: string;
  specialInstructions: string;
  paymentMethod: "yoco" | "international" | "bank_transfer";
  amountDue: string;
}

export interface ProductsApiResponse {
  success: boolean;
  data: ShopProduct[];
  error?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

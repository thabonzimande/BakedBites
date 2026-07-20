/** Legacy form / API response shapes retained during migration. */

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
  data: import("@/lib/types/commerce").ShopProduct[];
  error?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

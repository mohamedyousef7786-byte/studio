import { Timestamp } from "firebase/firestore";

export interface Product {
  id: string;
  productCode: string;
  supplierName: string;
  description: string;
  quantity: number;
  price: number;
  minOrderQuantity: number;
}

export interface Transaction {
  id: string;
  productId: string;
  productDescription: string;
  type: 'addition' | 'removal';
  quantityChanged: number;
  timestamp: Timestamp;
  user: string; // User email or ID
  customerName?: string;
  customerContact?: string;
}

export type UserRole = "admin" | "customer";

export interface UserProfile {
    uid: string;
    email: string;
    role: UserRole;
    displayName?: string;
}

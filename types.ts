
export enum Role {
  EMPLOYEE = 'کارمند',
  ADMIN = 'مسئول تغذیه',
}

export interface User {
  id: number;
  name: string;
  role: Role;
  password?: string;
  avatarUrl?: string | null; // To store user's profile picture URL or base64
}

export interface FoodItem {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
}

export interface Order {
  id: number;
  userId: number;
  foodId: number;
  date: string; // YYYY-MM-DD
  feedback?: number; // 1-5 stars
}

export interface DailyMenu {
  date: string; // YYYY-MM-DD
  items: FoodItem[];
}

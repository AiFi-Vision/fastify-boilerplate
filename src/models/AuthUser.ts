// src/models/AuthUser.ts

export interface AuthUser {
  id: string;           // MongoDB _id as string
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatarUrl: string;
  dueDate?: string;
  babyGender?: "girl" | "boy" | "unknown";
  theme?: "light" | "pink" | "blue";
}

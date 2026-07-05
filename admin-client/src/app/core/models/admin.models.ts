export type UserRole = 'Customer' | 'Coach' | 'Admin';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type StatPeriod = 'daily' | 'weekly' | 'monthly';

export interface AdminStats {
  totalUsers: number;
  totalCoaches: number;
  totalCustomers: number;
  totalRevenue: number;
}

export interface RecentPayment {
  _id: string;
  userId?: { _id: string; fullName: string; email: string };
  coachId?: { _id: string; fullName: string; email: string };
  amount: number;
  status: PaymentStatus;
  createdAt: string;
}

export interface RecentUser {
  _id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AdminSummary {
  stats: AdminStats;
  recentActivity: {
    payments: RecentPayment[];
    users: RecentUser[];
  };
}

export interface User {
  _id: string;
  fullName: string;
  email: string;
  username: string;
  role: UserRole;
  phoneNumber?: string;
  isEmailVerified: boolean;
  isDeleted: boolean;
  isRestricted: boolean;
  restrictionReason?: string;
  coachId?: { _id: string; fullName: string; email: string };
  createdAt: string;
  updatedAt: string;
}

export interface Coach extends User {
  clientCount: number;
  totalRevenue: number;
  averageAdherence: number;
}

export interface Payment {
  _id: string;
  userId?: { _id: string; fullName: string; email: string };
  coachId?: { _id: string; fullName: string; email: string };
  amount: number;
  status: PaymentStatus;
  createdAt: string;
}

export interface PaginatedResult<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}

export interface PaymentsResult {
  payments: Payment[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface UpdateStatusPayload {
  isDeleted?: boolean;
  isRestricted?: boolean;
  restrictionReason?: string;
}

export interface RevenueDataPoint {
  period: string;
  revenue: number;
  transactions: number;
}

export interface GrowthDataPoint {
  period: string;
  customers: number;
  coaches: number;
  total: number;
}

export interface PostAuthor {
  _id: string;
  fullName: string | null;
  avatar: string | null;
  role: string | null;
  isPro: boolean;
}

export interface Post {
  _id: string;
  content: string;
  imageUrl?: string | null;
  likesCount: number;
  commentsCount: number;
  visibility: 'public' | 'private';
  createdAt: string;
  createdAtReadable?: string;
  author: PostAuthor;
}

export interface PostComment {
  _id: string;
  postId: string;
  content: string;
  createdAt: string;
  createdAtReadable?: string;
  author: {
    _id: string;
    fullName: string | null;
    avatar: string | null;
  };
}

export interface Plan {
  _id: string;
  title: string;
  goal?: string;
  plannedSessions?: number;
  startDate: string;
  endDate: string;
  status: string;
  isActive: boolean;
  customerId?: { _id: string; fullName: string; email: string; username: string };
  coachId?: { _id: string; fullName: string; email: string; username: string };
  createdAt: string;
}

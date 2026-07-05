import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  AdminSummary, User, Coach, PaginatedResult,
  PaymentsResult, UpdateStatusPayload, RevenueDataPoint,
  GrowthDataPoint, StatPeriod, Post, PostComment
} from '../models/admin.models';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private http = inject(HttpClient);
  private base = '/api/v1/admin';

  getSummary(): Observable<AdminSummary> {
    return this.http.get<ApiResponse<AdminSummary>>(`${this.base}/summary`)
      .pipe(map(r => r.data));
  }

  getUsers(params: { page?: number; limit?: number; role?: string; search?: string } = {}): Observable<PaginatedResult<User>> {
    const p = this.buildParams(params);
    return this.http.get<ApiResponse<PaginatedResult<User>>>(`${this.base}/users`, { params: p })
      .pipe(map(r => r.data));
  }

  getUserById(id: string): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.base}/users/${id}`)
      .pipe(map(r => r.data));
  }

  updateUserStatus(id: string, payload: UpdateStatusPayload): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`${this.base}/users/${id}/status`, payload)
      .pipe(map(r => r.data));
  }

  getCoaches(params: { page?: number; limit?: number; search?: string } = {}): Observable<PaginatedResult<Coach>> {
    const p = this.buildParams(params);
    return this.http.get<ApiResponse<PaginatedResult<Coach>>>(`${this.base}/coaches`, { params: p })
      .pipe(map(r => r.data));
  }

  getCoachById(id: string): Observable<Coach> {
    return this.http.get<ApiResponse<Coach>>(`${this.base}/coaches/${id}`)
      .pipe(map(r => r.data));
  }

  updateCoachStatus(id: string, payload: UpdateStatusPayload): Observable<Coach> {
    return this.http.patch<ApiResponse<Coach>>(`${this.base}/coaches/${id}/status`, payload)
      .pipe(map(r => r.data));
  }

  getPayments(params: { page?: number; limit?: number; status?: string } = {}): Observable<PaymentsResult> {
    const p = this.buildParams(params);
    return this.http.get<ApiResponse<PaymentsResult>>(`${this.base}/payments`, { params: p })
      .pipe(map(r => r.data));
  }

  getRevenueStats(period: StatPeriod = 'monthly'): Observable<RevenueDataPoint[]> {
    return this.http.get<ApiResponse<RevenueDataPoint[]>>(`${this.base}/revenue-stats`, { params: { period } })
      .pipe(map(r => r.data));
  }

  getUserGrowthStats(period: StatPeriod = 'monthly'): Observable<GrowthDataPoint[]> {
    return this.http.get<ApiResponse<GrowthDataPoint[]>>(`${this.base}/user-growth`, { params: { period } })
      .pipe(map(r => r.data));
  }

  // ── Community ───────────────────────────────────────────────────────────────

  getAllPosts(params: { page?: number; limit?: number; userSearch?: string; visibility?: string; search?: string } = {}): Observable<PaginatedResult<Post>> {
    const p = this.buildParams(params);
    return this.http.get<ApiResponse<PaginatedResult<Post>>>(`${this.base}/posts`, { params: p })
      .pipe(map(r => r.data));
  }

  getPostById(id: string): Observable<Post> {
    return this.http.get<ApiResponse<Post>>(`${this.base}/posts/${id}`)
      .pipe(map(r => r.data));
  }

  deletePost(id: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/posts/${id}`)
      .pipe(map(() => undefined));
  }

  getPostComments(postId: string, params: { page?: number; limit?: number } = {}): Observable<PaginatedResult<PostComment>> {
    const p = this.buildParams(params);
    return this.http.get<ApiResponse<PaginatedResult<PostComment>>>(`${this.base}/posts/${postId}/comments`, { params: p })
      .pipe(map(r => r.data));
  }

  deleteComment(id: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/comments/${id}`)
      .pipe(map(() => undefined));
  }

  getPlans(params: { page?: number; limit?: number; userId?: string } = {}): Observable<PaginatedResult<any>> {
    const p = this.buildParams(params);
    return this.http.get<ApiResponse<PaginatedResult<any>>>(`/api/v1/plans`, { params: p })
      .pipe(map(r => r.data));
  }

  deletePlan(id: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`/api/v1/plans/${id}`)
      .pipe(map(() => undefined));
  }

  private buildParams(obj: Record<string, unknown>): HttpParams {
    let params = new HttpParams();
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined && v !== null && v !== '') {
        params = params.set(k, String(v));
      }
    }
    return params;
  }
}

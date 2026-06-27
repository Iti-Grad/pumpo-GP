import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { io, Socket } from 'socket.io-client';
import { AuthStateService } from './auth-state.service';

export interface NotificationSender {
  _id: string;
  username: string;
  fullName?: string;
  avatar?: string;
}

export interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  senderId?: NotificationSender;
  metadata?: Record<string, unknown>;
}

@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {
  private readonly http        = inject(HttpClient);
  private readonly authState   = inject(AuthStateService);
  private socket: Socket | null = null;

  readonly notifications = signal<Notification[]>([]);
  readonly isLoading     = signal(false);
  readonly error         = signal<string | null>(null);
  readonly unreadCount   = computed(() => this.notifications().filter(n => !n.isRead).length);

  fetch(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.http.get<{ data: { docs: Notification[] } }>('/api/v1/notifications').subscribe({
      next: (res) => {
        this.notifications.set(res.data?.docs ?? []);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Failed to load notifications');
        this.isLoading.set(false);
      },
    });
  }

  markAsRead(id: string): void {
    this.http.patch(`/api/v1/notifications/${id}/read`, {}).subscribe({
      next: () => this.notifications.update(list =>
        list.map(n => n._id === id ? { ...n, isRead: true } : n)
      ),
    });
  }

  markAllAsRead(): void {
    this.http.patch('/api/v1/notifications/read-all', {}).subscribe({
      next: () => this.notifications.update(list =>
        list.map(n => ({ ...n, isRead: true }))
      ),
    });
  }

  connect(): void {
    if (this.socket?.connected) return;

    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
    }

    const token = this.authState.token();
    if (!token) return;

    this.socket = io(
      (window as any).__PUMPO_API_URL__ ?? 'http://localhost:8000',
      { auth: { token }, transports: ['websocket'] }
    );

    this.socket.on('notification_received', (notif: Notification) => {
      this.notifications.update(list => {
        if (list.some(n => n._id === notif._id)) return list;
        return [notif, ...list];
      });
    });

    this.socket.on('disconnect', () => {
      // socket object stays so connect() can safely check .connected next call
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}

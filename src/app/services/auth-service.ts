import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/auth';

const STORAGE_KEY = 'producthub.session';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private url = `${environment.apiUrl}/auth`;

  private session = signal<LoginResponse | null>(this.loadSession());

  readonly isLoggedIn = computed(() => this.session() !== null);
  readonly username = computed(() => this.session()?.username ?? '');
  readonly role = computed(() => this.session()?.role ?? '');
  readonly isAdmin = computed(() => this.session()?.role === 'Admin');

  get token(): string | null {
    return this.session()?.token ?? null;
  }

  login(request: LoginRequest) {
    return this.http
      .post<LoginResponse>(`${this.url}/login`, request)
      .pipe(tap(response => this.saveSession(response)));
  }

  logout() {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  hasValidSession(): boolean {
    const s = this.session();

    if (!s) return false;
    if (this.isExpired(s)) {
      this.clearSession();
      return false;
    }
    return true;
  }

  private isExpired(s: LoginResponse): boolean {
    return new Date(s.expiresAtUtc).getTime() <= Date.now();
  }

  private loadSession(): LoginResponse | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw) as LoginResponse;
      return this.isExpired(s) ? null : s;
    } catch {
      return null;
    }
  }

  private saveSession(s: LoginResponse) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {
      // storage can be blocked. The session still works until refresh.
    }
    this.session.set(s);
  }

  private clearSession() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    this.session.set(null);
  }
}
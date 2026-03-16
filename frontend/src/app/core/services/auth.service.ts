import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  register(data: any): Observable<any> {
    // US-001 : À implémenter
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  verifyEmail(token: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/verify-email/${token}`);
  }

  login(email: string, password: string, rememberMe = false): Observable<any> {
    // US-002 : À implémenter
    return this.http.post(`${this.apiUrl}/login`, { email, password, rememberMe });
  }

  forgotPassword(email: string): Observable<any> {
    // US-003 : À implémenter
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string): Observable<any> {
    // US-003 : À implémenter
    return this.http.post(`${this.apiUrl}/reset-password`, { token, newPassword });
  }

  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/change-password`, { currentPassword, newPassword });
  }

  updateProfile(userId: string, data: any): Observable<any> {
    return this.http.put(`${environment.apiUrl}/users/${userId}`, data);
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
  }

  getStoredUser(): any | null {
    const rawUser = localStorage.getItem('user') || sessionStorage.getItem('user');

    if (!rawUser) {
      return null;
    }

    try {
      return JSON.parse(rawUser);
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  logout(): void {
    // Nettoyer toutes les données de session et persistées
    localStorage.clear();
    sessionStorage.clear();
  }
}

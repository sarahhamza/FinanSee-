import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface InviteMemberRequest {
  email: string;
  firstName: string;
  lastName: string;
  tenantId: string;
  roleId: string;
}

export interface InviteMemberResponse {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  tenantName: string;
  roleName: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class InvitationService {
  private apiUrl = `${environment.apiUrl}/invitations`;

  constructor(private http: HttpClient) {}

  /**
   * Invite a member directly - creates account with password and adds to tenant
   */
  inviteMember(data: InviteMemberRequest): Observable<InviteMemberResponse> {
    return this.http.post<InviteMemberResponse>(`${this.apiUrl}/invite-member`, data);
  }

  /**
   * Get invitations for current user
   */
  getMyInvitations(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/my-invitations`);
  }
}

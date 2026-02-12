import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Testimonial {
  id: number;
  author_name: string;
  author_role: string;
  organization: string;
  quote: string;
  avatar_url: string;
  rating: number;
  is_featured: boolean;
  published: boolean;
}

export interface ContactForm {
  name: string;
  contact: string;
  role: string;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  // public backendUrl = 'http://localhost:8081';
  public backendUrl = 'https://api.staredge.my.id';
  public apiUrl = `${this.backendUrl}/api/v1`;

  constructor(private http: HttpClient) {}

  submitContact(data: ContactForm): Observable<any> {
    return this.http.post(`${this.apiUrl}/contact`, data);
  }

  getTestimonials(): Observable<{ data: Testimonial[] }> {
    return this.http.get<{ data: Testimonial[] }>(`${this.apiUrl}/testimonials`);
  }

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, credentials);
  }

  logout(): void {
    localStorage.removeItem('admin_token');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('admin_token');
  }

  addTestimonial(data: any): Observable<any> {
    const headers = { Authorization: localStorage.getItem('admin_token') || '' };
    return this.http.post(`${this.apiUrl}/admin/testimonials`, data, { headers });
  }

  deleteTestimonial(id: number): Observable<any> {
    const headers = { Authorization: localStorage.getItem('admin_token') || '' };
    return this.http.delete(`${this.apiUrl}/admin/testimonials/${id}`, { headers });
  }

  getGallery(type?: string): Observable<{ data: any[] }> {
    let url = `${this.apiUrl}/gallery`;
    if (type) {
      url += `?type=${type}`;
    }
    return this.http.get<{ data: any[] }>(url);
  }

  addGalleryItem(data: FormData): Observable<any> {
    const headers = { Authorization: localStorage.getItem('admin_token') || '' };
    return this.http.post(`${this.apiUrl}/admin/gallery`, data, { headers });
  }

  deleteGalleryItem(id: number): Observable<any> {
    const headers = { Authorization: localStorage.getItem('admin_token') || '' };
    return this.http.delete(`${this.apiUrl}/admin/gallery/${id}`, { headers });
  }

  getContacts(): Observable<{ data: any[] }> {
    const headers = { Authorization: localStorage.getItem('admin_token') || '' };
    return this.http.get<{ data: any[] }>(`${this.apiUrl}/admin/contacts`, { headers });
  }

  deleteContact(id: number): Observable<any> {
    const headers = { Authorization: localStorage.getItem('admin_token') || '' };
    return this.http.delete(`${this.apiUrl}/admin/contacts/${id}`, { headers });
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Campus, CreateCampusDto } from '../models/campus.model';

@Injectable({
  providedIn: 'root',
})
export class CampusService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/campuses`;

  getAll(): Observable<Campus[]> {
    return this.http.get<Campus[]>(this.apiUrl);
  }

  getById(id: string): Observable<Campus> {
    return this.http.get<Campus>(`${this.apiUrl}/${id}`);
  }

  create(campus: CreateCampusDto): Observable<Campus> {
    return this.http.post<Campus>(this.apiUrl, campus);
  }

  update(id: string, campus: Partial<CreateCampusDto>): Observable<Campus> {
    return this.http.patch<Campus>(`${this.apiUrl}/${id}`, campus);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

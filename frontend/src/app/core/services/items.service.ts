import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Item,
  CreateItemDto,
  UpdateItemDto,
  ClaimItemDto,
  ItemsFilter,
} from '../models/item.model';

@Injectable({
  providedIn: 'root',
})
export class ItemsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/items`;

  getAll(filter?: ItemsFilter): Observable<Item[]> {
    let params = new HttpParams();

    if (filter?.campusId) {
      params = params.set('campusId', filter.campusId);
    }

    if (filter?.status) {
      params = params.set('status', filter.status);
    }

    return this.http.get<Item[]>(this.apiUrl, { params });
  }

  getById(id: string): Observable<Item> {
    return this.http.get<Item>(`${this.apiUrl}/${id}`);
  }

  create(item: CreateItemDto, images?: File[]): Observable<Item> {
    const formData = new FormData();

    // Append item data
    Object.keys(item).forEach((key) => {
      const value = item[key as keyof CreateItemDto];
      if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });

    // Append images
    if (images && images.length > 0) {
      images.forEach((file) => {
        formData.append('images', file, file.name);
      });
    }

    return this.http.post<Item>(this.apiUrl, formData);
  }

  update(id: string, item: UpdateItemDto): Observable<Item> {
    return this.http.patch<Item>(`${this.apiUrl}/${id}`, item);
  }

  claim(id: string, claimData: ClaimItemDto): Observable<Item> {
    return this.http.post<Item>(`${this.apiUrl}/${id}/claim`, claimData);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

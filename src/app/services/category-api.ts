import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Service } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Category } from '../models/category';

@Injectable({
    providedIn:'root',
})
export class CategoryApi {
    private http=inject(HttpClient);
    private url=`${environment.apiUrl}/categories`;

    getAll(){
        return this.http.get<Category[]>(this.url);
    }
}

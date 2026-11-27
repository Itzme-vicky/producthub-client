import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environment.development";
import { Product, ProductSave } from "../models/product";


@Injectable({
    providedIn:'root'
})

export class ProductApi {

    private http=inject(HttpClient);
    private url=`${environment.apiUrl}/products`;

    getAll(){
        return this.http.get<Product[]>(this.url);
    }

    getById(id:number){
        return this.http.get<Product>(`${this.url}/${id}`);
    }

    create(product:ProductSave){
        return this.http.post<Product>(this.url,product);
    }

    update(id:number ,product:ProductSave){
        return this.http.put<void>(`${this.url}/${id}`,product);
    }

    remove(id:number){
        return this.http.delete<void>(`${this.url}/${id}`);
    }
}

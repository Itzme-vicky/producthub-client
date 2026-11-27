import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductApi } from '../../services/product-api';
import { Product } from '../../models/product';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth-service';

@Component({
  imports: [RouterLink,CurrencyPipe],
  selector: 'app-product-list',
  styleUrl: './product-list.css',
  templateUrl: './product-list.html',
})
export class ProductList implements OnInit {
  auth=inject(AuthService);
  private api=inject(ProductApi);

  products=signal<Product[]>([]);
  loading=signal(false);
  error=signal('');

  ngOnInit() {
    this.load();
  }
  load(){
    this.loading.set(true);
    this.error.set('');

    this.api.getAll().subscribe({
      next:data=>{
        this.products.set(data);
        this.loading.set(false);
      },
      error:(err:HttpErrorResponse)=>{
        this.error.set(err.error?.title ?? 'Could not load products. Is the API running?');
      this.loading.set(false);
      },
    });
  }


  deleteProduct(product:Product){
    if(!confirm(`Delete "${product.name}"`)) return;

    this.api.remove(product.id).subscribe({
      next:()=>this.products.update(list=>list.filter(p=>p.id!==product.id)),
      error: (err: HttpErrorResponse) =>
      this.error.set(err.error?.title ?? 'Could not delete the product.'),
    });
  }
}

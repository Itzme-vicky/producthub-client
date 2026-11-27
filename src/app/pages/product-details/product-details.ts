import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductApi } from '../../services/product-api';
import { Product } from '../../models/product';
import { AuthService } from '../../services/auth-service';

@Component({
  imports: [CurrencyPipe,RouterLink],
  selector: 'app-product-details',
  styleUrl: './product-details.css',
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit{

  private route=inject(ActivatedRoute);
  private router=inject(Router);
  private api=inject(ProductApi);
  auth=inject(AuthService);

  product=signal<Product|null>(null);
  loading=signal(true);
  error=signal('');


  ngOnInit(){
        this.loading.set(false);
        const id=Number(this.route.snapshot.paramMap.get('id'));

    if(!id){
      this.router.navigate(['/products']);
      return;
    }

    this.api.getById(id).subscribe({
      next:p=>{
        this.product.set(p);
        this.loading.set(false);
      },
      error:err=>{
        this.error.set(err.status===404?'Product not found.' : 'Could not load the product.');
        this.loading.set(false);
      },
    });
  }
  goBack(){
    this.router.navigate(['/products']);
  }


}

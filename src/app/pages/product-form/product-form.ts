import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductApi } from '../../services/product-api';
import { CategoryApi } from '../../services/category-api';
import { Category } from '../../models/category';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductSave } from '../../models/product';
import { Observable } from 'rxjs';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { HasUnsavedChanges } from '../../guards/unsaved-changes.guard';

const notBlank: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && control.value.trim() === '' ? { blank: true } : null;

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-product-form',
  styleUrl: './product-form.css',
  templateUrl: './product-form.html',
})
export class ProductForm implements OnInit ,HasUnsavedChanges{
  private fb=inject(FormBuilder);
  private route=inject(ActivatedRoute);
  private router=inject(Router);
  private productApi=inject(ProductApi);
  private categoryApi=inject(CategoryApi);
  private saved = false;

  categories =signal<Category[]>([]);
  productId=signal<number|null>(null);
  isEdit=computed(()=>this.productId()!==null);
  loading=signal(false);
  saving=signal(false);
  error=signal('');

  form=this.fb.nonNullable.group({
    name: ['', [Validators.required, notBlank, Validators.maxLength(150)]],
    description:['',[Validators.maxLength(500)]],
    price:[0,[Validators.required,Validators.min(0.01)]],
    stock:[0,[Validators.required,Validators.min(0)]],
    categoryId:[0,[Validators.required,Validators.min(1)]],
    });

    ngOnInit() {
      this.categoryApi.getAll().subscribe({
        next:data=>this.categories.set(data),
        error:()=>this.error.set('Could not load categories.'),
      });

      const idParam=this.route.snapshot.paramMap.get('id');
      if(!idParam)return;

      const id=Number(idParam);
      if(!id){
        this.router.navigate(['/product']);
        return;
      }

      this.productId.set(id);
      this.loading.set(true);

      this.productApi.getById(id).subscribe({
        next:p=>{
          this.form.patchValue({
            name:p.name,
            description:p.description??'',
            price:p.price,
            stock:p.stock,
            categoryId:p.categoryId,

          });

          this.loading.set(false);
        },
        error:(err:HttpErrorResponse)=>{
          this.error.set(err.error?.title ?? 'Could not load the product.');
          this.loading.set(false);
        }
      });

    }

    save(){
      if (this.form.invalid){
        this.form.markAsTouched();
        return;
      }

      const v=this.form.getRawValue();
      const body:ProductSave={
        name:v.name.trim(),
        description:v.description.trim()|| null,
        price:v.price,
        stock:v.stock,
        categoryId:v.categoryId,
      };

      this.saving.set(true);
      this.error.set('');

      const id =this.productId();
      const request$:Observable<unknown>=
      id===null?this.productApi.create(body):this.productApi.update(id,body);

     request$.subscribe({
      next: () => {
      this.saved = true;
      this.router.navigate(['/products']);
      },
      error: (err: HttpErrorResponse) => {
      this.error.set(err.error?.title ?? 'Could not save the product.');
      this.saving.set(false);
      },
      });

    }
    cancel() {
    this.router.navigate(['/products']);
    }
    hasUnsavedChanges(): boolean {
    return this.form.dirty && !this.saved;
  }
  


}

import { Routes } from '@angular/router';
import { ProductList } from './pages/product-list/product-list';
import { ProductDetails } from './pages/product-details/product-details';
import { NotFound } from './pages/not-found/not-found';
import { ProductForm } from './pages/product-form/product-form';
import { Login } from './pages/login/login';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { unsavedChangesGuard } from './guards/unsaved-changes.guard';

export const routes: Routes = [
    {path:'',redirectTo:'products',pathMatch:'full'},
    {path:'login',component:Login},
    {path:'products',component:ProductList,canActivate:[authGuard]},
    {
        path:'products/new',
        component:ProductForm,
        canActivate:[authGuard,adminGuard],
        canDeactivate:[unsavedChangesGuard],
    },
    {
        path:'products/:id/edit',
        component:ProductForm,
        canActivate:[authGuard,adminGuard],
        canDeactivate:[unsavedChangesGuard],
    },
    {path:'products/:id',component:ProductDetails,canActivate:[authGuard]},
    {path:'**',component:NotFound},
];

import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthService } from "../services/auth-service";
import { environment } from "../../environments/environment.development";
import { catchError, throwError } from "rxjs";


export const authInterceptor:HttpInterceptorFn=(req,next)=>{
    const auth=inject(AuthService);
    const token=auth.token;


    const isApiCall=req.url.startsWith(environment.apiUrl);
    const isLoginCall=req.url.endsWith('/auth/login');

    const request=
    token && isApiCall && !isLoginCall
    ?req.clone({setHeaders:{Authorization:`Bearer ${token}`}}):req;


    return next(request).pipe(
        catchError((err:HttpErrorResponse)=>{
            if(err.status===401 && !isLoginCall){
                auth.logout();
            }
            return throwError(()=>err);
        })
    );
};
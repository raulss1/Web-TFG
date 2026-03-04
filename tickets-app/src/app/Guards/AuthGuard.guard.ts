import { Injectable } from "@angular/core";
import { Router, CanActivate } from "@angular/router";
import { HttpService } from "../Services/Http/http-service";
import Swal from "sweetalert2";
import { Observable, of, from } from "rxjs";
import { map, switchMap } from "rxjs/operators";

@Injectable({
    providedIn: 'root'
})

export class AuthGuard implements CanActivate{

    constructor(private router: Router, private http: HttpService){}

    canActivate(): Observable<boolean> {
    console.log("AuthGuard: Comprobando sesión...");
    // Llamamos a la función de verificación
    return this.http.verify_session().pipe(
      switchMap(isLoggedIn => {
        console.log("AuthGuard: Sesión verificada, isLoggedIn =", isLoggedIn);
        if (isLoggedIn) {
          return of(true);
        } else {
          // Si no está logueado, mostramos la alerta y esperamos a la respuesta
          return from(Swal.fire({
                title: 'No se puede realizar esta acción',
                text: "Inicia sesión primero antes de hacer esta acción",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Iniciar sesión',
                cancelButtonText: 'Registrate',
                allowOutsideClick: false // Obligamos a elegir una opción
            })).pipe(
              map((result) => {
                if(result.isConfirmed){
                    this.router.navigate(['/login']); // Lo echamos al login
                }
                else{
                    this.router.navigate(['/register']); // Lo echamos al registro
                }
                return false;
              })
            );
        }
      })
    );
  }
}
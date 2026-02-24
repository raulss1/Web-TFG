import { Injectable } from "@angular/core";
import { Router, CanActivate } from "@angular/router";
import { HttpService } from "../Services/Http/http-service";
import Swal from "sweetalert2";
import { Observable, tap } from "rxjs";

@Injectable({
    providedIn: 'root'
})

export class AuthGuard implements CanActivate{

    constructor(private router: Router, private http: HttpService){}

    canActivate(): Observable<boolean> {
    // Llamamos a la función de verificación
    return this.http.verify_session().pipe(
      tap(isLoggedIn => {
        // El 'tap' nos permite ejecutar código secundario sin alterar el resultado
        if (!isLoggedIn) {
          Swal.fire({
                title: 'No se puede realizar esta acción',
                text: "Inicia sesión primero antes de hacer esta acción",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Iniciar sesión',
                cancelButtonText: 'Registrate'
            }).then((result) => {
                if(result.isConfirmed){
                    this.router.navigate(['/login']); // Lo echamos al login
                }
                else{
                    this.router.navigate(['/register']); // Lo echamos al login
                }
            });     
        }
      })
    );
  }
}
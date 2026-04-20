import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpService } from '../../Services/Http/http-service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SocialAuthService, SocialUser, GoogleSigninButtonModule } from '@abacritt/angularx-social-login';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, GoogleSigninButtonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginPage implements OnInit {

  username = '';
  password = '';
  
  // Variable para controlar el mensaje de error en la vista
  errorMessage: string = '';

  constructor(private http: HttpService, private router: Router, private authService: SocialAuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.authService.authState.subscribe((user: SocialUser) => {
      if (user) {
        this.errorMessage = ''; // Limpiamos errores previos
        this.http.google_login(user.idToken!).subscribe({
          next: (res) => {
            console.log("¡Login en Django exitoso!", res);
            this.router.navigate(['']); 
          },
          error: (err) => {
            console.warn("Django devolvió un error, verificando si la sesión se creó de todos modos...", err);
            
            this.http.verify_session().subscribe(isLoggedIn => {
              if (isLoggedIn) {
                console.log("Sesión confirmada a pesar del error previo.");
                this.router.navigate(['']);
              } else {
                console.error("Login fallido:", err);
                // Asignamos el error en vez de usar alert()
                this.errorMessage = 'Hubo un problema de conexión con Google o el servidor.';
              }
            });
          }
        });
      }
    });
  }

  onLogin() {
    this.errorMessage = ''; // Limpiamos el error al intentar de nuevo

    this.http.login(this.username, this.password).subscribe({
      next: (res) => {
        this.router.navigate([''])
      },
      error: (err) => {
        const errorArray = err.error?.non_field_errors;
        const backendMessage = (errorArray && errorArray.length > 0) ? errorArray[0] : "";

        if (err.status === 0) {
          // Handle network/CORS issues first
          this.errorMessage = 'No hay conexión con el servidor. Revisa tu internet.';
        } 
        else if (typeof backendMessage === 'string') {
          if (backendMessage.includes("Invalid credentials.")) {
            this.errorMessage = "Usuario o contraseña incorrecta";
          } 
          else if (backendMessage.includes("E-mail is not verified.")) {
            this.errorMessage = "Email no verificado";
          } 
          else {
            this.errorMessage = 'Ha ocurrido un error inesperado.';
          }
        } 
        else {
          this.errorMessage = 'Ha ocurrido un error inesperado.';
        }
        this.cdr.detectChanges();
      }
    })
  }
}
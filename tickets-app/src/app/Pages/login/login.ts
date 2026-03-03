import { Component, OnInit } from '@angular/core';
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

  constructor(private http: HttpService, private router: Router, private authService: SocialAuthService) {}

  ngOnInit() {
    // Escuchamos el estado de autenticación. 
    // Esto NO hace login solo, solo prepara al componente para reaccionar 
    // cuando el usuario interactúe con el botón de Google.
    this.authService.authState.subscribe((user: SocialUser) => {
      if (user) {
        this.http.google_login(user.idToken!).subscribe({
          next: (res) => {
            console.log("¡Login en Django exitoso!", res);
            this.router.navigate(['']); 
          },
          error: (err) => {
            console.warn("Django devolvió un error, verificando si la sesión se creó de todos modos...", err);
            
            // Si hay un error 500, a veces Django ha creado la sesión pero falló la respuesta JSON.
            // Verificamos si realmente estamos logueados.
            this.http.verify_session().subscribe(isLoggedIn => {
              if (isLoggedIn) {
                console.log("Sesión confirmada a pesar del error previo.");
                this.router.navigate(['']);
              } else {
                console.error("Login fallido:", err);
                alert('Hubo un problema al conectar con el servidor.');
              }
            });
          }
        });
      }
    });
  }

  onLogin() {
    this.http.login(this.username, this.password).subscribe({
      next: (res) => {
        this.router.navigate([''])
      },
      error: (err) => {
        alert('Usuario o contraseña incorrectos');
      }
    })
  }
}

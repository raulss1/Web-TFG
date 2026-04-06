import { Component, NgZone, ChangeDetectorRef } from '@angular/core';
import { HttpService } from '../../Services/Http/http-service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class RegisterPage {

  email = '';
  username = '';
  password1 = '';
  password2 = '';
  firstName = '';
  lastName = '';

  registroExitoso: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private http: HttpService,
    private router: Router,
    private zone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  onRegister() {
    this.errorMessage = '';

    if (this.password1 !== this.password2) {
      this.errorMessage = 'Las contraseñas no coinciden.';
      return;
    }

    this.isLoading = true;

    // Envolvemos la suscripción entera en zone.run() para garantizar
    // que Angular detecte todos los cambios desde el primer momento
    this.zone.run(() => {
      this.http.register(
        this.username,
        this.password1,
        this.password2,
        this.email,
        this.firstName,
        this.lastName
      ).subscribe({
        next: (res) => {
          this.isLoading = false;
          this.registroExitoso = true;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isLoading = false;

          if (err.status === 400) {
            const serverError = err.error;
            if (serverError && typeof serverError === 'object') {
              const firstKey = Object.keys(serverError)[0];
              this.errorMessage = serverError[firstKey][0] || 'Revisa los datos introducidos.';
            } else {
              this.errorMessage = 'Los datos introducidos no son válidos o el usuario/email ya existe.';
            }
          } else if (err.status === 0) {
            this.errorMessage = 'No hay conexión con el servidor.';
          } else {
            this.errorMessage = 'Ha ocurrido un error al intentar crear la cuenta.';
          }

          this.cdr.detectChanges();
        }
      });
    });
  }
}
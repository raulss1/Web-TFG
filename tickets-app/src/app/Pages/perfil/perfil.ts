import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpService } from '../../Services/Http/http-service';
import { CommonModule } from '@angular/common';
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { UserData } from '../../Models/interfaces';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SocialAuthService } from '@abacritt/angularx-social-login';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-perfil',
  imports: [CommonModule, MenuComponent, HeaderComponent, FormsModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class PerfilPage implements OnInit {

  userData: UserData = { id: 0, first_name: '', last_name: '', email: '', username: '', } as any;
  isLoading: boolean = true;

  constructor(private http: HttpService, private cdr: ChangeDetectorRef, private route: Router, private authService: SocialAuthService){}

  ngOnInit() {
    this.getUserInfo();
  }

  getUserInfo(){
    this.http.getUserInfo().subscribe({
      next: (res) => {
        console.log(res);
        this.userData = res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.isLoading = false;
      }
    })
  }

  onPhotoSelected(event: any) {
    // 1. Extraemos el archivo real (no el texto del nombre)
    const file: File = event.target.files[0];

    if (file) {

      const formData = new FormData();
      formData.append('image', file);

      this.http.update_profile_picture(formData).subscribe({
        next: (res) => {
          console.log("Imagen subida");

          if (this.userData && this.userData.profile) {
              this.userData.profile.image = res.nueva_url;
          }

          this.cdr.detectChanges();
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.message || err,
          });
        }
      })
    }
  }

  updateInfo(){
    this.http.update_profile_info(this.userData.username, this.userData.first_name, this.userData.last_name).subscribe({
      next: (res: any) => {
        Swal.fire({
        title: 'Guardando',
        text: "Guardado con éxito",
        icon: 'success',
        })
      },
      error: (err: any) => {
        console.error("Error al actualizar:", err);
        Swal.fire({
        title: 'Guardando',
        text: "Guardado fallido",
        icon: 'error',
        })
      }
    })
  }

  onLogout(){
    this.http.logout().subscribe({
      next: (res) => {
        console.log("Cierre de sesión completado")
        this.authService.signOut().catch(() => {
          // Si no hay sesión de Google activa, fallará pero no importa
        }).finally(() => {
          this.route.navigate(['/login']);
        });
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo cerrar sesión',
        });
        this.route.navigate(['/login'])
      }
    })
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core'; // Añadido OnInit
import { HttpService } from '../../Services/Http/http-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true, // Si usas imports, suele requerir standalone: true
  imports: [CommonModule, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class HeaderComponent implements OnInit {

  userName: string = ''; 
  isSuperUser: boolean = false; 
  roleRequest: number = 0;

  logoPicture = "assets/img/Icono.png";
  profilePicture: string | null = null;

  constructor(private httpService: HttpService, private router: Router) { }

  ngOnInit() {
    this.httpService.currentUser$.subscribe(usuario => {
      this.userName = usuario ? usuario.username : '';
    });

    this.httpService.getUserInfo().subscribe({
      next: (res) => {
        this.isSuperUser = String(res.is_superuser).toLowerCase() === 'true';
        
        // Si es superusuario, le decimos al servicio que traiga el número inicial
        if (this.isSuperUser) {
          this.httpService.actualizarConteoBuzon();
        }
      }
    });

    // ¡LA MAGIA REACTIVA! 
    // Nos suscribimos al canal de radio. Siempre que el servicio actualice el número, 
    // esta variable cambiará automáticamente sin importar en qué vista estés.
    this.httpService.notificacionesBuzon$.subscribe(conteo => {
      this.roleRequest = conteo;
    });
  }

  abrirBuzon() {
    // 3. Como ahora es un booleano real, el IF se vuelve súper limpio
    if (this.isSuperUser) {
      // Si es admin, va a la vista de solicitudes (path: 'request')
      this.router.navigate(['/request']); 
    } else {
      // Si es usuario normal, va a ver sus respuestas (path: 'mis-respuestas')
      this.router.navigate(['/mis-respuestas']); 
    }
  }

}
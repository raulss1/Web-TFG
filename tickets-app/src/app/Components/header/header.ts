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
  // 1. Lo cambiamos a booleano y lo inicializamos por defecto en falso por seguridad
  isSuperUser: boolean = false; 

  logoPicture = "assets/img/Icono.png";
  profilePicture: string | null = null;

  constructor(private httpService: HttpService, private router: Router) { }

  ngOnInit() {
    this.httpService.currentUser$.subscribe(usuario => {
      if (usuario) {
        this.userName = usuario.username;
      } else {
        this.userName = '';
      }
    });

    this.httpService.getUserInfo().subscribe({
      next: (res) => {
        this.isSuperUser = String(res.is_superuser).toLowerCase() === 'true';
        
        console.log("¿Soy superusuario?", this.isSuperUser);
      },
      error: (err) => {
        console.error("Error obteniendo info del usuario", err);
      }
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
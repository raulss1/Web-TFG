import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core'; 
import { HttpService } from '../../Services/Http/http-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true, 
  imports: [CommonModule, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class HeaderComponent implements OnInit, OnDestroy {

  userName: string = ''; 
  isSuperUser: boolean = false; 
  roleRequest: number = 0;
  private pollingInterval: any;

  logoPicture = "assets/img/Icono.png";
  profilePicture: string | null = null;

  constructor(private httpService: HttpService, private router: Router, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.httpService.currentUser$.subscribe(usuario => {
      if (usuario) {
        this.userName = usuario.username;
        this.profilePicture = usuario.profile?.image || null;
      } else {
        this.userName = '';
        this.profilePicture = null;
      }
      this.cdr.detectChanges();
    });

    this.httpService.getUserInfo().subscribe({
      next: (res) => {
        this.isSuperUser = String(res.is_superuser).toLowerCase() === 'true';

        // Iniciamos el polling dependiendo del rol
        this.iniciarPolling();
      }
    });

    // Suscripción al canal de notificaciones (admin o usuario)
    this.httpService.notificacionesBuzon$.subscribe(conteo => {
      if (this.isSuperUser) this.roleRequest = conteo;
    });

    this.httpService.respuestasUsuario$.subscribe(lista => {
      if (!this.isSuperUser) {
        // Contamos solo las que NO están pendientes
        this.roleRequest = lista.filter((r: any) => r.status !== 'pending').length;
      }
    });
  }

  ngOnDestroy() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
  }

  private iniciarPolling() {
    // Primera ejecución inmediata
    this.ejecutarConsulta();

    // Luego cada 30 segundos (30000 ms)
    this.pollingInterval = setInterval(() => {
      this.ejecutarConsulta();
    }, 30000);
  }

  private ejecutarConsulta() {
    if (this.isSuperUser) {
      this.httpService.actualizarConteoBuzon();
    } else {
      this.httpService.actualizarRespuestasUsuario();
    }
  }

  abrirBuzon() {
    if (this.isSuperUser) {
      this.router.navigate(['/request']); 
    } else {
      this.router.navigate(['/mis-respuestas']); 
    }
  }

}
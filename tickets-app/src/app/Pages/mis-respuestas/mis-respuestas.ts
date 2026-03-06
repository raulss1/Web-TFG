import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../../Components/header/header';
import { MenuComponent } from '../../Components/menu/menu';
import { HttpService } from '../../Services/Http/http-service';

@Component({
  selector: 'app-mis-respuestas',
  standalone: true,
  imports: [CommonModule, HeaderComponent, MenuComponent],
  templateUrl: './mis-respuestas.html',
  styleUrl: './mis-respuestas.css',
})
export class MisRespuestasPage implements OnInit {

  respuestas: any[] = [];
  invitaciones: any[] = [];

  constructor(private http: HttpService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    // Nos suscribimos al mismo canal de radio que el header
    // Como el header ya está haciendo polling, esta lista se actualizará sola
    this.http.respuestasUsuario$.subscribe(lista => {
      this.respuestas = lista;
    });

    console.log(this.respuestas)

    // Si entramos directamente a la página y el header aún no ha cargado los datos
    this.http.actualizarRespuestasUsuario();

    this.cargarInvitaciones();
  }

  cargarInvitaciones() {
    this.http.get_user_invitations().subscribe({
      next: (res: any) => {
        this.invitaciones = res;
        this.cdr.detectChanges();
        console.log(this.invitaciones)
      },
      error: (err) => {console.error("Error cargando invitaciones", err)}
    });
  }

  // Métodos para los botones
  aceptarInvitacion(id: number) {
    if (confirm("¿Seguro que quieres unirte a este grupo?")) {
      // Pasa un objeto con el ID
      this.http.accept_group_invitation(id).subscribe({
        next: (res) => {
          alert("¡Te has unido al grupo con éxito!");
          this.cargarInvitaciones(); // Recargamos para que desaparezca la invitación
        },
        error: (err) => alert("Error al aceptar la invitación.")
      });
    }
  }

  rechazarInvitacion(id: number) {
    if (confirm("¿Quieres rechazar esta invitación?")) {
      this.http.reject_group_invitation(id).subscribe({
        next: (res) => {
          alert("Invitación rechazada.");
          this.cargarInvitaciones(); // Recargamos
        },
        error: (err) => alert("Error al rechazar la invitación.")
      });
    }
  }
}
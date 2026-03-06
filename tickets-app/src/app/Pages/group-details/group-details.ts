import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { HttpService } from '../../Services/Http/http-service';

@Component({
  selector: 'app-group-details',
  imports: [CommonModule, MenuComponent, HeaderComponent, RouterLink],
  templateUrl: './group-details.html',
  styleUrl: './group-details.css',
})
export class GroupDetailsPage {

  uuid: string = '';
  grupo: any = null;
  isLoading: boolean = true;

  constructor(
    private route: ActivatedRoute, 
    private http: HttpService, 
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Leemos el ID que viene en la URL
    this.uuid = this.route.snapshot.paramMap.get('group_uuid')!;
    this.cargarDetallesGrupo();
  }

  cargarDetallesGrupo() {
    this.isLoading = true;
    
    // Llama al nuevo endpoint de Django que acabamos de crear
    this.http.get_group_details(this.uuid).subscribe({
      next: (res: any) => {
        this.grupo = res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error("Error al cargar el grupo", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  invitarMiembro() {
    // Ahora pedimos el Email o el Username (según lo que configuraste en Django)
    const emailInput = prompt('Introduce el EMAIL del usuario que quieres invitar al grupo:');
    
    // Comprobamos que no esté vacío
    if (emailInput && emailInput.trim() !== '') {

      this.http.invite_member(this.uuid, emailInput.trim()).subscribe({
        next: (res) => {
          alert("¡Invitación enviada con éxito!");
        },
        error: (err) => {
          // Extraemos el error personalizado de Django, o ponemos uno genérico si falla otra cosa
          const mensajeError = err.error?.error || "Error al invitar al usuario. Comprueba tu conexión.";
          alert(mensajeError);
          console.error(err);
        }
      });
    }
  }
}

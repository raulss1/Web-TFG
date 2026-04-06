import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { HttpService } from '../../Services/Http/http-service'; 
import { UserData } from '../../Models/interfaces';
import Swal from "sweetalert2";
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-grupos',
  standalone: true,
  imports: [CommonModule, FormsModule, MenuComponent, HeaderComponent, RouterLink],
  templateUrl: './groups.html',
  styleUrls: ['./groups.css']
})
export class GroupsPage implements OnInit {
  
  // 1. Dividimos los arrays
  gruposSupervisados: any[] = [];
  gruposUnidos: any[] = [];
  isLoading: boolean = true;
  user: UserData | null = null;
  mostrarModalGrupo: boolean = false;
  nombreNuevoGrupo: string = '';


  constructor(private http: HttpService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarGrupos();
    this.http.getUserInfo().subscribe({
      next: (res) => {
        this.user = res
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

  cargarGrupos() {
    this.isLoading = true;
    
    this.http.get_user_groups().subscribe({
      next: (res: any) => {
        // 2. Asignamos los datos a sus respectivas listas basándonos en la respuesta de Django
        this.gruposSupervisados = res.supervised || [];
        this.gruposUnidos = res.joined || [];
        
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err:any) => {
        console.error("Error al cargar los grupos", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  abrirModalGrupo() {
    this.nombreNuevoGrupo = '';
    this.mostrarModalGrupo = true;
  }

  cerrarModalGrupo() {
    this.mostrarModalGrupo = false;
  }

  confirmarCreacionGrupo() {
    if (this.nombreNuevoGrupo && this.nombreNuevoGrupo.trim() !== '') {
      
      this.http.create_group(this.nombreNuevoGrupo).subscribe({
        next: (res) => {
          Swal.fire({
            title: '¡Grupo creado con éxito!',
            text: "Ya puedes revisar tu nuevo grupo",
            icon: 'success',
          });
          this.cargarGrupos(); 
          this.cerrarModalGrupo(); // Cerramos el modal al terminar
          this.cdr.detectChanges();
        },
        error: (err) => {
          Swal.fire({
            title: 'Ha habido algún problema',
            text: "No se ha podido crear el grupo",
            icon: 'error',
          });
          console.error(err);
          this.cerrarModalGrupo(); // Cerramos el modal también si hay error
          this.cdr.detectChanges();
        }
      });
      
    }
  }

  eliminarGrupo(uuid: string) {
    Swal.fire({
      title: '¿Estás seguro?',
      text: "Se eliminará el grupo permanentemente y todos sus miembros perderán el acceso. Esta acción no se puede deshacer.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',   // Rojo para la acción de borrar
      cancelButtonColor: '#6c757d', // Gris para cancelar
      confirmButtonText: 'Sí, eliminar grupo',
      cancelButtonText: 'Cancelar',
      allowOutsideClick: false
    }).then((result) => {
      
      // Si el usuario confirma que quiere borrarlo
      if (result.isConfirmed) {
        
        this.http.delete_group(uuid).subscribe({
          next: (res) => {
            // Mensaje de éxito
            Swal.fire(
              '¡Eliminado!',
              'El grupo ha sido eliminado correctamente.',
              'success'
            );
            
            this.gruposSupervisados = this.gruposSupervisados.filter(grupo => grupo.uuid !== uuid);
            this.cdr.detectChanges();
          },
          error: (err) => {
            // Mensaje de error por si falla la base de datos o la conexión
            Swal.fire(
              'Error',
              'Hubo un problema al intentar eliminar el grupo.',
              'error'
            );
            console.error("Error al borrar el grupo: ", err);
          }
        });

      }
    });
  }
}
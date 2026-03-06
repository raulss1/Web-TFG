import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { HttpService } from '../../Services/Http/http-service'; 
import { UserData } from '../../Models/interfaces';

@Component({
  selector: 'app-grupos',
  standalone: true,
  imports: [CommonModule, MenuComponent, HeaderComponent, RouterLink],
  templateUrl: './groups.html',
  styleUrls: ['./groups.css']
})
export class GroupsPage implements OnInit {
  
  // 1. Dividimos los arrays
  gruposSupervisados: any[] = [];
  gruposUnidos: any[] = [];
  isLoading: boolean = true;
  user: UserData | null = null;

  constructor(private http: HttpService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarGrupos();
    this.http.getUserInfo().subscribe({
      next: (res) => {
        this.user = res
      },
      error: (err) => {
        alert(err)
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

  crearNuevoGrupo() {
    const nombreGrupo = prompt('Introduce el nombre del nuevo grupo:');
    
    if (nombreGrupo && nombreGrupo.trim() !== '') {
      this.http.create_group(nombreGrupo).subscribe({
        next: (res) => {
          alert("¡Grupo creado con éxito!");
          this.cargarGrupos(); 
          this.cdr.detectChanges();
        },
        error: (err) => {
          alert("Hubo un error al crear el grupo. Comprueba que eres supervisor.");
          console.error(err);
          this.cdr.detectChanges();
        }
      });
    }
  }
}
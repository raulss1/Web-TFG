import { Component } from '@angular/core';
import { HeaderComponent } from '../../Components/header/header';
import { MenuComponent } from '../../Components/menu/menu';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpService } from '../../Services/Http/http-service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-supervisor',
  imports: [HeaderComponent, MenuComponent, CommonModule, FormsModule],
  templateUrl: './supervisor.html',
  styleUrl: './supervisor.css',
})
export class SupervisorPage {

  constructor(private http: HttpService){}

  supervisor_request(){
    this.http.supervisor_request().subscribe({
      next: (res: any) => {
        Swal.fire({
        title: 'Enviando',
        text: "Solicitud enviada con éxito",
        icon: 'success',
        })
      },
      error: (err: any) => {
      console.error("Error al actualizar:", err);
      Swal.fire({
      title: 'Enviando',
      text: "La solicitud no se ha podido enviar",
      icon: 'error',
        })
      }
    })
  }
}

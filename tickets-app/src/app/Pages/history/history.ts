import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpService } from '../../Services/Http/http-service';
import { Ticket } from '../../Models/interfaces';
import { CommonModule } from '@angular/common';
import { immediateProvider } from 'rxjs/internal/scheduler/immediateProvider';
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { RouterLink } from '@angular/router';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-history',
  imports: [CommonModule, MenuComponent, HeaderComponent, RouterLink],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class HistoryPage implements OnInit{

    tickets: Ticket[] = [];
    isLoading: boolean = true;

    constructor(private http: HttpService, private cdr: ChangeDetectorRef){}

    ngOnInit() {
      this.getUserTickets();
    }

    getUserTickets(){
      this.http.getAllUserTickets().subscribe({
        next: (res: any) => {
          this.tickets = res;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.log(err);
          this.isLoading = false;
        }
      })
    }

  export_to_excel(){
  
      if (!this.tickets || this.tickets.length === 0) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No hay datos para exportar.',
        });
        return;
      }

      const ahora = new Date();

      // 2. Extraemos cada pieza y le ponemos un '0' delante si hace falta
      const dia = String(ahora.getDate()).padStart(2, '0');
      const mes = String(ahora.getMonth() + 1).padStart(2, '0'); // ¡Ojo! Los meses en JS empiezan en 0
      const anio = ahora.getFullYear();

      const horas = String(ahora.getHours()).padStart(2, '0');
      const minutos = String(ahora.getMinutes()).padStart(2, '0');
      const segundos = String(ahora.getSeconds()).padStart(2, '0');

      // 3. Montamos el nombre final con guiones y barras bajas
      const fechaFormateada = `${dia}-${mes}-${anio}_${horas}-${minutos}-${segundos}`;
  
      const worksheet = XLSX.utils.json_to_sheet(this.tickets);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Ticket');
  
      XLSX.writeFile(workbook, `Resumen_${fechaFormateada}.xlsx`);
  }
}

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
import { tick } from '@angular/core/testing';

@Component({
  selector: 'app-history',
  imports: [CommonModule, MenuComponent, HeaderComponent, RouterLink],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class HistoryPage implements OnInit {
  tickets: Ticket[] = [];
  filterTickets: Ticket[] = [];
  isLoading: boolean = true;
  isFiltered: boolean = false;
  filtrosAplicados = {
    company: '',
    minTotal: '',
    maxTotal: '',
    minDate: '',
    maxDate: ''
  };

  constructor(private http: HttpService, private cdr: ChangeDetectorRef) {}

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

  filter(filtros: any) {
    this.filtrosAplicados = filtros;
    let resultados = [...this.tickets];

    // Filtro por Empresa (Nombre)
    if (filtros.company) {
      resultados = resultados.filter(t => 
        t.company_name?.toLowerCase().includes(filtros.company.toLowerCase())
      );
    }

    // Filtro por Rango de Total
    if (filtros.minTotal) {
      resultados = resultados.filter(t => t.total! >= Number(filtros.minTotal));
    }
    if (filtros.maxTotal) {
      resultados = resultados.filter(t => t.total! <= Number(filtros.maxTotal));
    }

    // Filtro por Rango de Fechas
    // Nota: Asumimos que t.date viene en formato 'YYYY-MM-DD' o similar comparable
    if (filtros.minDate) {
      resultados = resultados.filter(t => t.date! >= filtros.minDate);
    }
    if (filtros.maxDate) {
      resultados = resultados.filter(t => t.date! <= filtros.maxDate);
    }

    this.filterTickets = resultados;
    this.isFiltered = true;
    this.cdr.detectChanges();
  }

  resetFilter() {
    this.isFiltered = false;
    this.filterTickets = [];
    this.filtrosAplicados = { company: '', minTotal: '', maxTotal: '', minDate: '', maxDate: '' };
  }

  abrirModalFiltros() {
    Swal.fire({
      title: 'Filtrar por Rangos',
      html: `
        <div style="text-align: left; display: flex; flex-direction: column; gap: 10px;">
          <label><b>Empresa</b></label>
          <input id="f-company" class="swal2-input" style="margin: 0" value="${this.filtrosAplicados.company}">
          
          <label><b>Rango de Precio (€)</b></label>
          <div style="display: flex; gap: 5px;">
            <input id="f-minTotal" type="number" class="swal2-input" style="margin: 0" placeholder="Min" value="${this.filtrosAplicados.minTotal}">
            <input id="f-maxTotal" type="number" class="swal2-input" style="margin: 0" placeholder="Max" value="${this.filtrosAplicados.maxTotal}">
          </div>
          
          <label><b>Rango de Fechas</b></label>
          <div style="display: flex; gap: 5px;">
            <input id="f-minDate" type="date" class="swal2-input" style="margin: 0" value="${this.filtrosAplicados.minDate}">
            <input id="f-maxDate" type="date" class="swal2-input" style="margin: 0" value="${this.filtrosAplicados.maxDate}">
          </div>
        </div>
      `,
      preConfirm: () => {
        return {
          company: (document.getElementById('f-company') as HTMLInputElement).value,
          minTotal: (document.getElementById('f-minTotal') as HTMLInputElement).value,
          maxTotal: (document.getElementById('f-maxTotal') as HTMLInputElement).value,
          minDate: (document.getElementById('f-minDate') as HTMLInputElement).value,
          maxDate: (document.getElementById('f-maxDate') as HTMLInputElement).value
        }
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.filter(result.value);
      }
    });
  }
}
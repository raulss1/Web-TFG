import { Component, input, ChangeDetectorRef } from '@angular/core';
import { HeaderComponent } from '../../Components/header/header';
import { MenuComponent } from '../../Components/menu/menu';
import { HttpService } from '../../Services/Http/http-service';
import { Ticket } from '../../Models/interfaces';
import { CommonModule } from '@angular/common';
import * as XLSX from 'xlsx';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-ticket-extract',
  imports: [HeaderComponent, MenuComponent, CommonModule, FormsModule],
  templateUrl: './ticket-extract.html',
  styleUrl: './ticket-extract.css',
})
export class TicketExtractPage {

  selectedFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  isLoading: boolean = false;
  ticketResult: Ticket | null = null;

  constructor(private http: HttpService, private cdr: ChangeDetectorRef) {}

  // 1. Maneja la selección del archivo
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      
      // Creamos un lector para mostrar la previsualización
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  uploadTicket(){
    if (!this.selectedFile) return;

    this.isLoading = true;

    this.http.getTicketInfo(this.selectedFile).subscribe({
      next: (res) => {
        this.ticketResult = res;
        this.isLoading = false;

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error subiendo ticket:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Hubo un error al procesar el ticket. Inténtalo de nuevo.',
        });
        this.isLoading = false;
      }
    })
  }

  resetForm() {
    this.selectedFile = null;
    this.imagePreview = null;
    this.ticketResult = null;
  }

  export_to_excel(){

    if (!this.ticketResult) {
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

    const worksheet = XLSX.utils.json_to_sheet([this.ticketResult]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Ticket');

    XLSX.writeFile(workbook, `Resumen_${fechaFormateada}.xlsx`);
  }

  guardarCambios() {
    if (!this.ticketResult) return;

    const { image, uuid, ...datosLimpios } = this.ticketResult as any;

    this.http.update_ticket_info(datosLimpios, this.ticketResult.uuid).subscribe({
      next: (res: any) => {
        Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: '¡Ticket actualizado correctamente!',
        });
      },
      error: (err: any) => {
        console.error("Error al actualizar:", err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Hubo un error al guardar los cambios.',
        });
      }
    });
  }
}

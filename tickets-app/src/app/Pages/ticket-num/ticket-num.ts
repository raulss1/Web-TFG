import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpService } from '../../Services/Http/http-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Ticket } from '../../Models/interfaces';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../Components/header/header';
import { MenuComponent } from '../../Components/menu/menu';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ticket-num',
  imports: [CommonModule, HeaderComponent, MenuComponent, FormsModule],
  templateUrl: './ticket-num.html',
  styleUrl: './ticket-num.css',
})
export class TicketNumPage implements OnInit {

  ticketResult: Ticket | null = null;
  isLoading: boolean = true;
  id: string = '';
  isZoomed: boolean = false;

  constructor(private http: HttpService, private route: ActivatedRoute, private router: Router,private cdr: ChangeDetectorRef){}

  ngOnInit() {
    this.id = String(this.route.snapshot.paramMap.get('id'));
    this.getUserTicket(this.id);
  }

  getUserTicket(id: string){
    this.http.getUserTicket(id).subscribe({
      next: (res) => {
          this.ticketResult = res;
          this.isLoading = false;
          this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err)
        this.isLoading = false;
      }
    })
  }

  deleteTicket(){
    Swal.fire({
    title: '¿Estás seguro?',
    text: "Esta acción no se puede deshacer",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, borrar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {
    if (result.isConfirmed) {
      // AQUÍ es donde llamas a tu servicio
      this.http.deleteUserTicket(this.id).subscribe({
        next: () => {
          this.ticketResult = null; // Borra la tarjeta de la vista
          Swal.fire('¡Eliminado!', 'El ticket ha sido borrado.', 'success');
          this.router.navigate(["/history/"])
        },
        error: (err) => {
          Swal.fire('Error', 'No se pudo eliminar el ticket', err);
        }
      });
    }
  });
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

  toggleZoom() {
    this.isZoomed = !this.isZoomed;
  }

   guardarCambios() {
    if (!this.ticketResult) return;

    const { image, uuid, ...datosLimpios } = this.ticketResult as any;

    this.http.update_ticket_info(datosLimpios, this.ticketResult.uuid).subscribe({
      next: (res: any) => {
        Swal.fire({
          title: 'Guardando',
          text: "Guardado con éxito",
          icon: 'success',
        })
      },
      error: (err: any) => {
        console.error("Error al actualizar:", err);
        Swal.fire({
          title: 'Guardando',
          text: "Guardado fallido",
          icon: 'error',
        })
      }
    });
  }
}

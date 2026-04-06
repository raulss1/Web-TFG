import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core'; // Añadimos OnInit
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { FormsModule } from '@angular/forms';
import { HttpService } from '../../Services/Http/http-service';
import Swal from "sweetalert2";

@Component({
  selector: 'app-admin-solicitudes',
  standalone: true,
  imports: [CommonModule, MenuComponent, HeaderComponent, FormsModule],
  templateUrl: './admin-solicitudes.html',
  styleUrl: './admin-solicitudes.css',
})
export class AdminSolicitudesPage implements OnInit { // Implementamos OnInit

  isLoading: boolean = true; // Lo empezamos en true para que muestre el spinner de entrada
  requests: any[] = []; // Aquí guardaremos las solicitudes que vengan de Django

  constructor(private http: HttpService, private cdr: ChangeDetectorRef){}

  // Esto se ejecuta automáticamente al cargar la página
  ngOnInit(): void {
    this.get_request();
  }

  get_request(){
    this.isLoading = true; // Encendemos el spinner
    
    this.http.get_supervisor_request().subscribe({
      next: (res: any) => {
        console.log("Solicitudes recibidas desde Django:", res);
        this.requests = res; // Guardamos los datos en nuestro array
        this.isLoading = false; // Apagamos el spinner
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error al obtener las solicitudes:", err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Hubo un problema al cargar las solicitudes.',
        });
        this.isLoading = false; // Apagamos el spinner aunque falle
      }
    });
  }

  aprobarSolicitud(id: number) {
    Swal.fire({
      title: '¿Aprobar solicitud?',
      text: "¿Estás seguro de que deseas aprobar esta solicitud?",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#2596be', // Usamos el color Cyan de tu marca
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, aprobar',
      cancelButtonText: 'Cancelar',
      allowOutsideClick: false
    }).then((result) => {
      
      // Si el usuario pulsó en "Sí, aprobar"
      if (result.isConfirmed) {
        
        this.http.accept_request(id).subscribe({
          next: (res) => {
            // Mostramos un mensaje de éxito rápido
            Swal.fire('¡Aprobada!', 'La solicitud ha sido aprobada correctamente.', 'success');
            
            // 2. Una vez aprobada, le dices al servicio que recalcule el buzón
            this.http.actualizarConteoBuzon(); 
            
            // Truco visual: Quitamos la tarjeta de la vista SÓLO si hubo éxito
            this.requests = this.requests.filter(req => req.id !== id);
          },
          error: (err) => {
            Swal.fire('Error', 'Hubo un problema al aprobar la solicitud.', 'error');
            console.error("ha habido un error", err);
          }
        });
      }
    });
  }

  // Función para rechazar (conectada al botón rojo)
  rechazarSolicitud(id: number) {
    Swal.fire({
      title: '¿Rechazar solicitud?',
      text: "¿Estás seguro de que deseas RECHAZAR esta solicitud? Esta acción no se puede deshacer.",
      icon: 'warning', // Icono de advertencia porque es una acción destructiva
      showCancelButton: true,
      confirmButtonColor: '#d33', // El botón principal lo ponemos rojo
      cancelButtonColor: '#6c757d', // El de cancelar en gris
      confirmButtonText: 'Sí, rechazar',
      cancelButtonText: 'Cancelar',
      allowOutsideClick: false
    }).then((result) => {
      
      // Si el usuario pulsó en "Sí, rechazar"
      if (result.isConfirmed) {
        
        this.http.reject_request(id).subscribe({
          next: (res) => {
            Swal.fire('¡Rechazada!', 'La solicitud ha sido denegada.', 'success');
            
            this.http.actualizarConteoBuzon(); 
            this.requests = this.requests.filter(req => req.id !== id);
          },
          error: (err) => {
            Swal.fire('Error', 'Hubo un problema al rechazar la solicitud.', 'error');
            console.error("ha habido un error", err);
          }
        });
      }
    });
  }
}
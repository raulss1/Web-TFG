import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core'; // Añadimos OnInit
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { FormsModule } from '@angular/forms';
import { HttpService } from '../../Services/Http/http-service';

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
        alert("Hubo un problema al cargar las solicitudes.");
        this.isLoading = false; // Apagamos el spinner aunque falle
      }
    });
  }

  // Función para aprobar (conectada al botón verde)
  aprobarSolicitud(id: number) {
    if(confirm('¿Estás seguro de aprobar esta solicitud?')) {
      this.http.accept_request(id).subscribe({
        next: (res) =>{
          console.log("aceptada")
        },
        error: (err) => {
          console.log("ha habido un error")
        }
      })
      
      // 2. Una vez aprobada, le dices al servicio que recalcule el buzón
      this.http.actualizarConteoBuzon(); 
      
      // (Magia: Al hacer esto, el Header cambiará el número rojo al instante frente a tus ojos)
      
      this.requests = this.requests.filter(req => req.id !== id);
    }
  }

  // Función para rechazar (conectada al botón rojo)
  rechazarSolicitud(id: number) {
    if(confirm('¿Deseas RECHAZAR esta solicitud?')) {
      this.http.reject_request(id).subscribe({
        next: (res) =>{
          console.log("rechazada")
        },
        error: (err) => {
          console.log("ha habido un error")
        }
      })
      this.http.actualizarConteoBuzon(); 
      
      // Truco visual: Quitamos la tarjeta de la vista
      this.requests = this.requests.filter(req => req.id !== id);
    }
  }
}
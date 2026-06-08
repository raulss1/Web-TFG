import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Route, Router, RouterLink } from '@angular/router';
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { HttpService } from '../../Services/Http/http-service';
import { Ticket, UserData } from '../../Models/interfaces';
import { ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-group-details',
  imports: [CommonModule, MenuComponent, HeaderComponent, RouterLink, BaseChartDirective, FormsModule],
  templateUrl: './group-details.html',
  styleUrl: './group-details.css',
})
export class GroupDetailsPage implements OnInit {

  uuid: string = '';
  grupo: any = null;
  isLoading: boolean = true;
  user: UserData | null = null;
  public employeesBarChartLabels: string[] = [];
  public employeesBarChartType: ChartType = 'bar'; 
  mostrarModalInvitacion: boolean = false;
  emailInvitacion: string = '';
  
  public employeesBarChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    scales: {
      x: { 
        beginAtZero: true, 
        ticks: { color: '#ffffff' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      },
      y: { 
        ticks: { color: '#ffffff' },
        grid: { display: false }
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return context.parsed.x + ' €';
          }
        }
      }
    }
  };

  public employeesBarChartData: any[] = [
    { data: [], label: 'Gasto Total (€)' }
  ];

  constructor(
    private route: ActivatedRoute, 
    private http: HttpService, 
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.uuid = this.route.snapshot.paramMap.get('group_uuid')!;

    this.http.getUserInfo().subscribe({
      next: (res) => {
        this.user = res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Error al obtener usuario", err)
    });

    this.cargarDetallesGrupo();
    this.cargarGastosPorEmpleado(this.uuid)
  }

  cargarDetallesGrupo() {
    this.isLoading = true;
    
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

  abrirModalInvitacion() {
    this.emailInvitacion = '';
    this.mostrarModalInvitacion = true;
  }

  cerrarModalInvitacion() {
    this.mostrarModalInvitacion = false;
  }

  enviarInvitacion() {
    if (this.emailInvitacion && this.emailInvitacion.trim() !== '') {
      
      this.http.invite_member(this.uuid, this.emailInvitacion.trim()).subscribe({
        next: (res) => {
          Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: '¡Invitación enviada con éxito!',
          });
          this.cerrarModalInvitacion();
        },
        error: (err) => {
          const mensajeError = err.error?.error || "Error al invitar al usuario. Comprueba tu conexión.";
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: mensajeError,
          });
          console.error(err);
          this.cerrarModalInvitacion(); 
        }
      });

    }
  }

  cargarGastosPorEmpleado(group_uuid: string) {
    this.http.get_group_expenses(group_uuid).subscribe({
      next: (res: any[]) => {
        const newLabels: string[] = [];
        const newData: number[] = [];

        res.forEach((empleado: any) => {
          const nombreCompleto = empleado.user__first_name 
            ? `${empleado.user__first_name} ${empleado.user__last_name}` 
            : empleado.user__username;
          
          newLabels.push(nombreCompleto);
          
          newData.push(empleado.total_gastado || 0); 
        });

        this.employeesBarChartLabels = newLabels;
        
        this.employeesBarChartData = [
          { 
            data: newData, 
            label: 'Gasto Total (€)', 
            backgroundColor: 'rgba(0, 242, 255, 0.6)',
            borderColor: '#00f2ff', 
            borderWidth: 1,
            borderRadius: 4
          }
        ];

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error al obtener los gastos por empleado", err);
      }
    });
  }

  mostrarEmpleado(user_id: number){
    this.router.navigate(['/empleado', user_id]);
  }
}

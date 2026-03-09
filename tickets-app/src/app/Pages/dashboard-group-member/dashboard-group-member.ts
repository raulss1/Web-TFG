import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { HttpService } from '../../Services/Http/http-service';
import { HeaderComponent } from '../../Components/header/header';
import { MenuComponent } from '../../Components/menu/menu';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartType } from 'chart.js';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, HeaderComponent, MenuComponent, FormsModule, RouterLink],
  templateUrl: './dashboard-group-member.html',
  styleUrl: './dashboard-group-member.css',
})
export class DashboardGroupMemberPage implements OnInit {

  public currentYear: number = new Date().getFullYear();
  public selectedYearBartChart: number = this.currentYear;
  public selectedYearRadarChart: number = this.currentYear;
  user_id: string = '';

  public availableYears: number[] = [
    this.currentYear - 2, // 2024
    this.currentYear - 1, // 2025
    this.currentYear      // 2026
  ];

  public barChartData: any[] = [
    { 
      data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 
      label: 'Gastos Mensuales (€)', 
      backgroundColor: 'rgba(0, 242, 255, 0.2)',
      borderColor: '#00f2ff',                    
      pointBackgroundColor: '#00f2ff',           
      pointBorderColor: '#fff',                  
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: '#00f2ff',
      fill: 'origin',                            
      tension: 0.4                               
    }
  ];

  // ¡Te faltaba esta variable!
  public barChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: '#ffffff' } 
      },
      x: {
        ticks: { color: '#ffffff' }
      }
    },
    plugins: {
      legend: {
        labels: { color: '#ffffff' }
      }
    }
  };
  
  public barChartLabels:string[] = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  public barChartType:ChartType = 'line';
  public barChartLegend:boolean = true;
  

 public radarChartLabels: string[] = [];
  public radarChartType: ChartType = 'bar'; // Correctly set to bar
  public radarChartData: any[] = [
    { data: [], label: 'Cargando...', backgroundColor: 'rgba(0, 242, 255, 0.2)' }
  ];

  // NEW: Options specific for the horizontal bar chart
  public companyBarChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y', // Makes it horizontal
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
      legend: { display: false }, // Hide legend if it's just one dataset
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return context.parsed.x + ' €'; 
          }
        }
      }
    }
  };

  constructor(private http: HttpService, private cdr: ChangeDetectorRef, private route: ActivatedRoute){}

  ngOnInit(): void {
    this.user_id = this.route.snapshot.paramMap.get('user_id')!
    this.get_expenses_per_month();
    this.get_expenses_per_company();
  }

  get_expenses_per_month() {
  this.http.get_employee_expenses_per_month(this.user_id, this.selectedYearBartChart).subscribe({
    next: (res: any) => {
      const newData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

      res.forEach((item: any) => {
        const date = new Date(item.month);
        const monthIndex = date.getMonth(); 
        
        newData[monthIndex] = item.total_spent;
      });

      // <-- ACTUALIZA ESTA PARTE TAMBIÉN -->
      this.barChartData = [
        { 
          data: newData, 
          label: 'Gastos Mensuales (€)', 
          backgroundColor: 'rgba(0, 242, 255, 0.2)', // El relleno
          borderColor: '#00f2ff',                    // La línea
          pointBackgroundColor: '#00f2ff',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#00f2ff',
          fill: 'origin',
          tension: 0.4
        }
      ];

      this.cdr.detectChanges();
    },
    error: (err) => {
      console.log("Error al obtener los gastos del mes", err);
    }
  });
  }

  public chartClicked(e:any):void {
    console.log(e);
  }
 
  public chartHovered(e:any):void {
    console.log(e);
  }

  get_expenses_per_company() {
    this.http.get_employee_expenses_per_company(this.user_id, this.selectedYearRadarChart).subscribe({
      next: (res: any) => {
        const newLabels: string[] = [];
        const newData: number[] = [];

        res.forEach((item: any) => {
          newLabels.push(item.company_name);
          newData.push(item.total_spent);
        });

        this.radarChartLabels = newLabels;

        this.radarChartData = [
          { 
            data: newData, 
            label: 'Gastos por Compañía (€)', 
            backgroundColor: 'rgba(0, 242, 255, 0.2)', // Fondo semitransparente
            borderColor: '#00f2ff',                    // Borde de color sólido
            pointBackgroundColor: '#00f2ff',           // Puntos de los vértices
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: '#00f2ff'
          }
        ];

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log("No hay gastos por compañía", err);
      }
    });
  }

}

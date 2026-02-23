import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { HttpService } from '../../Services/Http/http-service';
import { HeaderComponent } from '../../Components/header/header';
import { MenuComponent } from '../../Components/menu/menu';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, HeaderComponent, MenuComponent, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardPage implements OnInit {

  public currentYear: number = new Date().getFullYear();
  public selectedYearBartChart: number = this.currentYear;
  public selectedYearRadarChart: number = this.currentYear;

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
  public radarChartType: ChartType = 'radar';
  public radarChartData: any[] = [
    { data: [], label: 'Cargando...', backgroundColor: 'rgba(0, 242, 255, 0.2)' }
  ];

  public radarChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: { // 'r' es la escala para los gráficos de radar
        angleLines: { color: 'rgba(255, 255, 255, 0.2)' }, // Líneas que salen del centro
        grid: { color: 'rgba(255, 255, 255, 0.2)' },       // Líneas circulares/poligonales
        pointLabels: { color: '#ffffff', font: { size: 14 } }, // Nombres de las empresas
        ticks: { 
          display: false // Oculta los números del centro para que quede más limpio
        }
      }
    },
    plugins: {
      legend: { labels: { color: '#ffffff' } }
    }
  };

  constructor(private http: HttpService, private cdr: ChangeDetectorRef){}

  ngOnInit(): void {
    this.get_expenses_per_month();
    this.get_expenses_per_company();
  }

  get_expenses_per_month() {
  this.http.get_expenses_per_month(this.selectedYearBartChart).subscribe({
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
    this.http.get_expenses_per_company(this.selectedYearRadarChart).subscribe({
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

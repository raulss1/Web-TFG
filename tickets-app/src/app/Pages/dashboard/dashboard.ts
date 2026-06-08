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

  // ─── Año seleccionado ────────────────────────────────────────────────────────
  public currentYear: number = new Date().getFullYear();
  public selectedYearBartChart: number = this.currentYear;
  public selectedYearRadarChart: number = this.currentYear;

  public availableYears: number[] = [
    this.currentYear - 2,
    this.currentYear - 1,
    this.currentYear
  ];

  // ─── KPIs ────────────────────────────────────────────────────────────────────
  public totalSpentYear: number = 0;
  public totalSpentMonth: number = 0;
  public totalTickets: number = 0;
  public totalCompanies: number = 0;

  // ─── Últimos tickets ─────────────────────────────────────────────────────────
  public recentTickets: any[] = [];

  // ─── Top empresas (barras horizontales) ──────────────────────────────────────
  public topCompanies: { company_name: string; total_spent: number; percentage: number }[] = [];

  // ─── Gráfico de línea mensual ────────────────────────────────────────────────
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

  public barChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, ticks: { color: '#ffffff' } },
      x: { ticks: { color: '#ffffff' } }
    },
    plugins: {
      legend: { labels: { color: '#ffffff' } }
    }
  };

  public barChartLabels: string[] = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  public barChartType: ChartType = 'line';
  public barChartLegend: boolean = true;

  // ─── Mini-gráfico de actividad (datos normalizados 0-100 para alturas CSS) ───
  public miniChartHeights: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  public currentMonthIndex: number = new Date().getMonth();

  // ─── Gráfico radar ───────────────────────────────────────────────────────────
  public radarChartLabels: string[] = [];
  public radarChartType: ChartType = 'radar';
  public radarChartData: any[] = [
    { data: [], label: 'Cargando...', backgroundColor: 'rgba(0, 242, 255, 0.2)' }
  ];

  public radarChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: { color: 'rgba(255, 255, 255, 0.2)' },
        grid: { color: 'rgba(255, 255, 255, 0.2)' },
        pointLabels: { color: '#ffffff', font: { size: 14 } },
        ticks: { display: false }
      }
    },
    plugins: {
      legend: { labels: { color: '#ffffff' } }
    }
  };

  constructor(private http: HttpService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.get_expenses_per_month();
    this.get_expenses_per_company();
    this.get_recent_tickets();
  }

  // ─── Gastos por mes ──────────────────────────────────────────────────────────
  get_expenses_per_month() {
    this.http.get_expenses_per_month(this.selectedYearBartChart).subscribe({
      next: (res: any) => {
        const newData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        res.forEach((item: any) => {
          const monthIndex = new Date(item.month).getMonth();
          newData[monthIndex] = item.total_spent;
        });

        // Gráfico de línea
        this.barChartData = [{
          data: newData,
          label: 'Gastos Mensuales (€)',
          backgroundColor: 'rgba(0, 242, 255, 0.2)',
          borderColor: '#00f2ff',
          pointBackgroundColor: '#00f2ff',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#00f2ff',
          fill: 'origin',
          tension: 0.4
        }];

        // KPI: gasto total del año seleccionado
        this.totalSpentYear = parseFloat(
          newData.reduce((sum, v) => sum + v, 0).toFixed(2)
        );

        // KPI: gasto del mes actual (solo si el año seleccionado es el actual)
        if (this.selectedYearBartChart === this.currentYear) {
          this.totalSpentMonth = parseFloat(
            (newData[this.currentMonthIndex] ?? 0).toFixed(2)
          );
        }

        // Mini-gráfico: normaliza alturas a 5-100%
        const maxVal = Math.max(...newData, 1);
        this.miniChartHeights = newData.map(v =>
          v === 0 ? 5 : Math.round((v / maxVal) * 100)
        );

        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al obtener los gastos del mes', err)
    });
  }

  // ─── Gastos por empresa ──────────────────────────────────────────────────────
  get_expenses_per_company() {
    this.http.get_expenses_per_company(this.selectedYearRadarChart).subscribe({
      next: (res: any) => {
        // Radar chart (lo mantienes igual)
        this.radarChartLabels = res.map((i: any) => i.company_name);
        this.radarChartData = [{
          data: res.map((i: any) => i.total_spent),
          label: 'Gastos por Compañía (€)',
          backgroundColor: 'rgba(0, 242, 255, 0.2)',
          borderColor: '#00f2ff',
          pointBackgroundColor: '#00f2ff',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#00f2ff'
        }];

        // Top empresas para las barras horizontales
        const sorted = [...res].sort((a: any, b: any) => b.total_spent - a.total_spent);
        const maxSpent = sorted[0]?.total_spent ?? 1;
        this.topCompanies = sorted.slice(0, 5).map((item: any) => ({
          company_name: item.company_name,
          total_spent: parseFloat(parseFloat(item.total_spent).toFixed(2)),
          percentage: Math.round((item.total_spent / maxSpent) * 100)
        }));

        // KPI: empresas distintas
        this.totalCompanies = res.length;

        this.cdr.detectChanges();
      },
      error: (err) => console.error('No hay gastos por compañía', err)
    });
  }

  // ─── Últimos tickets ─────────────────────────────────────────────────────────
  get_recent_tickets() {
    this.http.getAllUserTickets().subscribe({
      next: (res: any) => {
        // Espera un array; coge los 4 más recientes
        const tickets = Array.isArray(res) ? res : (res.results ?? []);

        this.recentTickets = tickets.slice(0, 4).map((t: any) => ({
          ...t,
          relativeDate: this.getRelativeDate(t.date)
        }));

        // KPI: total de tickets
        this.totalTickets = tickets.length;

        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al obtener tickets recientes', err)
    });
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  getRelativeDate(dateStr: string): string {
    if (!dateStr) return '';
    const diff = Math.floor(
      (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff === 0) return 'Hoy';
    if (diff === 1) return 'Ayer';
    if (diff < 7)  return `Hace ${diff} días`;
    if (diff < 30) return `Hace ${Math.floor(diff / 7)} sem.`;
    return `Hace ${Math.floor(diff / 30)} mes${Math.floor(diff / 30) > 1 ? 'es' : ''}`;
  }

  public chartClicked(e: any): void { console.log(e); }
  public chartHovered(e: any): void { console.log(e); }
}
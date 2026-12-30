import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { SolicitudesService } from '../../../services/solicitudes.service';
import { Perfil, SolicitudAlumnoItem } from '../../../models';
import { AppLayout } from '../../../shared/app-layout/app-layout';

@Component({
  selector: 'app-dashboard-alumno',
  standalone: true,
  imports: [CommonModule, RouterLink, AppLayout],
  templateUrl: './dashboard-alumno.html',
  styleUrl: './dashboard-alumno.css'
})
export class DashboardAlumno implements OnInit {
  private authService = inject(AuthService);
  private solicitudesService = inject(SolicitudesService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  perfil: Perfil | null = null;
  tutoriasRecientes: SolicitudAlumnoItem[] = [];
  busqueda = '';

  pendientes = 0;
  aceptadas = 0;
  finalizadas = 0;
  gastoTotal = 0;

  cargando = true;
  errorMsg = '';

  async ngOnInit(): Promise<void> {
    await this.cargarDashboard();
  }

  async cargarDashboard(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      this.perfil = await this.authService.getPerfilActual();
      if (!this.perfil) return;

      const solicitudes = await this.solicitudesService.listarPorAlumno(this.perfil.id);

      this.pendientes = solicitudes.filter(s => s.estado === 'Pendiente').length;
      this.aceptadas = solicitudes.filter(s => s.estado === 'Aceptada').length;
      this.finalizadas = solicitudes.filter(s => s.estado === 'Finalizada').length;
      this.gastoTotal = solicitudes
        .filter(s => s.estado === 'Aceptada' || s.estado === 'Finalizada')
        .reduce((acc, s) => acc + s.precio, 0);

      this.tutoriasRecientes = solicitudes.slice(0, 4);
    } catch (err: any) {
      console.error('Error al cargar dashboard alumno:', err);
      this.errorMsg = err?.message || 'No pudimos cargar tu resumen.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  buscarTutores(termino: string): void {
    this.router.navigate(['/alumno/buscar-tutores'], {
      queryParams: termino ? { q: termino } : {}
    });
  }
}
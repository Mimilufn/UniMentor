import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { SolicitudesService } from '../../../services/solicitudes.service';
import { Perfil, SolicitudTutorItem } from '../../../models';
import { AppLayout } from '../../../shared/app-layout/app-layout';

@Component({
  selector: 'app-dashboard-tutor',
  standalone: true,
  imports: [CommonModule, RouterLink, AppLayout],
  templateUrl: './dashboard-tutor.html',
  styleUrl: './dashboard-tutor.css'
})
export class DashboardTutor implements OnInit {
  private authService = inject(AuthService);
  private solicitudesService = inject(SolicitudesService);
  private cdr = inject(ChangeDetectorRef);

  perfil: Perfil | null = null;
  solicitudesRecientes: SolicitudTutorItem[] = [];

  pendientes = 0;
  aceptadas = 0;
  finalizadas = 0;
  ingresos = 0;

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

      const solicitudes = await this.solicitudesService.listarPorTutor(this.perfil.id);

      this.pendientes = solicitudes.filter(s => s.estado === 'Pendiente').length;
      this.aceptadas = solicitudes.filter(s => s.estado === 'Aceptada').length;
      this.finalizadas = solicitudes.filter(s => s.estado === 'Finalizada').length;
      this.ingresos = solicitudes
        .filter(s => s.estado === 'Aceptada' || s.estado === 'Finalizada')
        .reduce((acc, s) => acc + s.precio, 0);

      this.solicitudesRecientes = solicitudes.slice(0, 4);
    } catch (err: any) {
      console.error('Error al cargar dashboard tutor:', err);
      this.errorMsg = err?.message || 'No pudimos cargar tu resumen.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }
}
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { SolicitudesService } from '../../../services/solicitudes.service';
import { EstadoSolicitud, SolicitudTutorItem } from '../../../models';
import { AppLayout } from '../../../shared/app-layout/app-layout';
import { ModalConfirmacion } from '../../../shared/modal-confirmacion/modal-confirmacion';

type FiltroEstadoTutor = 'Todas' | 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Finalizada';

@Component({
  selector: 'app-solicitudes',
  standalone: true,
  imports: [CommonModule, AppLayout, ModalConfirmacion],
  templateUrl: './solicitudes.html',
  styleUrl: './solicitudes.css'
})
export class Solicitudes implements OnInit {
  private authService = inject(AuthService);
  private solicitudesService = inject(SolicitudesService);
  private cdr = inject(ChangeDetectorRef);

  userId = '';
  solicitudes: SolicitudTutorItem[] = [];
  solicitudesFiltradas: SolicitudTutorItem[] = [];

  textoBusqueda = '';
  filtroEstado: FiltroEstadoTutor = 'Todas';

  cargando = true;
  procesandoId: string | null = null;
  errorMsg = '';
  exitoMsg = '';

  // Modal de confirmación para rechazar
  modalRechazoVisible = false;
  solicitudARechazar: SolicitudTutorItem | null = null;

  async ngOnInit(): Promise<void> {
    await this.cargarSolicitudes();
  }

  async cargarSolicitudes(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      const id = await this.authService.getUsuarioActualId();
      if (!id) return;
      this.userId = id;

      this.solicitudes = await this.solicitudesService.listarPorTutor(this.userId);
      this.filtrar();
    } catch (err: any) {
      console.error('Error al cargar solicitudes:', err);
      this.errorMsg = err?.message || 'No pudimos cargar tus solicitudes.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  cambiarFiltroEstado(estado: FiltroEstadoTutor): void {
    this.filtroEstado = estado;
    this.filtrar();
  }

  filtrar(): void {
    const termino = this.textoBusqueda.trim().toLowerCase();

    this.solicitudesFiltradas = this.solicitudes.filter(s => {
      const coincideEstado =
        this.filtroEstado === 'Todas' || s.estado === this.filtroEstado;
      const coincideTexto =
        !termino ||
        s.alumnoNombre.toLowerCase().includes(termino) ||
        s.materia.toLowerCase().includes(termino) ||
        s.modalidad.toLowerCase().includes(termino) ||
        s.correoAlumno.toLowerCase().includes(termino);

      return coincideEstado && coincideTexto;
    });
  }

  async aceptar(solicitud: SolicitudTutorItem): Promise<void> {
    await this.actualizarEstado(solicitud, 'Aceptada');
  }

  pedirConfirmacionRechazo(solicitud: SolicitudTutorItem): void {
    this.solicitudARechazar = solicitud;
    this.modalRechazoVisible = true;
  }

  cerrarModalRechazo(): void {
    if (!this.procesandoId) {
      this.modalRechazoVisible = false;
      this.solicitudARechazar = null;
    }
  }

  async confirmarRechazo(): Promise<void> {
    if (!this.solicitudARechazar) return;
    await this.actualizarEstado(this.solicitudARechazar, 'Rechazada');
    this.modalRechazoVisible = false;
    this.solicitudARechazar = null;
  }

  private async actualizarEstado(
    solicitud: SolicitudTutorItem,
    nuevoEstado: EstadoSolicitud
  ): Promise<void> {
    this.procesandoId = solicitud.id;
    this.errorMsg = '';
    this.exitoMsg = '';
    this.cdr.detectChanges();

    try {
      await this.solicitudesService.actualizarEstadoTutor(
        solicitud.id,
        this.userId,
        nuevoEstado
      );

      this.solicitudes = this.solicitudes.map(s =>
        s.id === solicitud.id ? { ...s, estado: nuevoEstado } : s
      );
      this.filtrar();

      this.exitoMsg =
        nuevoEstado === 'Aceptada'
          ? `Aceptaste la solicitud de ${solicitud.alumnoNombre}.`
          : `Rechazaste la solicitud de ${solicitud.alumnoNombre}.`;
    } catch (err: any) {
      console.error('Error al actualizar solicitud:', err);
      this.errorMsg = err?.message || 'No se pudo actualizar la solicitud.';
    } finally {
      this.procesandoId = null;
      this.cdr.detectChanges();
    }
  }
}
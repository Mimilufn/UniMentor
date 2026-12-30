import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { SolicitudesService } from '../../../services/solicitudes.service';
import { EstadoSolicitud, SolicitudAlumnoItem } from '../../../models';
import { AppLayout } from '../../../shared/app-layout/app-layout';
import { ModalConfirmacion } from '../../../shared/modal-confirmacion/modal-confirmacion';

type FiltroEstadoAlumno = 'Todas' | 'Pendiente' | 'Aceptada' | 'Finalizada';

@Component({
  selector: 'app-mis-tutorias',
  standalone: true,
  imports: [CommonModule, RouterLink, AppLayout, ModalConfirmacion],
  templateUrl: './mis-tutorias.html',
  styleUrl: './mis-tutorias.css'
})
export class MisTutorias implements OnInit {
  private authService = inject(AuthService);
  private solicitudesService = inject(SolicitudesService);
  private cdr = inject(ChangeDetectorRef);

  userId = '';
  tutorias: SolicitudAlumnoItem[] = [];
  tutoriasFiltradas: SolicitudAlumnoItem[] = [];

  filtroEstado: FiltroEstadoAlumno = 'Todas';
  busqueda = '';

  cargando = true;
  errorMsg = '';
  exitoMsg = '';

  // Modal de confirmación para finalizar o cancelar
  modalVisible = false;
  modalTipo: 'finalizar' | 'cancelar' = 'cancelar';
  solicitudSeleccionada: SolicitudAlumnoItem | null = null;
  procesando = false;

  async ngOnInit(): Promise<void> {
    await this.cargarTutorias();
  }

  async cargarTutorias(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      const id = await this.authService.getUsuarioActualId();
      if (!id) return;
      this.userId = id;

      this.tutorias = await this.solicitudesService.listarPorAlumno(this.userId);
      this.aplicarFiltros();
    } catch (err: any) {
      console.error('Error al cargar tutorías:', err);
      this.errorMsg = err?.message || 'No pudimos cargar tus tutorías.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  cambiarFiltro(estado: FiltroEstadoAlumno): void {
    this.filtroEstado = estado;
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    const termino = this.busqueda.trim().toLowerCase();

    this.tutoriasFiltradas = this.tutorias.filter(t => {
      const coincideEstado =
        this.filtroEstado === 'Todas' || t.estado === this.filtroEstado;
      const coincideTexto =
        !termino ||
        t.materia.toLowerCase().includes(termino) ||
        t.tutorNombre.toLowerCase().includes(termino) ||
        t.modalidad.toLowerCase().includes(termino);

      return coincideEstado && coincideTexto;
    });
  }

  abrirModalAccion(solicitud: SolicitudAlumnoItem, tipo: 'finalizar' | 'cancelar'): void {
    this.solicitudSeleccionada = solicitud;
    this.modalTipo = tipo;
    this.modalVisible = true;
  }

  cerrarModal(): void {
    if (!this.procesando) {
      this.modalVisible = false;
      this.solicitudSeleccionada = null;
    }
  }

  async confirmarAccion(): Promise<void> {
    if (!this.solicitudSeleccionada) return;
    this.procesando = true;
    this.errorMsg = '';
    this.exitoMsg = '';
    this.cdr.detectChanges();

    try {
      const target = this.solicitudSeleccionada;

      if (this.modalTipo === 'cancelar') {
        await this.solicitudesService.cancelarPorAlumno(target.id, this.userId);
        this.tutorias = this.tutorias.filter(t => t.id !== target.id);
        this.exitoMsg = `Cancelaste la solicitud de ${target.materia}.`;
      } else {
        await this.solicitudesService.actualizarEstadoAlumno(
          target.id,
          this.userId,
          'Finalizada'
        );
        this.tutorias = this.tutorias.map(t =>
          t.id === target.id ? { ...t, estado: 'Finalizada' as EstadoSolicitud } : t
        );
        this.exitoMsg = `Marcaste la tutoría de ${target.materia} como finalizada.`;
      }

      this.aplicarFiltros();
      this.modalVisible = false;
      this.solicitudSeleccionada = null;
    } catch (err: any) {
      console.error('Error al actualizar solicitud:', err);
      this.errorMsg = err?.message || 'No se pudo completar la acción.';
    } finally {
      this.procesando = false;
      this.cdr.detectChanges();
    }
  }
}
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

interface SolicitudTutor {
  id: string;
  alumno_id?: string;
  alumno: string;
  correoAlumno: string;
  materia: string;
  modalidad: string;
  precio: number;
  fechaSolicitud: string;
  estado: 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Finalizada' | string;
}

@Component({
  selector: 'app-solicitudes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './solicitudes.html',
  styleUrl: './solicitudes.css'
})
export class Solicitudes implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  userId = '';
  solicitudes: SolicitudTutor[] = [];
  solicitudesFiltradas: SolicitudTutor[] = [];

  // Filtros
  textoBusqueda = '';
  filtroEstado: 'Todas' | 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Finalizada' = 'Todas';

  // Estados de UI / UX
  cargando = true;
  procesandoId: string | null = null;
  errorMsg = '';
  exitoMsg = '';

  // Modal de cierre de sesión
  mostrarModalLogout = false;
  cerrandoSesion = false;

  async ngOnInit(): Promise<void> {
    await this.cargarSolicitudes();
  }

  async cargarSolicitudes(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      const { data: { session } } =
        await this.supabaseService.supabase.auth.getSession();

      if (!session?.user) {
        this.router.navigate(['/login']);
        return;
      }

      this.userId = session.user.id;

      // 1. Obtener solicitudes recibidas por el tutor
      const { data: solicitudes, error: solError } =
        await this.supabaseService.supabase
          .from('solicitudes')
          .select('*')
          .eq('tutor_id', this.userId);

      if (solError) throw solError;

      const lista = solicitudes || [];
      const alumnoIds = [...new Set(lista.map((s: any) => s.alumno_id).filter(Boolean))];

      // 2. Obtener nombre y correo de los alumnos
      const mapaAlumnos = new Map<string, { nombre: string; correo: string }>();
      if (alumnoIds.length > 0) {
        const { data: alumnos } = await this.supabaseService.supabase
          .from('perfiles')
          .select('id, nombre, apellidos, correo')
          .in('id', alumnoIds);

        (alumnos || []).forEach((a: any) => {
          mapaAlumnos.set(a.id, {
            nombre: `${a.nombre || ''} ${a.apellidos || ''}`.trim() || 'Alumno UniMentor',
            correo: a.correo || '-'
          });
        });
      }

      this.solicitudes = lista.map((s: any) => {
        const infoAlumno = mapaAlumnos.get(s.alumno_id);
        return {
          id: s.id,
          alumno_id: s.alumno_id,
          alumno: s.alumno_nombre || infoAlumno?.nombre || 'Alumno UniMentor',
          correoAlumno: s.correo_alumno || infoAlumno?.correo || '-',
          materia: s.materia || 'Materia no especificada',
          modalidad: s.modalidad || 'Por definir',
          precio: Number(s.precio || 0),
          fechaSolicitud: s.fecha_solicitud || s.created_at || '',
          estado: s.estado || 'Pendiente'
        };
      });

      this.filtrar();
    } catch (err: any) {
      console.error('Error al cargar solicitudes:', err);
      this.errorMsg = err?.message || 'No pudimos cargar tus solicitudes. Verifica tu conexión.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  cambiarFiltroEstado(estado: 'Todas' | 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Finalizada'): void {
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
        s.alumno.toLowerCase().includes(termino) ||
        s.materia.toLowerCase().includes(termino) ||
        s.modalidad.toLowerCase().includes(termino) ||
        s.correoAlumno.toLowerCase().includes(termino);

      return coincideEstado && coincideTexto;
    });
  }

  async cambiarEstado(solicitud: SolicitudTutor, nuevoEstado: 'Aceptada' | 'Rechazada'): Promise<void> {
    this.procesandoId = solicitud.id;
    this.errorMsg = '';
    this.exitoMsg = '';
    this.cdr.detectChanges();

    try {
      const { error } = await this.supabaseService.supabase
        .from('solicitudes')
        .update({ estado: nuevoEstado })
        .eq('id', solicitud.id)
        .eq('tutor_id', this.userId);

      if (error) throw error;

      this.solicitudes = this.solicitudes.map(s =>
        s.id === solicitud.id ? { ...s, estado: nuevoEstado } : s
      );

      this.filtrar();
      this.exitoMsg =
        nuevoEstado === 'Aceptada'
          ? `Aceptaste la solicitud de ${solicitud.alumno}.`
          : `Rechazaste la solicitud de ${solicitud.alumno}.`;
    } catch (err: any) {
      console.error('Error al actualizar estado:', err);
      this.errorMsg = err?.message || 'No se pudo actualizar la solicitud.';
    } finally {
      this.procesandoId = null;
      this.cdr.detectChanges();
    }
  }

  abrirModalLogout(): void {
    this.mostrarModalLogout = true;
  }

  cancelarLogout(): void {
    if (!this.cerrandoSesion) {
      this.mostrarModalLogout = false;
    }
  }

  async confirmarLogout(): Promise<void> {
    this.cerrandoSesion = true;
    try {
      await this.supabaseService.supabase.auth.signOut();
      this.router.navigate(['/login']);
    } finally {
      this.cerrandoSesion = false;
      this.mostrarModalLogout = false;
      this.cdr.detectChanges();
    }
  }
}
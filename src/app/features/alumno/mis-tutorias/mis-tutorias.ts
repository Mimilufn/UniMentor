import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

interface TutoriaItem {
  id: string;
  tutor_id?: string;
  tutorNombre: string;
  materia: string;
  modalidad: string;
  precio: number;
  fecha: string;
  estado: 'Pendiente' | 'Aceptada' | 'Finalizada' | 'Rechazada' | string;
}

@Component({
  selector: 'app-mis-tutorias',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './mis-tutorias.html',
  styleUrl: './mis-tutorias.css'
})
export class MisTutorias implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  userId = '';
  misTutorias: TutoriaItem[] = [];
  tutoriasFiltradas: TutoriaItem[] = [];

  // Filtros
  busqueda = '';
  filtroEstado: 'Todas' | 'Pendiente' | 'Aceptada' | 'Finalizada' = 'Todas';

  // Estados de UI / UX
  cargando = true;
  procesando = false;
  errorMsg = '';
  exitoMsg = '';

  // Modales personalizados
  mostrarModalLogout = false;
  cerrandoSesion = false;
  accionModal: { tipo: 'cancelar' | 'finalizar'; tutoria: TutoriaItem } | null = null;

  async ngOnInit(): Promise<void> {
    await this.cargarTutorias();
  }

  async cargarTutorias(): Promise<void> {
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

      const { data: solicitudes, error: solError } =
        await this.supabaseService.supabase
          .from('solicitudes')
          .select('*')
          .eq('alumno_id', this.userId);

      if (solError) throw solError;

      if (solError) throw solError;

      const lista = solicitudes || [];
      const tutorIds = [...new Set(lista.map((s: any) => s.tutor_id).filter(Boolean))];

      // 2. Obtener nombres de los tutores en una sola consulta
      const mapaTutores = new Map<string, string>();
      if (tutorIds.length > 0) {
        const { data: perfiles } = await this.supabaseService.supabase
          .from('perfiles')
          .select('id, nombre, apellidos')
          .in('id', tutorIds);

        (perfiles || []).forEach((p: any) => {
          mapaTutores.set(p.id, `${p.nombre || ''} ${p.apellidos || ''}`.trim());
        });
      }

      this.misTutorias = lista.map((s: any) => ({
        id: s.id,
        tutor_id: s.tutor_id,
        tutorNombre: s.tutor_nombre || mapaTutores.get(s.tutor_id) || 'Tutor UniMentor',
        materia: s.materia || 'Materia no especificada',
        modalidad: s.modalidad || 'Por definir',
        precio: Number(s.precio || 0),
        fecha: s.fecha_solicitud || s.created_at || '',
        estado: s.estado || 'Pendiente'
      }));

      this.aplicarFiltros();
    } catch (err: any) {
      console.error('Error al cargar tutorías:', err);
      this.errorMsg = 'No pudimos cargar tus tutorías. Verifica tu conexión e intenta de nuevo.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  cambiarEstadoFiltro(estado: 'Todas' | 'Pendiente' | 'Aceptada' | 'Finalizada'): void {
    this.filtroEstado = estado;
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    const term = this.busqueda.trim().toLowerCase();

    this.tutoriasFiltradas = this.misTutorias.filter(t => {
      const coincideEstado =
        this.filtroEstado === 'Todas' || t.estado === this.filtroEstado;
      const coincideTexto =
        term === '' ||
        t.materia.toLowerCase().includes(term) ||
        t.tutorNombre.toLowerCase().includes(term) ||
        t.modalidad.toLowerCase().includes(term);

      return coincideEstado && coincideTexto;
    });
  }

  abrirModalAccion(tipo: 'cancelar' | 'finalizar', tutoria: TutoriaItem): void {
    this.accionModal = { tipo, tutoria };
  }

  cerrarModalAccion(): void {
    if (!this.procesando) {
      this.accionModal = null;
    }
  }

  async confirmarAccion(): Promise<void> {
    if (!this.accionModal) return;

    const { tipo, tutoria } = this.accionModal;
    this.procesando = true;
    this.errorMsg = '';
    this.exitoMsg = '';
    this.cdr.detectChanges();

    try {
      if (tipo === 'cancelar') {
        const { error } = await this.supabaseService.supabase
          .from('solicitudes')
          .delete()
          .eq('id', tutoria.id)
          .eq('alumno_id', this.userId);

        if (error) throw error;

        this.misTutorias = this.misTutorias.filter(t => t.id !== tutoria.id);
        this.exitoMsg = 'La solicitud fue cancelada correctamente.';
      } else {
        const { error } = await this.supabaseService.supabase
          .from('solicitudes')
          .update({ estado: 'Finalizada' })
          .eq('id', tutoria.id)
          .eq('alumno_id', this.userId);

        if (error) throw error;

        this.misTutorias = this.misTutorias.map(t =>
          t.id === tutoria.id ? { ...t, estado: 'Finalizada' } : t
        );
        this.exitoMsg = '¡Tutoría marcada como finalizada!';
      }

      this.aplicarFiltros();
      this.accionModal = null;
    } catch (err: any) {
      console.error('Error al actualizar tutoría:', err);
      this.errorMsg = err.message || 'No se pudo completar la acción. Intenta de nuevo.';
    } finally {
      this.procesando = false;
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
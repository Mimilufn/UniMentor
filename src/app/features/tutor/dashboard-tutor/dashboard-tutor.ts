import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

interface SolicitudItem {
  id: string;
  alumno_id?: string;
  alumnoNombre: string;
  materia: string;
  modalidad: string;
  precio: number;
  fecha: string;
  estado: 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Finalizada' | string;
}

@Component({
  selector: 'app-dashboard-tutor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard-tutor.html',
  styleUrl: './dashboard-tutor.css'
})
export class DashboardTutor implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  usuario: any = null;
  misSolicitudes: SolicitudItem[] = [];
  solicitudesFiltradas: SolicitudItem[] = [];

  pendientes = 0;
  aceptadas = 0;
  ingresos = 0;
  busqueda = '';

  // Estados de UI / UX
  cargando = true;
  procesandoId: string | null = null;
  errorMsg = '';
  exitoMsg = '';

  // Modal de logout
  mostrarModalLogout = false;
  cerrandoSesion = false;

  async ngOnInit(): Promise<void> {
    await this.cargarDashboard();
  }

  async cargarDashboard(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      // 1. Verificar sesión activa en Supabase
      const { data: { session } } =
        await this.supabaseService.supabase.auth.getSession();

      if (!session?.user) {
        this.router.navigate(['/login']);
        return;
      }

      const userId = session.user.id;

      // 2. Obtener perfil del tutor
      const { data: perfil, error: perfilError } =
        await this.supabaseService.supabase
          .from('perfiles')
          .select('*')
          .eq('id', userId)
          .single();

      if (perfilError || !perfil) {
        this.router.navigate(['/login']);
        return;
      }

      this.usuario = perfil;

      // 3. Obtener solicitudes recibidas
      const { data: solicitudes, error: solError } =
        await this.supabaseService.supabase
          .from('solicitudes')
          .select('*')
          .eq('tutor_id', userId)
          .order('created_at', { ascending: false });

      if (solError) {
        console.warn('Error o tabla solicitudes no disponible:', solError.message);
        this.misSolicitudes = [];
      } else {
        const lista = solicitudes || [];
        const alumnoIds = [...new Set(lista.map((s: any) => s.alumno_id).filter(Boolean))];

        // 4. Obtener nombres de los alumnos en una sola consulta
        const mapaAlumnos = new Map<string, string>();
        if (alumnoIds.length > 0) {
          const { data: alumnos } = await this.supabaseService.supabase
            .from('perfiles')
            .select('id, nombre, apellidos')
            .in('id', alumnoIds);

          (alumnos || []).forEach((a: any) => {
            mapaAlumnos.set(a.id, `${a.nombre || ''} ${a.apellidos || ''}`.trim());
          });
        }

        this.misSolicitudes = lista.map((s: any) => ({
          id: s.id,
          alumno_id: s.alumno_id,
          alumnoNombre: s.alumno_nombre || mapaAlumnos.get(s.alumno_id) || 'Alumno UniMentor',
          materia: s.materia || 'Materia no especificada',
          modalidad: s.modalidad || 'Por definir',
          precio: Number(s.precio || 0),
          fecha: s.fecha_solicitud || s.created_at || '',
          estado: s.estado || 'Pendiente'
        }));
      }

      this.recalcularMetricas();
      this.aplicarFiltro();
    } catch (err: any) {
      console.error('Error al cargar el dashboard del tutor:', err);
      this.errorMsg = 'No pudimos cargar tu información. Verifica tu conexión e intenta de nuevo.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  private recalcularMetricas(): void {
    this.pendientes = this.misSolicitudes.filter(s => s.estado === 'Pendiente').length;
    this.aceptadas = this.misSolicitudes.filter(s => s.estado === 'Aceptada').length;
    this.ingresos = this.misSolicitudes.reduce((total, s) => {
      if (s.estado === 'Aceptada' || s.estado === 'Finalizada') {
        return total + Number(s.precio || 0);
      }
      return total;
    }, 0);
  }

  aplicarFiltro(): void {
    const term = this.busqueda.trim().toLowerCase();
    if (!term) {
      this.solicitudesFiltradas = [...this.misSolicitudes];
      return;
    }

    this.solicitudesFiltradas = this.misSolicitudes.filter(
      s =>
        s.alumnoNombre.toLowerCase().includes(term) ||
        s.materia.toLowerCase().includes(term) ||
        s.modalidad.toLowerCase().includes(term) ||
        s.estado.toLowerCase().includes(term)
    );
  }

  async cambiarEstado(solicitud: SolicitudItem, nuevoEstado: 'Aceptada' | 'Rechazada'): Promise<void> {
    if (!this.usuario?.id) return;

    this.procesandoId = solicitud.id;
    this.errorMsg = '';
    this.exitoMsg = '';
    this.cdr.detectChanges();

    try {
      const { error } = await this.supabaseService.supabase
        .from('solicitudes')
        .update({ estado: nuevoEstado })
        .eq('id', solicitud.id)
        .eq('tutor_id', this.usuario.id);

      if (error) throw error;

      this.misSolicitudes = this.misSolicitudes.map(s =>
        s.id === solicitud.id ? { ...s, estado: nuevoEstado } : s
      );

      this.recalcularMetricas();
      this.aplicarFiltro();
      this.exitoMsg =
        nuevoEstado === 'Aceptada'
          ? `Aceptaste la solicitud de ${solicitud.alumnoNombre}.`
          : `Rechazaste la solicitud de ${solicitud.alumnoNombre}.`;
    } catch (err: any) {
      console.error('Error al actualizar solicitud:', err);
      this.errorMsg = err.message || 'No se pudo actualizar el estado de la solicitud.';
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
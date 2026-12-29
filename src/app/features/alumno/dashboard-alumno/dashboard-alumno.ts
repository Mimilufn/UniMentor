import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

@Component({
  selector: 'app-dashboard-alumno',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard-alumno.html',
  styleUrl: './dashboard-alumno.css'
})
export class DashboardAlumno implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  usuario: any = null;
  pendientes = 0;
  gasto = 0;
  busqueda = '';

  // Estados de UI / UX
  cargando = true;
  errorMsg = '';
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

      const user = session.user;

      // 2. Obtener los datos del perfil
      const { data: perfil, error: perfilError } =
        await this.supabaseService.supabase
          .from('perfiles')
          .select('*')
          .eq('id', user.id)
          .single();

      if (perfilError || !perfil) {
        this.router.navigate(['/login']);
        return;
      }

      this.usuario = perfil;

      // 3. Obtener las solicitudes del alumno
      const { data: solicitudes, error: solError } =
        await this.supabaseService.supabase
          .from('solicitudes')
          .select('estado, precio')
          .eq('alumno_id', user.id);

      if (solError) {
        console.warn('Error o tabla solicitudes no disponible:', solError.message);
      } else if (solicitudes) {
        this.pendientes = solicitudes.filter((s: any) => s.estado === 'Pendiente').length;
        this.gasto = solicitudes.reduce((total: number, s: any) => {
          if (s.estado === 'Aceptada' || s.estado === 'Finalizada') {
            return total + Number(s.precio || 0);
          }
          return total;
        }, 0);
      }
    } catch (err: any) {
      console.error('Error al cargar el dashboard del alumno:', err);
      this.errorMsg = 'No pudimos cargar tu información. Verifica tu conexión e intenta de nuevo.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  buscarDesdeTopbar(): void {
    const termino = this.busqueda.trim();
    if (termino) {
      this.router.navigate(['/alumno/buscar-tutores'], { queryParams: { q: termino } });
    } else {
      this.router.navigate(['/alumno/buscar-tutores']);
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
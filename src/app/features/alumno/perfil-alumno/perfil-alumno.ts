import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

@Component({
  selector: 'app-perfil-alumno',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './perfil-alumno.html',
  styleUrl: './perfil-alumno.css'
})
export class PerfilAlumno implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  usuario: any = null;
  editando = false;
  busqueda = '';

  // Campos del formulario
  nombre = '';
  apellidos = '';
  correo = '';
  universidad = '';
  carrera = '';
  semestre: number | string = '';

  // Estados de UI / UX
  cargando = true;
  guardando = false;
  errorMsg = '';
  exitoMsg = '';
  mostrarModalLogout = false;
  cerrandoSesion = false;

  get formularioValido(): boolean {
    return !!this.nombre.trim() && !!this.apellidos.trim();
  }

  get hayCambios(): boolean {
    if (!this.usuario) return false;
    return (
      this.nombre.trim() !== (this.usuario.nombre || '') ||
      this.apellidos.trim() !== (this.usuario.apellidos || '')
    );
  }

  async ngOnInit(): Promise<void> {
    await this.cargarPerfil();
  }

  async cargarPerfil(): Promise<void> {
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

      const { data: perfil, error } = await this.supabaseService.supabase
        .from('perfiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error || !perfil) {
        throw new Error('No se pudo cargar la información de tu perfil.');
      }

      this.usuario = perfil;
      this.sincronizarCampos();
    } catch (err: any) {
      console.error('Error al cargar perfil:', err);
      this.errorMsg = err.message || 'Ocurrió un error al cargar tu perfil.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  private sincronizarCampos(): void {
    this.nombre = this.usuario?.nombre || '';
    this.apellidos = this.usuario?.apellidos || '';
    this.correo = this.usuario?.correo || '';
    this.universidad = this.usuario?.universidad || '';
    this.carrera = this.usuario?.carrera || '';
    this.semestre = this.usuario?.semestre ?? '';
  }

  activarEdicion(): void {
    this.errorMsg = '';
    this.exitoMsg = '';
    this.editando = true;
  }

  cancelarEdicion(): void {
    this.sincronizarCampos();
    this.errorMsg = '';
    this.editando = false;
  }

  async guardarCambios(): Promise<void> {
    this.errorMsg = '';
    this.exitoMsg = '';

    if (!this.formularioValido) {
      this.errorMsg = 'El nombre y los apellidos no pueden estar vacíos.';
      return;
    }

    if (!this.hayCambios) {
      this.editando = false;
      return;
    }

    this.guardando = true;
    this.cdr.detectChanges();

    try {
      const nombreLimpio = this.nombre.trim();
      const apellidosLimpio = this.apellidos.trim();

      const { error } = await this.supabaseService.supabase
        .from('perfiles')
        .update({
          nombre: nombreLimpio,
          apellidos: apellidosLimpio
        })
        .eq('id', this.usuario.id);

      if (error) throw error;

      this.usuario = {
        ...this.usuario,
        nombre: nombreLimpio,
        apellidos: apellidosLimpio
      };

      this.editando = false;
      this.exitoMsg = 'Tu información fue actualizada correctamente.';
    } catch (err: any) {
      console.error('Error al actualizar perfil:', err);
      this.errorMsg = err.message || 'No se pudieron guardar los cambios. Intenta de nuevo.';
    } finally {
      this.guardando = false;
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
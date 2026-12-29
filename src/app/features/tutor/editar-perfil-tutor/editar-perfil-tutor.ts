import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

@Component({
  selector: 'app-editar-perfil-tutor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './editar-perfil-tutor.html',
  styleUrl: './editar-perfil-tutor.css'
})
export class EditarPerfilTutor implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  usuario: any = null;
  materiaId: string | null = null;
  editando = false;
  busqueda = '';

  // Campos base
  nombre = '';
  apellidos = '';
  correo = '';
  universidad = '';
  carrera = '';
  semestre: number | string = '';

  // Campos propios del Tutor
  materia = '';
  modalidad = 'Presencial';
  precio: number | string = '';

  // Copia original para detectar cambios
  private original = {
    nombre: '',
    apellidos: '',
    materia: '',
    modalidad: 'Presencial',
    precio: ''
  };

  // Estados de UI / UX
  cargando = true;
  guardando = false;
  errorMsg = '';
  exitoMsg = '';
  mostrarModalLogout = false;
  cerrandoSesion = false;

  get formularioValido(): boolean {
    const precioNum = Number(this.precio);
    return (
      !!this.nombre.trim() &&
      !!this.apellidos.trim() &&
      !!this.materia.trim() &&
      !!this.modalidad &&
      this.precio !== '' &&
      !Number.isNaN(precioNum) &&
      precioNum >= 0
    );
  }

  get hayCambios(): boolean {
    return (
      this.nombre.trim() !== this.original.nombre ||
      this.apellidos.trim() !== this.original.apellidos ||
      this.materia.trim() !== this.original.materia ||
      this.modalidad !== this.original.modalidad ||
      String(this.precio).trim() !== this.original.precio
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

      const userId = session.user.id;

      // 1. Perfil base
      const { data: perfil, error: perfilError } =
        await this.supabaseService.supabase
          .from('perfiles')
          .select('*')
          .eq('id', userId)
          .single();

      if (perfilError || !perfil) {
        throw new Error('No se pudo cargar la información de tu perfil.');
      }

      // 2. Información del tutor
      const { data: tutorInfo } = await this.supabaseService.supabase
        .from('tutores_info')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      // 3. Materia principal activa
      const { data: materias } = await this.supabaseService.supabase
        .from('materias_tutor')
        .select('*')
        .eq('tutor_id', userId)
        .eq('activa', true)
        .limit(1);

      const matPrincipal = materias && materias.length > 0 ? materias[0] : null;
      this.materiaId = matPrincipal?.id || null;

      this.usuario = perfil;

      this.nombre = perfil.nombre || '';
      this.apellidos = perfil.apellidos || '';
      this.correo = perfil.correo || '';
      this.universidad = perfil.universidad || '';
      this.carrera = perfil.carrera || '';
      this.semestre = perfil.semestre ?? '';

      this.materia = matPrincipal?.nombre || '';
      this.modalidad = matPrincipal?.modalidad || tutorInfo?.modalidad || 'Presencial';
      this.precio = matPrincipal?.precio_hora ?? tutorInfo?.precio_hora ?? '';

      this.guardarCopiaOriginal();
    } catch (err: any) {
      console.error('Error al cargar perfil del tutor:', err);
      this.errorMsg = err.message || 'Ocurrió un error al cargar tu perfil.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  private guardarCopiaOriginal(): void {
    this.original = {
      nombre: this.nombre.trim(),
      apellidos: this.apellidos.trim(),
      materia: this.materia.trim(),
      modalidad: this.modalidad,
      precio: String(this.precio).trim()
    };
  }

  private restaurarOriginal(): void {
    this.nombre = this.original.nombre;
    this.apellidos = this.original.apellidos;
    this.materia = this.original.materia;
    this.modalidad = this.original.modalidad;
    this.precio = this.original.precio;
  }

  activarEdicion(): void {
    this.errorMsg = '';
    this.exitoMsg = '';
    this.editando = true;
  }

  cancelarEdicion(): void {
    this.restaurarOriginal();
    this.errorMsg = '';
    this.editando = false;
  }

  async guardarCambios(): Promise<void> {
    this.errorMsg = '';
    this.exitoMsg = '';

    if (!this.formularioValido) {
      this.errorMsg = 'Revisa que todos los campos editables sean válidos.';
      return;
    }

    if (!this.hayCambios) {
      this.editando = false;
      return;
    }

    this.guardando = true;
    this.cdr.detectChanges();

    try {
      const userId = this.usuario.id;
      const nombreLimpio = this.nombre.trim();
      const apellidosLimpio = this.apellidos.trim();
      const materiaLimpia = this.materia.trim();
      const precioNum = Number(this.precio);

      // 1. Actualizar perfiles
      const { error: perfilError } = await this.supabaseService.supabase
        .from('perfiles')
        .update({
          nombre: nombreLimpio,
          apellidos: apellidosLimpio
        })
        .eq('id', userId);

      if (perfilError) throw perfilError;

      // 2. Actualizar o crear tutores_info
      const { error: infoError } = await this.supabaseService.supabase
        .from('tutores_info')
        .upsert({
          id: userId,
          modalidad: this.modalidad,
          precio_hora: precioNum,
          aprobado: true
        });

      if (infoError) throw infoError;

      // 3. Actualizar o crear materia principal en materias_tutor
      if (this.materiaId) {
        const { error: matError } = await this.supabaseService.supabase
          .from('materias_tutor')
          .update({
            nombre: materiaLimpia,
            modalidad: this.modalidad,
            precio_hora: precioNum
          })
          .eq('id', this.materiaId)
          .eq('tutor_id', userId);

        if (matError) throw matError;
      } else {
        const { data: nuevaMat, error: matInsertError } =
          await this.supabaseService.supabase
            .from('materias_tutor')
            .insert({
              tutor_id: userId,
              nombre: materiaLimpia,
              modalidad: this.modalidad,
              precio_hora: precioNum,
              activa: true
            })
            .select('id')
            .single();

        if (matInsertError) throw matInsertError;
        this.materiaId = nuevaMat?.id || null;
      }

      this.usuario = {
        ...this.usuario,
        nombre: nombreLimpio,
        apellidos: apellidosLimpio
      };

      this.guardarCopiaOriginal();
      this.editando = false;
      this.exitoMsg = 'Tu perfil de tutor fue actualizado correctamente.';
    } catch (err: any) {
      console.error('Error al actualizar perfil del tutor:', err);
      this.errorMsg = err.message || 'No se pudieron guardar los cambios. Intenta de nuevo.';
    } finally {
      this.guardando = false;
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
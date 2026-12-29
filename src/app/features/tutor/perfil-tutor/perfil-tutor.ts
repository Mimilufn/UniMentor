import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

interface TutorDetalle {
  id: string;
  nombre: string;
  apellidos: string;
  correo: string;
  universidad: string;
  carrera: string;
  materia: string;
  modalidad: string;
  precio: number;
}

@Component({
  selector: 'app-perfil-tutor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './perfil-tutor.html',
  styleUrl: './perfil-tutor.css'
})
export class PerfilTutor implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  tutor: TutorDetalle | null = null;
  alumno: any = null;
  busqueda = '';

  // Estados de UI / UX
  cargando = true;
  enviando = false;
  errorMsg = '';
  mostrarModalExito = false;
  mostrarModalLogout = false;
  cerrandoSesion = false;

  async ngOnInit(): Promise<void> {
    await this.cargarDatos();
  }

  async cargarDatos(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      const tutorId = this.route.snapshot.queryParamMap.get('id');
      if (!tutorId) {
        this.router.navigate(['/alumno/buscar-tutores']);
        return;
      }

      // 1. Obtener sesión del alumno actual
      const { data: { session } } =
        await this.supabaseService.supabase.auth.getSession();

      if (session?.user) {
        const { data: perfilAlumno } = await this.supabaseService.supabase
          .from('perfiles')
          .select('id, nombre, apellidos, correo')
          .eq('id', session.user.id)
          .single();

        this.alumno = perfilAlumno || { id: session.user.id };
      }

      // 2. Obtener perfil del tutor
      const { data: perfilTutor, error: perfilError } =
        await this.supabaseService.supabase
          .from('perfiles')
          .select('id, nombre, apellidos, correo, universidad, carrera')
          .eq('id', tutorId)
          .single();

      if (perfilError || !perfilTutor) {
        throw new Error('No se encontró el perfil del tutor.');
      }

      // 3. Obtener info del tutor
      const { data: tutorInfo } = await this.supabaseService.supabase
        .from('tutores_info')
        .select('modalidad, precio_hora')
        .eq('id', tutorId)
        .maybeSingle();

      // 4. Obtener materia principal activa
      const { data: materias } = await this.supabaseService.supabase
        .from('materias_tutor')
        .select('nombre, modalidad, precio_hora')
        .eq('tutor_id', tutorId)
        .eq('activa', true)
        .limit(1);

      const matPrincipal = materias && materias.length > 0 ? materias[0] : null;

      this.tutor = {
        id: perfilTutor.id,
        nombre: perfilTutor.nombre || '',
        apellidos: perfilTutor.apellidos || '',
        correo: perfilTutor.correo || '',
        universidad: perfilTutor.universidad || '-',
        carrera: perfilTutor.carrera || '-',
        materia: matPrincipal?.nombre || 'General',
        modalidad: matPrincipal?.modalidad || tutorInfo?.modalidad || 'En línea',
        precio: Number(matPrincipal?.precio_hora ?? tutorInfo?.precio_hora ?? 0)
      };
    } catch (err: any) {
      console.error('Error al cargar perfil del tutor:', err);
      this.errorMsg = err.message || 'No pudimos cargar la información del tutor.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  async solicitarTutoria(): Promise<void> {
    this.errorMsg = '';

    if (!this.alumno?.id) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.tutor) return;

    this.enviando = true;
    this.cdr.detectChanges();

    try {
      const { error } = await this.supabaseService.supabase
        .from('solicitudes')
        .insert({
          alumno_id: this.alumno.id,
          tutor_id: this.tutor.id,
          materia: this.tutor.materia,
          modalidad: this.tutor.modalidad,
          precio: this.tutor.precio,
          estado: 'Pendiente'
        });

      if (error) throw error;

      this.mostrarModalExito = true;
    } catch (err: any) {
      console.error('Error al solicitar tutoría:', err);
      this.errorMsg = err.message || 'No se pudo enviar tu solicitud. Intenta de nuevo.';
    } finally {
      this.enviando = false;
      this.cdr.detectChanges();
    }
  }

  irAMisTutorias(): void {
    this.mostrarModalExito = false;
    this.router.navigate(['/alumno/mis-tutorias']);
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
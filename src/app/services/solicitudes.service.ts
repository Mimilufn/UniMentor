import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase';
import {
  CrearSolicitudDto,
  EstadoSolicitud,
  SolicitudAlumnoItem,
  SolicitudTutorItem
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class SolicitudesService {
  private supabaseService = inject(SupabaseService);

  private get client() {
    return this.supabaseService.supabase;
  }

  async listarPorAlumno(alumnoId: string): Promise<SolicitudAlumnoItem[]> {
    const { data: solicitudes, error } = await this.client
      .from('solicitudes')
      .select('*')
      .eq('alumno_id', alumnoId);

    if (error) throw error;

    const lista = solicitudes || [];
    const tutorIds = [...new Set(lista.map((s: any) => s.tutor_id).filter(Boolean))];

    const mapaTutores = new Map<string, string>();
    if (tutorIds.length > 0) {
      const { data: perfiles } = await this.client
        .from('perfiles')
        .select('id, nombre, apellidos')
        .in('id', tutorIds);

      (perfiles || []).forEach((p: any) => {
        mapaTutores.set(p.id, `${p.nombre || ''} ${p.apellidos || ''}`.trim());
      });
    }

    return lista.map((s: any) => ({
      id: s.id,
      tutor_id: s.tutor_id,
      tutorNombre: s.tutor_nombre || mapaTutores.get(s.tutor_id) || 'Tutor UniMentor',
      materia: s.materia || 'Materia no especificada',
      modalidad: s.modalidad || 'En línea',
      precio: Number(s.precio || 0),
      fecha: s.fecha_solicitud || s.created_at || '',
      estado: (s.estado || 'Pendiente') as EstadoSolicitud
    }));
  }

  async listarPorTutor(tutorId: string): Promise<SolicitudTutorItem[]> {
    const { data: solicitudes, error } = await this.client
      .from('solicitudes')
      .select('*')
      .eq('tutor_id', tutorId);

    if (error) throw error;

    const lista = solicitudes || [];
    const alumnoIds = [...new Set(lista.map((s: any) => s.alumno_id).filter(Boolean))];

    const mapaAlumnos = new Map<string, { nombre: string; correo: string }>();
    if (alumnoIds.length > 0) {
      const { data: perfiles } = await this.client
        .from('perfiles')
        .select('id, nombre, apellidos, correo')
        .in('id', alumnoIds);

      (perfiles || []).forEach((p: any) => {
        mapaAlumnos.set(p.id, {
          nombre: `${p.nombre || ''} ${p.apellidos || ''}`.trim() || 'Alumno UniMentor',
          correo: p.correo || '-'
        });
      });
    }

    return lista.map((s: any) => {
      const alumno = mapaAlumnos.get(s.alumno_id);
      return {
        id: s.id,
        alumno_id: s.alumno_id,
        alumnoNombre: s.alumno_nombre || alumno?.nombre || 'Alumno UniMentor',
        correoAlumno: s.correo_alumno || alumno?.correo || '-',
        materia: s.materia || 'Materia no especificada',
        modalidad: s.modalidad || 'En línea',
        precio: Number(s.precio || 0),
        fecha: s.fecha_solicitud || s.created_at || '',
        estado: (s.estado || 'Pendiente') as EstadoSolicitud
      };
    });
  }

  async crear(dto: CrearSolicitudDto): Promise<void> {
    const { error } = await this.client.from('solicitudes').insert({
      alumno_id: dto.alumno_id,
      tutor_id: dto.tutor_id,
      materia: dto.materia,
      modalidad: dto.modalidad,
      precio: dto.precio,
      estado: dto.estado ?? 'Pendiente'
    });

    if (error) throw error;
  }

  async actualizarEstadoTutor(
    solicitudId: string,
    tutorId: string,
    estado: EstadoSolicitud
  ): Promise<void> {
    const { error } = await this.client
      .from('solicitudes')
      .update({ estado })
      .eq('id', solicitudId)
      .eq('tutor_id', tutorId);

    if (error) throw error;
  }

  async actualizarEstadoAlumno(
    solicitudId: string,
    alumnoId: string,
    estado: EstadoSolicitud
  ): Promise<void> {
    const { error } = await this.client
      .from('solicitudes')
      .update({ estado })
      .eq('id', solicitudId)
      .eq('alumno_id', alumnoId);

    if (error) throw error;
  }

  async cancelarPorAlumno(solicitudId: string, alumnoId: string): Promise<void> {
    const { error } = await this.client
      .from('solicitudes')
      .delete()
      .eq('id', solicitudId)
      .eq('alumno_id', alumnoId);

    if (error) throw error;
  }
}
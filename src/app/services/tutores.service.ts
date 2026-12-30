import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase';
import {
  MateriaTutor,
  ModalidadTutoria,
  TutorDetalle,
  TutorInfo,
  TutorListado
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class TutoresService {
  private supabaseService = inject(SupabaseService);

  private get client() {
    return this.supabaseService.supabase;
  }

  async listarTutores(): Promise<TutorListado[]> {
    const { data: perfiles, error: perfilesError } = await this.client
      .from('perfiles')
      .select('id, nombre, apellidos, correo, universidad, carrera, semestre')
      .eq('tipo', 'tutor');

    if (perfilesError) throw perfilesError;

    const { data: infos } = await this.client
      .from('tutores_info')
      .select('id, modalidad, precio_hora, aprobado');

    const { data: materias } = await this.client
      .from('materias_tutor')
      .select('id, tutor_id, nombre, precio_hora, modalidad, activa')
      .eq('activa', true);

    const mapaInfo = new Map<string, TutorInfo>(
      (infos || []).map((i: any) => [i.id, i as TutorInfo])
    );

    const mapaMaterias = new Map<string, MateriaTutor[]>();
    (materias || []).forEach((m: any) => {
      const lista = mapaMaterias.get(m.tutor_id) || [];
      lista.push(m as MateriaTutor);
      mapaMaterias.set(m.tutor_id, lista);
    });

    return (perfiles || []).map((p: any) => {
      const info = mapaInfo.get(p.id);
      const mats = mapaMaterias.get(p.id) || [];
      const matPrincipal = mats[0];

      return {
        id: p.id,
        nombre: p.nombre || '',
        apellidos: p.apellidos || '',
        correo: p.correo || '',
        universidad: p.universidad || '',
        carrera: p.carrera || '',
        semestre: p.semestre ?? null,
        avatar_url: p.avatar_url || null,
        materia: matPrincipal?.nombre || 'General',
        materias: mats.map(m => m.nombre),
        modalidad: (matPrincipal?.modalidad || info?.modalidad || 'En línea') as ModalidadTutoria,
        precio: Number(matPrincipal?.precio_hora ?? info?.precio_hora ?? 0)
      };
    });
  }

  async obtenerDetalleTutor(tutorId: string): Promise<TutorDetalle> {
    const { data: perfil, error: perfilError } = await this.client
      .from('perfiles')
      .select('id, nombre, apellidos, correo, universidad, carrera, semestre')
      .eq('id', tutorId)
      .single();

    if (perfilError || !perfil) {
      throw new Error('No se encontró el perfil del tutor.');
    }

    const { data: info } = await this.client
      .from('tutores_info')
      .select('*')
      .eq('id', tutorId)
      .maybeSingle();

    const { data: materias } = await this.client
      .from('materias_tutor')
      .select('*')
      .eq('tutor_id', tutorId)
      .eq('activa', true);

    const mats = (materias || []) as MateriaTutor[];
    const matPrincipal = mats[0];

    return {
      id: perfil.id,
      nombre: perfil.nombre || '',
      apellidos: perfil.apellidos || '',
      correo: perfil.correo || '',
      universidad: perfil.universidad || '-',
      carrera: perfil.carrera || '-',
      semestre: perfil.semestre ?? null,
      materia: matPrincipal?.nombre || 'General',
      materias: mats.map(m => m.nombre),
      materiasDetalle: mats,
      modalidad: (matPrincipal?.modalidad || info?.modalidad || 'En línea') as ModalidadTutoria,
      precio: Number(matPrincipal?.precio_hora ?? info?.precio_hora ?? 0),
      descripcion: info?.descripcion || '',
      experiencia: info?.experiencia || ''
    };
  }

  async guardarInfoTutor(
    tutorId: string,
    payload: {
      modalidad: ModalidadTutoria;
      precio_hora: number;
      descripcion?: string;
      experiencia?: string;
    }
  ): Promise<void> {
    const { error } = await this.client
      .from('tutores_info')
      .upsert({
        id: tutorId,
        modalidad: payload.modalidad,
        precio_hora: payload.precio_hora,
        descripcion: payload.descripcion ?? null,
        experiencia: payload.experiencia ?? null,
        aprobado: true
      });

    if (error) throw error;
  }

  async guardarMateriaPrincipal(
    tutorId: string,
    materiaId: string | null,
    payload: {
      nombre: string;
      modalidad: ModalidadTutoria;
      precio_hora: number;
    }
  ): Promise<string | null> {
    if (materiaId) {
      const { error } = await this.client
        .from('materias_tutor')
        .update({
          nombre: payload.nombre.trim(),
          modalidad: payload.modalidad,
          precio_hora: payload.precio_hora
        })
        .eq('id', materiaId)
        .eq('tutor_id', tutorId);

      if (error) throw error;
      return materiaId;
    }

    const { data, error } = await this.client
      .from('materias_tutor')
      .insert({
        tutor_id: tutorId,
        nombre: payload.nombre.trim(),
        modalidad: payload.modalidad,
        precio_hora: payload.precio_hora,
        activa: true
      })
      .select('id')
      .single();

    if (error) throw error;
    return data?.id || null;
  }
}
import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase';
import {
  ActualizarPerfilAlumnoDto,
  ActualizarPerfilTutorDto,
  Perfil
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class PerfilService {
  private supabaseService = inject(SupabaseService);

  private get client() {
    return this.supabaseService.supabase;
  }

  async obtenerPorId(userId: string): Promise<Perfil> {
    const { data, error } = await this.client
      .from('perfiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'No se pudo cargar el perfil.');
    }

    return data as Perfil;
  }

  async actualizarAlumno(
    userId: string,
    payload: ActualizarPerfilAlumnoDto
  ): Promise<Perfil> {
    const { data, error } = await this.client
      .from('perfiles')
      .update({
        nombre: payload.nombre.trim(),
        apellidos: payload.apellidos.trim(),
        universidad: payload.universidad?.trim(),
        carrera: payload.carrera?.trim(),
        semestre: payload.semestre ?? null,
        telefono: payload.telefono?.trim() || null
      })
      .eq('id', userId)
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'No se pudo actualizar el perfil.');
    }

    return data as Perfil;
  }

  async actualizarTutorBase(
    userId: string,
    payload: ActualizarPerfilTutorDto
  ): Promise<Perfil> {
    const { data, error } = await this.client
      .from('perfiles')
      .update({
        nombre: payload.nombre.trim(),
        apellidos: payload.apellidos.trim(),
        telefono: payload.telefono?.trim() || null
      })
      .eq('id', userId)
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'No se pudo actualizar el perfil del tutor.');
    }

    return data as Perfil;
  }
}
export type RolUsuario = 'alumno' | 'tutor' | 'admin';

export type ModalidadTutoria = 'Presencial' | 'En línea' | 'Ambas';

export interface Perfil {
  id: string;
  tipo: RolUsuario;
  nombre: string;
  apellidos: string;
  correo: string;
  universidad: string;
  carrera: string;
  semestre?: number | null;
  telefono?: string | null;
  avatar_url?: string | null;
  created_at?: string;
}

export interface ActualizarPerfilAlumnoDto {
  nombre: string;
  apellidos: string;
  universidad?: string;
  carrera?: string;
  semestre?: number | null;
  telefono?: string | null;
}

export interface ActualizarPerfilTutorDto {
  nombre: string;
  apellidos: string;
  telefono?: string | null;
}
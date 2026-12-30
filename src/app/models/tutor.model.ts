import { ModalidadTutoria } from './perfil.model';

export interface TutorInfo {
  id: string;
  modalidad: ModalidadTutoria;
  precio_hora: number;
  aprobado: boolean;
  descripcion?: string | null;
  experiencia?: string | null;
  calificacion_promedio?: number;
  total_asesorias?: number;
}

export interface MateriaTutor {
  id: string;
  tutor_id: string;
  nombre: string;
  precio_hora: number;
  modalidad: ModalidadTutoria;
  activa: boolean;
}

/** Modelo combinado para las tarjetas de BuscarTutores */
export interface TutorListado {
  id: string;
  nombre: string;
  apellidos: string;
  correo: string;
  universidad: string;
  carrera: string;
  semestre?: number | null;
  avatar_url?: string | null;
  materia: string;
  materias: string[];
  modalidad: ModalidadTutoria;
  precio: number;
  calificacion?: number;
  totalAsesorias?: number;
}

/** Modelo completo para la vista PerfilTutor */
export interface TutorDetalle extends TutorListado {
  descripcion: string;
  experiencia: string;
  materiasDetalle: MateriaTutor[];
}

export interface FiltrosTutor {
  busqueda: string;
  universidad: string;
  carrera: string;
  semestre: string;
  modalidad: '' | ModalidadTutoria;
  precioMin: number | string;
  precioMax: number | string;
  ordenarPor: 'recientes' | 'precio_asc' | 'precio_desc' | 'nombre';
}
import { ModalidadTutoria } from './perfil.model';

export type EstadoSolicitud =
  | 'Pendiente'
  | 'Aceptada'
  | 'Rechazada'
  | 'Finalizada'
  | 'Cancelada';

export interface SolicitudDb {
  id: string;
  alumno_id: string;
  tutor_id: string;
  materia: string;
  modalidad: ModalidadTutoria;
  precio: number;
  estado: EstadoSolicitud;
  fecha_solicitud?: string;
  created_at?: string;
}

/** Vista enriquecida para el Alumno (MisTutorias) */
export interface SolicitudAlumnoItem {
  id: string;
  tutor_id: string;
  tutorNombre: string;
  materia: string;
  modalidad: ModalidadTutoria;
  precio: number;
  fecha: string;
  estado: EstadoSolicitud;
}

/** Vista enriquecida para el Tutor (DashboardTutor y Solicitudes) */
export interface SolicitudTutorItem {
  id: string;
  alumno_id: string;
  alumnoNombre: string;
  correoAlumno: string;
  materia: string;
  modalidad: ModalidadTutoria;
  precio: number;
  fecha: string;
  estado: EstadoSolicitud;
}

export interface CrearSolicitudDto {
  alumno_id: string;
  tutor_id: string;
  materia: string;
  modalidad: ModalidadTutoria;
  precio: number;
  estado?: EstadoSolicitud;
}
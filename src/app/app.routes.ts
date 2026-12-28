import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { Registro } from './features/auth/registro/registro';
import { DashboardAlumno } from './features/alumno/dashboard-alumno/dashboard-alumno';
import { PerfilAlumno } from './features/alumno/perfil-alumno/perfil-alumno';
import { BuscarTutores } from './features/alumno/buscar-tutores/buscar-tutores';
import { MisTutorias } from './features/alumno/mis-tutorias/mis-tutorias';
import { DashboardTutor } from './features/tutor/dashboard-tutor/dashboard-tutor';
import { PerfilTutor } from './features/tutor/perfil-tutor/perfil-tutor';
import { EditarPerfilTutor } from './features/tutor/editar-perfil-tutor/editar-perfil-tutor';
import { Solicitudes } from './features/tutor/solicitudes/solicitudes';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },

  // Alumno
  { path: 'alumno/dashboard', component: DashboardAlumno },
  { path: 'alumno/perfil', component: PerfilAlumno },
  { path: 'alumno/buscar-tutores', component: BuscarTutores },
  { path: 'alumno/mis-tutorias', component: MisTutorias },

  // Tutor
  { path: 'tutor/dashboard', component: DashboardTutor },
  { path: 'tutor/perfil', component: PerfilTutor },
  { path: 'tutor/editar-perfil', component: EditarPerfilTutor },
  { path: 'tutor/solicitudes', component: Solicitudes },

  { path: '**', redirectTo: 'login' }
];
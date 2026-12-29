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
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';



export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'registro', component: Registro, canActivate: [guestGuard] },

  // Alumno (protegidas)
  {
    path: 'alumno/dashboard',
    component: DashboardAlumno,
    canActivate: [authGuard],
    data: { rol: 'alumno' }
  },
  {
    path: 'alumno/perfil',
    component: PerfilAlumno,
    canActivate: [authGuard],
    data: { rol: 'alumno' }
  },
  {
    path: 'alumno/buscar-tutores',
    component: BuscarTutores,
    canActivate: [authGuard],
    data: { rol: 'alumno' }
  },
  {
    path: 'alumno/mis-tutorias',
    component: MisTutorias,
    canActivate: [authGuard],
    data: { rol: 'alumno' }
  },

  // Tutor (protegidas)
  {
    path: 'tutor/dashboard',
    component: DashboardTutor,
    canActivate: [authGuard],
    data: { rol: 'tutor' }
  },
  {
    path: 'tutor/perfil',
    component: PerfilTutor,
    canActivate: [authGuard]
  },
  {
    path: 'tutor/editar-perfil',
    component: EditarPerfilTutor,
    canActivate: [authGuard],
    data: { rol: 'tutor' }
  },
  {
    path: 'tutor/solicitudes',
    component: Solicitudes,
    canActivate: [authGuard],
    data: { rol: 'tutor' }
  },

  { path: '**', redirectTo: 'login' }
  // ...

];

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-perfil-alumno',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './perfil-alumno.html',
  styleUrl: './perfil-alumno.css'
})
export class PerfilAlumno implements OnInit {
  private router = inject(Router);

  usuario: any = null;
  editando = false;

  nombre = '';
  apellidos = '';
  correo = '';
  universidad = '';
  carrera = '';
  semestre: number | string = '';

  ngOnInit(): void {
    const sesion = localStorage.getItem('sesionActiva');
    if (!sesion) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuario = JSON.parse(sesion);
    this.nombre = this.usuario.nombre || '';
    this.apellidos = this.usuario.apellidos || '';
    this.correo = this.usuario.correo || '';
    this.universidad = this.usuario.universidad || '';
    this.carrera = this.usuario.carrera || '';
    this.semestre = this.usuario.semestre || '';
  }

  activarEdicion(): void {
    this.editando = true;
  }

  guardarCambios(): void {
    const correoOriginal = this.usuario.correo;

    this.usuario.nombre = this.nombre.trim();
    this.usuario.apellidos = this.apellidos.trim();
    this.usuario.correo = this.correo.trim();

    localStorage.setItem('sesionActiva', JSON.stringify(this.usuario));

    let usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    usuarios = usuarios.map((u: any) => {
      if (u.tipo === this.usuario.tipo && u.correo === correoOriginal) {
        return this.usuario;
      }
      return u;
    });

    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    this.editando = false;
    alert('Información actualizada correctamente.');
  }

  cerrarSesion(): void {
    localStorage.removeItem('sesionActiva');
    this.router.navigate(['/login']);
  }
}
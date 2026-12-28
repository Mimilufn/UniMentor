import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  private router = inject(Router);

  // Campos base
  tipo = '';
  nombre = '';
  apellidos = '';
  correo = '';
  password = '';
  confirmarPassword = '';

  // Campos específicos
  universidad = '';
  carrera = '';
  semestre: number | string = '';
  materia = '';
  modalidad = '';
  precio: number | string = '';

  onSubmit() {
    const nombreLimpio = this.nombre.trim();
    const apellidosLimpio = this.apellidos.trim();
    const correoLimpio = this.correo.trim();

    // Validación de campos base
    if (!nombreLimpio || !apellidosLimpio || !correoLimpio || !this.password || !this.confirmarPassword || !this.tipo) {
      alert('Completa todos los campos principales.');
      return;
    }

    if (this.password !== this.confirmarPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    // Validaciones específicas
    if (this.tipo === 'alumno') {
      if (!this.universidad.trim() || !this.carrera.trim() || !this.semestre) {
        alert('Completa toda la información del alumno.');
        return;
      }
    }

    if (this.tipo === 'tutor') {
      if (!this.universidad.trim() || !this.carrera.trim() || !this.materia.trim() || !this.modalidad || !this.precio) {
        alert('Completa toda la información del tutor.');
        return;
      }
    }

    // Construcción del objeto usuario
    const usuario = {
      tipo: this.tipo,
      nombre: nombreLimpio,
      apellidos: apellidosLimpio,
      correo: correoLimpio,
      password: this.password,
      universidad: this.universidad.trim(),
      carrera: this.carrera.trim(),
      semestre: this.semestre.toString().trim(),
      materia: this.materia.trim(),
      modalidad: this.modalidad,
      precio: this.precio.toString().trim()
    };

    // Obtener lista en localStorage
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');

    // Verificar si el correo ya existe
    const existeCorreo = usuarios.some((u: any) => u.correo === correoLimpio);
    if (existeCorreo) {
      alert('Ya existe una cuenta registrada con este correo.');
      return;
    }

    // Guardar nuevo usuario
    usuarios.push(usuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    alert('¡Registro exitoso!');
    this.router.navigate(['/login']);
  }
}
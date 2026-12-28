import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private router = inject(Router);

  correo = '';
  password = '';
  rememberMe = false;

  onSubmit() {
    const correoLimpio = this.correo.trim();

    if (correoLimpio === '' || this.password === '') {
      alert('Completa todos los campos.');
      return;
    }

    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find((u: any) => u.correo === correoLimpio);

    if (!usuario) {
      alert('El correo electrónico no está registrado.');
      return;
    }

    if (usuario.password !== this.password) {
      alert('La contraseña es incorrecta.');
      return;
    }

    localStorage.setItem('sesionActiva', JSON.stringify(usuario));

    if (usuario.tipo === 'alumno') {
      this.router.navigate(['/alumno/dashboard']);
    } else {
      this.router.navigate(['/tutor/dashboard']);
    }
  }
}
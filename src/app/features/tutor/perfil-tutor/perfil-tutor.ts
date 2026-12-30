import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { TutoresService } from '../../../services/tutores.service';
import { SolicitudesService } from '../../../services/solicitudes.service';
import { TutorDetalle } from '../../../models';
import { AppLayout } from '../../../shared/app-layout/app-layout';
import { ModalConfirmacion } from '../../../shared/modal-confirmacion/modal-confirmacion';

@Component({
  selector: 'app-perfil-tutor',
  standalone: true,
  imports: [CommonModule, RouterLink, AppLayout, ModalConfirmacion],
  templateUrl: './perfil-tutor.html',
  styleUrl: './perfil-tutor.css'
})
export class PerfilTutor implements OnInit {
  private authService = inject(AuthService);
  private tutoresService = inject(TutoresService);
  private solicitudesService = inject(SolicitudesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  tutor: TutorDetalle | null = null;
  alumnoId = '';
  busqueda = '';

  cargando = true;
  enviando = false;
  errorMsg = '';
  mostrarModalExito = false;

  async ngOnInit(): Promise<void> {
    await this.cargarDatos();
  }

  async cargarDatos(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      const tutorId = this.route.snapshot.queryParamMap.get('id');
      if (!tutorId) {
        this.router.navigate(['/alumno/buscar-tutores']);
        return;
      }

      const id = await this.authService.getUsuarioActualId();
      if (id) {
        this.alumnoId = id;
      }

      this.tutor = await this.tutoresService.obtenerDetalleTutor(tutorId);
    } catch (err: any) {
      console.error('Error al cargar perfil del tutor:', err);
      this.errorMsg = err?.message || 'No pudimos cargar la información del tutor.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  async solicitarTutoria(): Promise<void> {
    this.errorMsg = '';

    if (!this.alumnoId) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.tutor) return;

    this.enviando = true;
    this.cdr.detectChanges();

    try {
      await this.solicitudesService.crear({
        alumno_id: this.alumnoId,
        tutor_id: this.tutor.id,
        materia: this.tutor.materia,
        modalidad: this.tutor.modalidad,
        precio: this.tutor.precio,
        estado: 'Pendiente'
      });

      this.mostrarModalExito = true;
    } catch (err: any) {
      console.error('Error al solicitar tutoría:', err);
      this.errorMsg = err?.message || 'No se pudo enviar tu solicitud. Intenta de nuevo.';
    } finally {
      this.enviando = false;
      this.cdr.detectChanges();
    }
  }

  irAMisTutorias(): void {
    this.mostrarModalExito = false;
    this.router.navigate(['/alumno/mis-tutorias']);
  }

  buscarDesdeTopbar(termino: string): void {
    this.router.navigate(['/alumno/buscar-tutores'], {
      queryParams: termino ? { q: termino } : {}
    });
  }
}
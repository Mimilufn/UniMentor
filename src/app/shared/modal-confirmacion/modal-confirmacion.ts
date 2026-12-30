import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type TipoModal = 'danger' | 'success' | 'primary' | 'warning';

@Component({
  selector: 'app-modal-confirmacion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal-confirmacion.html',
  styleUrl: './modal-confirmacion.css'
})
export class ModalConfirmacion {
  @Input() visible = false;
  @Input() titulo = '¿Confirmar acción?';
  @Input() mensaje = '';
  @Input() textoConfirmar = 'Confirmar';
  @Input() textoCancelar = 'Cancelar';
  @Input() mostrarCancelar = true;
  @Input() icono = 'bi-question-circle';
  @Input() tipo: TipoModal = 'primary';
  @Input() cargando = false;

  @Output() confirmar = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();

  onConfirmar(): void {
    if (!this.cargando) {
      this.confirmar.emit();
    }
  }

  onCancelar(): void {
    if (!this.cargando) {
      this.cancelar.emit();
    }
  }
}
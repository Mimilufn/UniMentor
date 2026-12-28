import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditarPerfilTutor } from './editar-perfil-tutor';

describe('EditarPerfilTutor', () => {
  let component: EditarPerfilTutor;
  let fixture: ComponentFixture<EditarPerfilTutor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarPerfilTutor],
    }).compileComponents();

    fixture = TestBed.createComponent(EditarPerfilTutor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

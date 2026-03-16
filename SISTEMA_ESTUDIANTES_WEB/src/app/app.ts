import { Component } from '@angular/core';
import { EstudianteListComponent } from './components/estudiante-list/estudiante-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [EstudianteListComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}

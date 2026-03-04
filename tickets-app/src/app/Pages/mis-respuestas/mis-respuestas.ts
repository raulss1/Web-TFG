import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { HeaderComponent } from '../../Components/header/header';
import { MenuComponent } from '../../Components/menu/menu';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mis-respuestas',
  imports: [CommonModule, HeaderComponent, MenuComponent, FormsModule],
  templateUrl: './mis-respuestas.html',
  styleUrl: './mis-respuestas.css',
})
export class MisRespuestasPage {

}

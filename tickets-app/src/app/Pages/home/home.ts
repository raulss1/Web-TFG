import { Component } from '@angular/core';
import { MenuComponent } from '../../Components/menu/menu';
import { HeaderComponent } from '../../Components/header/header';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [MenuComponent, HeaderComponent, CommonModule, RouterOutlet],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

}

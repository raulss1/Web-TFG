import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HttpService } from './Services/Http/http-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('tickets-app');
}

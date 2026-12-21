import { Component } from '@angular/core'
import { RouterOutlet } from '@angular/router'

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <a class="skip" href="#main" (click)="$event.preventDefault(); main.focus()">Skip to content</a>
    <div class="wrap">
      <main id="main" #main tabindex="-1"><router-outlet /></main>
    </div>
  `,
})
export class App {}

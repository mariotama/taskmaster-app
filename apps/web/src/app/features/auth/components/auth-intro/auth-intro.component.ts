import { Component } from '@angular/core';

/** What TaskMaster is, next to the login and registration forms. */
@Component({
  selector: 'app-auth-intro',
  standalone: true,
  templateUrl: './auth-intro.component.html',
  styleUrls: ['./auth-intro.component.scss'],
})
export class AuthIntroComponent {
  sample = [
    { title: 'Read for 20 minutes', xp: 10, coins: 5 },
    { title: 'Prepare the sprint demo', xp: 50, coins: 40 },
    { title: 'Morning workout', xp: 15, coins: 10 },
  ];
}

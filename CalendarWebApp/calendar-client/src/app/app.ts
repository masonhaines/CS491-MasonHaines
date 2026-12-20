import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { UserService } from './services/user';

// this is the root component for the application
// it is the first component that is loaded when the application starts
// It draws the banner, then the router shows the chosen page below it.
@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }
}

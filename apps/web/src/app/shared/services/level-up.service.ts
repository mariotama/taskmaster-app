import { Injectable, RendererFactory2, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LevelUpService {
  private renderer = inject(RendererFactory2).createRenderer(null, null);
  private levelUpOverlay: HTMLElement | null = null;

  // Observable to track when level up is showing
  private showingLevelUpSource = new BehaviorSubject<boolean>(false);
  showingLevelUp$ = this.showingLevelUpSource.asObservable();

  /**
   * Show the level up animation
   * @param level The new level achieved
   * @param duration Time in ms to show the animation (default: 5000ms)
   */
  showLevelUp(level: number, duration: number = 5000): void {
    // If already showing, remove first
    if (this.levelUpOverlay) {
      this.hideLevelUp();
    }

    // Create overlay
    this.levelUpOverlay = this.renderer.createElement('div');
    this.renderer.addClass(this.levelUpOverlay, 'level-up-overlay');

    // Create content
    const content = this.renderer.createElement('div');
    this.renderer.addClass(content, 'level-up-content');

    // Create the badge with the new level
    const badge = this.renderer.createElement('div');
    this.renderer.addClass(badge, 'hex');
    this.renderer.addClass(badge, 'level-up-badge');
    this.renderer.setProperty(badge, 'textContent', `${level}`);

    // Create level up title
    const title = this.renderer.createElement('h1');
    this.renderer.addClass(title, 'level-up-title');
    this.renderer.setProperty(title, 'textContent', 'Level up!');

    // Create message
    const message = this.renderer.createElement('p');
    this.renderer.addClass(message, 'level-up-message');
    this.renderer.setProperty(
      message,
      'textContent',
      `You are now level ${level}`
    );

    // Add all elements to the DOM
    this.renderer.appendChild(content, badge);
    this.renderer.appendChild(content, title);
    this.renderer.appendChild(content, message);
    this.renderer.appendChild(this.levelUpOverlay, content);
    this.renderer.appendChild(document.body, this.levelUpOverlay);

    // Add animation classes after a small delay to trigger animations
    setTimeout(() => {
      if (this.levelUpOverlay) {
        this.renderer.addClass(this.levelUpOverlay, 'show');
      }
    }, 50);

    // Update state
    this.showingLevelUpSource.next(true);

    // Auto-hide after duration
    setTimeout(() => this.hideLevelUp(), duration);
  }

  /**
   * Hide the level up animation
   */
  hideLevelUp(): void {
    if (this.levelUpOverlay) {
      // Add fade-out class
      this.renderer.addClass(this.levelUpOverlay, 'fade-out');

      // Remove from DOM after animation completes
      setTimeout(() => {
        if (this.levelUpOverlay) {
          this.renderer.removeChild(document.body, this.levelUpOverlay);
          this.levelUpOverlay = null;
          this.showingLevelUpSource.next(false);
        }
      }, 500); // Match the CSS animation duration
    }
  }
}

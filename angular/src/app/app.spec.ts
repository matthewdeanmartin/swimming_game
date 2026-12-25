import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { App } from './app';
import { SwimmingGameComponent } from './swimming-game.component';

describe('App', () => {
  beforeEach(() => {
    // jsdom has no canvas, and the loop would never let the page settle.
    const context = new Proxy({}, { get: () => () => undefined, set: () => true });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows the game', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('Swimming Simulator');
    expect(page.querySelector('canvas')?.width).toBe(1000);
    expect(page.querySelector('.modal')).toBeNull();
  });

  it('announces the result as soon as the race ends, and restarts on space', async () => {
    const fixture = TestBed.createComponent(SwimmingGameComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    // Nobody breathes, so both swimmers drown.
    for (let t = 0; t < 60 && fixture.componentInstance.gameState() === 'playing'; t += 0.1) {
      fixture.componentInstance.update(0.1, t);
    }
    await fixture.whenStable();
    expect(page.querySelector('.modal.drowned')?.textContent).toContain('EVERYONE DROWNED');

    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
    await fixture.whenStable();
    expect(page.querySelector('.modal')).toBeNull();
  });
});

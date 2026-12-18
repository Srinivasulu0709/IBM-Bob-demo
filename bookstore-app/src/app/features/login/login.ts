import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

const REMEMBER_KEY = 'bookstore_remember_email';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <div class="login-wrap">
      <div class="login-hero">
        <h1>BookNest</h1>
        <p>Discover your next favourite read. Thousands of titles, delivered to your door.</p>
        <ul>
          <li>Curated bestsellers</li>
          <li>Secure checkout</li>
          <li>Track your orders</li>
        </ul>
      </div>

      <div class="card login-card">
        <div class="tabs" role="tablist">
          <button type="button" role="tab" [class.active]="mode() === 'login'" (click)="setMode('login')">
            Sign in
          </button>
          <button type="button" role="tab" [class.active]="mode() === 'register'" (click)="setMode('register')">
            Create account
          </button>
        </div>

        @if (error()) {
          <div class="alert error" role="alert">{{ error() }}</div>
        }
        @if (info()) {
          <div class="alert info" role="status">{{ info() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (mode() === 'register') {
            <label for="name">Full name</label>
            <input id="name" type="text" formControlName="name" autocomplete="name" />
            @if (showError('name')) {
              <small class="field-error">Name must be at least 2 characters.</small>
            }
          }

          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" autocomplete="email" />
          @if (showError('email')) {
            <small class="field-error">Enter a valid email address.</small>
          }

          <label for="password">Password</label>
          <div class="password-row">
            <input
              id="password"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              [autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'"
            />
            <button type="button" class="btn-link" (click)="showPassword.set(!showPassword())">
              {{ showPassword() ? 'Hide' : 'Show' }}
            </button>
          </div>
          @if (showError('password')) {
            <small class="field-error">
              {{ mode() === 'register' ? 'Password must be at least 8 characters.' : 'Password is required.' }}
            </small>
          }

          @if (mode() === 'login') {
            <div class="row-between">
              <label class="checkbox">
                <input type="checkbox" formControlName="remember" /> Remember me
              </label>
              <button type="button" class="btn-link" (click)="forgot()">Forgot password?</button>
            </div>
          }

          <button class="btn primary block" type="submit" [disabled]="loading()">
            {{ loading() ? 'Please wait...' : mode() === 'login' ? 'Sign in' : 'Create account' }}
          </button>
        </form>

        @if (mode() === 'login') {
          <div class="demo-box">
            <span>Demo account</span>
            <code>demo&#64;bookstore.com / Demo&#64;1234</code>
            <button type="button" class="btn-link" (click)="fillDemo()">Use demo credentials</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .login-wrap { display: grid; grid-template-columns: 1fr 1fr; min-height: 100vh; }
    .login-hero { background: #1e3a5f; color: #fff; padding: 4rem 3rem; display: flex; flex-direction: column; justify-content: center; }
    .login-hero h1 { font-size: 2.6rem; margin: 0 0 1rem; }
    .login-hero ul { padding-left: 1.2rem; line-height: 2; }
    .login-card { align-self: center; justify-self: center; width: min(420px, 90%); }
    .tabs { display: flex; margin-bottom: 1rem; border-bottom: 1px solid #e5e7eb; }
    .tabs button { flex: 1; padding: .7rem; background: none; border: 0; border-bottom: 2px solid transparent; cursor: pointer; font-size: 1rem; color: #57606a; }
    .tabs button.active { color: #1e3a5f; border-color: #1e3a5f; font-weight: 600; }
    form { display: flex; flex-direction: column; gap: .35rem; }
    label { font-weight: 600; font-size: .9rem; margin-top: .6rem; }
    .password-row { display: flex; gap: .5rem; align-items: center; }
    .password-row input { flex: 1; }
    .row-between { display: flex; justify-content: space-between; align-items: center; margin: .6rem 0; }
    .checkbox { display: flex; gap: .4rem; align-items: center; font-weight: 400; margin: 0; }
    .checkbox input { width: auto; }
    .demo-box { margin-top: 1.2rem; padding: .8rem; background: #f7f8fa; border: 1px dashed #c8ccd1; border-radius: 6px; display: flex; flex-direction: column; gap: .3rem; font-size: .85rem; }
    @media (max-width: 800px) { .login-wrap { grid-template-columns: 1fr; } .login-hero { padding: 2rem; } }
  `,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly mode = signal<'login' | 'register'>('login');
  readonly showPassword = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly info = signal('');

  readonly form = this.fb.nonNullable.group({
    name: [''],
    email: [localStorage.getItem(REMEMBER_KEY) ?? '', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    remember: [!!localStorage.getItem(REMEMBER_KEY)],
  });

  constructor() {
    if (this.auth.isLoggedIn()) this.router.navigateByUrl('/books');
  }

  setMode(mode: 'login' | 'register'): void {
    this.mode.set(mode);
    this.error.set('');
    this.info.set('');
    const { name, password } = this.form.controls;
    name.setValidators(mode === 'register' ? [Validators.required, Validators.minLength(2)] : []);
    password.setValidators(
      mode === 'register' ? [Validators.required, Validators.minLength(8)] : [Validators.required],
    );
    name.updateValueAndValidity();
    password.updateValueAndValidity();
    this.form.markAsUntouched();
  }

  showError(field: 'name' | 'email' | 'password'): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.touched || c.dirty);
  }

  fillDemo(): void {
    this.form.patchValue({ email: 'demo@bookstore.com', password: 'Demo@1234' });
  }

  forgot(): void {
    this.error.set('');
    this.info.set('Password reset is not available in this demo. Use the demo account or create a new one.');
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { name, email, password, remember } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set('');
    this.info.set('');

    const request$ =
      this.mode() === 'login'
        ? this.auth.login(email, password)
        : this.auth.register(name, email, password);

    request$.subscribe({
      next: () => {
        if (remember) localStorage.setItem(REMEMBER_KEY, email);
        else localStorage.removeItem(REMEMBER_KEY);
        this.loading.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        // Only allow same-app relative redirects.
        this.router.navigateByUrl(returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/books');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.error ?? 'Something went wrong. Please try again.');
      },
    });
  }
}

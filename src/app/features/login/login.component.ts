import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '@core/services/auth.service';
import { ButtonComponent, CardComponent } from 'scada-ui';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ReactiveFormsModule, ButtonComponent, CardComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss'
})
export class LoginComponent {
    private auth = inject(AuthService);
    private router = inject(Router);
    private fb = inject(FormBuilder);

    public error = signal<string | null>(null);
    public loading = signal(false);
    public loginFailed = signal(false);

    public form = this.fb.nonNullable.group({
        username: ['', Validators.required],
        password: ['', Validators.required],
    });

    constructor() {
        // Re-enable the button as soon as the user edits the form.
        this.form.valueChanges.subscribe(() => this.loginFailed.set(false));
    }

    public submit(): void {
        if (this.form.invalid) return;
        this.loading.set(true);
        this.error.set(null);

        const { username, password } = this.form.getRawValue();
        this.auth.login(username, password).subscribe({
            next: () => {
                this.loading.set(false);
                this.router.navigate(['/engineer-console']);
            },
            error: () => {
                this.loading.set(false);
                this.loginFailed.set(true);
                this.error.set('Неверный логин или пароль');
            },
        });
    }
}

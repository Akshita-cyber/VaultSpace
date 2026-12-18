import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import './Auth.css';

function ResetPassword({ onComplete }) {

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    async function handleReset(e) {

        e.preventDefault();

        if (password.length < 6) {
            setError('Password must contain at least 6 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        setError('');

        try {

            const { error } = await supabase.auth.updateUser({
                password: password
            });

            if (error) throw error;

            setSuccess(true);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }
    }

    async function returnToLogin() {

        setLoading(true);
        setError('');

        const { error } = await supabase.auth.signOut();

        if (error) {
            setError(error.message);
            setLoading(false);
            return;
        }

        onComplete();
    }

    return (

        <main className="reset-page">

            <form
                className="auth-form reset-card"
                onSubmit={handleReset}
            >

                <div className="auth-brand">
                    <span className="auth-logo">V</span>
                    <h2>VaultSpace</h2>
                </div>

                <h1>Reset password</h1>

                {success ? (

                    <>

                        <p className="auth-success">
                            Your password has been updated successfully.
                        </p>

                        <button
                            type="button"
                            className="auth-submit"
                            disabled={loading}
                            onClick={returnToLogin}
                        >
                            Return to login
                        </button>

                    </>

                ) : (

                    <>

                        <p className="auth-subtitle">
                            Choose a new password for your account.
                        </p>

                        <label htmlFor="new-password">
                            New password
                        </label>

                        <input
                            id="new-password"
                            type="password"
                            value={password}
                            onChange={e =>
                                setPassword(e.target.value)
                            }
                            autoComplete="new-password"
                            minLength={6}
                            required
                        />

                        <label htmlFor="confirm-password">
                            Confirm password
                        </label>

                        <input
                            id="confirm-password"
                            type="password"
                            value={confirmPassword}
                            onChange={e =>
                                setConfirmPassword(e.target.value)
                            }
                            autoComplete="new-password"
                            minLength={6}
                            required
                        />

                        <button
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading
                                ? 'Updating...'
                                : 'Update password'}
                        </button>

                    </>

                )}

                {error && (
                    <p className="auth-error" role="alert">
                        {error}
                    </p>
                )}

            </form>

        </main>

    );
}

export default ResetPassword;
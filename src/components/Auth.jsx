import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import './Auth.css';

function Auth() {

    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    async function handleSubmit(e) {

        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setError('');
        setMessage('');

        try {

            if (isLogin) {

                const { error } =
                    await supabase.auth.signInWithPassword({
                        email: email.trim(),
                        password
                    });

                if (error) throw error;

            } else {

                const { data, error } =
                    await supabase.auth.signUp({
                        email: email.trim(),
                        password
                    });

                if (error) throw error;

                if (!data.session) {
                    setMessage(
                        'Check your email to confirm your account.'
                    );
                }

            }

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }
    }

    function toggleMode() {

        setIsLogin(previous => !previous);
        setError('');
        setMessage('');
        setPassword('');
        setShowPassword(false);

    }
    async function handleForgotPassword() {

    if (!email.trim()) {
        setError('Please enter your email address first.');
        return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {

        const { error } =
            await supabase.auth.resetPasswordForEmail(
                email.trim(),
                {
                    redirectTo:
                        `${window.location.origin}/reset-password`
                }
            );

        if (error) throw error;

        setMessage(
            'If an account exists for this email, you will receive a password reset link.'
        );

    } catch (err) {

        setError(err.message);

    } finally {

        setLoading(false);

    }
}async function handleForgotPassword() {

    if (!email.trim()) {
        setError('Please enter your email address first.');
        return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {

        const { error } =
            await supabase.auth.resetPasswordForEmail(
                email.trim(),
                {
                    redirectTo:
                        `${window.location.origin}/reset-password`
                }
            );

        if (error) throw error;

        setMessage(
            'If an account exists for this email, you will receive a password reset link.'
        );

    } catch (err) {

        setError(err.message);

    } finally {

        setLoading(false);

    }
}

    return (

        <div className="auth-page">

            <aside className="auth-hero">

                <div className="auth-brand">
                    <span className="auth-logo">V</span>
                    <h2>VaultSpace</h2>
                </div>

                <div className="auth-illustration">

                    <div className="illustration-window">

                        <div className="illustration-sidebar">
                            <span />
                            <span />
                            <span />
                            <span />
                        </div>

                        <div className="illustration-content">

                            <div className="illustration-heading" />

                            <div className="illustration-stats">
                                <div className="sage" />
                                <div className="lavender" />
                                <div className="beige" />
                            </div>

                            <div className="illustration-projects">
                                <div className="sage" />
                                <div className="blue" />
                                <div className="beige" />
                                <div className="lavender" />
                            </div>

                        </div>

                    </div>

                </div>

                <div className="auth-hero-content">

                    <h1>
                        Your team's work.
                        <br />
                        Secure by design.
                    </h1>

                    <p>
                        Organize projects, collaborate confidently
                        and keep every workspace protected.
                    </p>

                </div>

                <p className="auth-footer">
                    Built for secure collaboration.
                </p>

            </aside>

            <main className="auth-main">

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >

                    <h1>
                        {isLogin
                            ? 'Welcome back'
                            : 'Create your account'}
                    </h1>

                    <p className="auth-subtitle">
                        {isLogin
                            ? 'Sign in to your workspace.'
                            : 'Get started with VaultSpace.'}
                    </p>

                    <label htmlFor="email">
                        Email address
                    </label>

                    <input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="password">
                        Password
                    </label>

                    <div className="password-field">

                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
                            value={password}
                            onChange={e =>
                                setPassword(e.target.value)
                            }
                            autoComplete={
                                isLogin
                                    ? 'current-password'
                                    : 'new-password'
                            }
                            minLength={isLogin ? undefined : 6}
                            required
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowPassword(previous => !previous)
                            }
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>

                    </div>

                    {isLogin && (
    <button
        type="button"
        className="forgot-password-btn"
        disabled={loading}
        onClick={handleForgotPassword}
    >
        Forgot password?
    </button>
)}

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="auth-success" role="status">
                            {message}
                        </p>
                    )}

                    <button
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Please wait...'
                            : isLogin
                                ? 'Sign in'
                                : 'Create account'}
                    </button>

                    <div className="auth-switch">

                        {isLogin
                            ? 'New to VaultSpace?'
                            : 'Already have an account?'}

                        <button
                            type="button"
                            disabled={loading}
                            onClick={toggleMode}
                        >
                            {isLogin
                                ? 'Create account'
                                : 'Sign in'}
                        </button>

                    </div>

                </form>

            </main>

        </div>

    );
}

export default Auth;
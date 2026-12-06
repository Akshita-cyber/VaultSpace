
import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import './Auth.css';

function Auth() {
    const [isSignup, setIsSignup] = useState(true);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setError('');
        setMessage('');

        try {
            if (isSignup) {
                const { data, error } =
                    await supabase.auth.signUp({
                        email,
                        password
                    });

                if (error) throw error;

                if (data.session) {
                    setMessage('Account created successfully!');
                } else {
                    setMessage(
                        'Please check your email to verify your account.'
                    );
                }

            } else {
                const { error } =
                    await supabase.auth.signInWithPassword({
                        email,
                        password
                    });

                if (error) throw error;
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>VaultSpace</h1>

                <p className="subtitle">
                    Your workspace. Your people. Your space.
                </p>

                <h2>
                    {isSignup ? 'Create your account' : 'Welcome back'}
                </h2>

                <form onSubmit={handleSubmit}>

                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        minLength={6}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading
                            ? 'Please wait...'
                            : isSignup
                                ? 'Create Account'
                                : 'Login'}
                    </button>

                </form>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {message && (
                    <p className="success-message">{message}</p>
                )}

                <p className="toggle-auth">
                    {isSignup
                        ? 'Already have an account?'
                        : "Don't have an account?"}

                    <button
                        type="button"
                        className="toggle-button"
                        onClick={() => {
                            setIsSignup(!isSignup);
                            setError('');
                            setMessage('');
                        }}
                    >
                        {isSignup ? 'Login' : 'Sign up'}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Auth;

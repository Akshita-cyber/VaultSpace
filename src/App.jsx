import { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient';

import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import ResetPassword from './components/ResetPassword';

import './App.css';

function App() {

    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    const [isRecovery, setIsRecovery] = useState(
        window.location.pathname === '/reset-password'
    );

    useEffect(() => {

        let mounted = true;

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange(
            (event, currentSession) => {

                if (!mounted) return;

                if (event === 'PASSWORD_RECOVERY') {
                    setIsRecovery(true);
                }

                setSession(currentSession);
                setLoading(false);

            }
        );

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };

    }, []);

    async function handleLogout() {

        const { error } = await supabase.auth.signOut();

        if (error) {
            window.alert(error.message);
        }
    }

    function finishRecovery() {

        window.history.replaceState(null, '', '/');

        setIsRecovery(false);

    }

    if (loading) {
        return <p className="app-loading">Loading VaultSpace...</p>;
    }

    if (isRecovery) {

        if (!session) {
            return (
                <main className="reset-page">

                    <div className="auth-form reset-card">

                        <h1>Invalid or expired link</h1>

                        <p>
                            Please request a new password reset link.
                        </p>

                        <button
                            className="auth-submit"
                            onClick={finishRecovery}
                        >
                            Return to login
                        </button>

                    </div>

                </main>
            );
        }

        return (
            <ResetPassword onComplete={finishRecovery} />
        );

    }

    return session ? (

        <Dashboard
            session={session}
            onLogout={handleLogout}
        />

    ) : (

        <Auth />

    );
}

export default App;
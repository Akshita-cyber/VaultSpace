
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

function App() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function getInitialSession() {
            const { data, error } =
                await supabase.auth.getSession();

            if (error) {
                console.error(error.message);
            } else {
                setSession(data.session);
            }

            setLoading(false);
        }

        getInitialSession();

        const { data: { subscription } } =
            supabase.auth.onAuthStateChange(
                (_event, session) => {
                    setSession(session);
                }
            );

        return () => subscription.unsubscribe();

    }, []);

    async function handleLogout() {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error(error.message);
        }
    }

    if (loading) {
        return <p>Loading VaultSpace...</p>;
    }

    if (!session) {
        return <Auth />;
    }

    return (
    <Dashboard
        session={session}
        onLogout={handleLogout}
    />
    );
}

export default App;

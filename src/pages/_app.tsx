import type { AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { ReactElement, ReactNode, useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import type { NextPage } from 'next';

import store from '@/redux/store';
import { toggleTheme } from '@/redux/slices/themeConfigSlice';
import DefaultLayout from '@/components/Layouts/DefaultLayout';

import 'react-perfect-scrollbar/dist/css/styles.css';
import 'react-toastify/dist/ReactToastify.css';
import '@/styles/globals.css';

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
    getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
    Component: NextPageWithLayout;
};

const PUBLIC_ROUTES = ['/auth/login', '/auth/forgot-password'];

function App({ Component, pageProps }: AppPropsWithLayout) {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    const isPublicRoute = PUBLIC_ROUTES.includes(router.pathname);

    useEffect(() => {
        setMounted(true);
        // Restore the saved light/dark choice after a reload.
        const saved = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null;
        if (saved) store.dispatch(toggleTheme(saved));
    }, []);

    useEffect(() => {
        if (!mounted) return;
        const token = localStorage.getItem('access_token');
        if (!token && !isPublicRoute) {
            router.replace('/auth/login');
        }
        if (token && isPublicRoute) {
            router.replace('/dashboard');
        }
    }, [mounted, router.pathname]);

    const getLayout =
        Component.getLayout ??
        ((page) => (isPublicRoute ? page : <DefaultLayout>{page}</DefaultLayout>));

    if (!mounted) {
        return (
            <div style={{ display: 'none' }}>
                <Head>
                    <title>SmoothSurf AI</title>
                </Head>
            </div>
        );
    }

    return (
        <Provider store={store}>
            <Head>
                <title>SmoothSurf AI | Client Acquisition Platform</title>
                <meta charSet="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <meta name="description" content="SmoothSurf AI - Autonomous Global Client Acquisition System" />
            </Head>
            <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} />
            {getLayout(<Component {...pageProps} />)}
        </Provider>
    );
}

export default App;

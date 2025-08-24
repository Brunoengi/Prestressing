import type { AppProps } from 'next/app';
import { AppProvider } from '@/context/AppContext';
import 'sosec-ds/styles.css';

// 2. Importe seus estilos globais do Tailwind.
import './globals.css';

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <AppProvider>
      <Component {...pageProps} />
    </AppProvider>
  );
}


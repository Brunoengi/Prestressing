import type { AppProps } from 'next/app';
import { AppContextProvider } from '@/context/AppContext';
import 'sosec-ds/styles.css';

// 2. Importe seus estilos globais do Tailwind.
import '../styles/globals.css';

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <AppContextProvider>
      <Component {...pageProps} />
    </AppContextProvider>
  );
}

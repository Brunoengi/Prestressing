import type { AppProps } from 'next/app';

// 1. Importe a folha de estilos da biblioteca sosec-ds.
//    ATENÇÃO: O caminho 'sosec-ds/dist/style.css' é um palpite comum.
//    Verifique a documentação da biblioteca para o caminho correto se este não funcionar.
import 'sosec-ds/styles.css';

// 2. Importe seus estilos globais do Tailwind.
import './globals.css';

export default function MyApp({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Habilita a exportação estática, necessária para o Electron em produção.
  output: 'export',
  // Desabilita a otimização de imagens do Next.js, que não é compatível com `next export`.
  images: { unoptimized: true },
  // Diz ao Next.js para compilar esta biblioteca específica.
  transpilePackages: ['sosec-ds'],
};

module.exports = nextConfig;
# Electron + Next.js Application

This project is a boilerplate for an Electron application integrated with Next.js. It serves as a starting point for building desktop applications using web technologies.

## Project Structure

```
electron-next-app
├── src
│   ├── main
│   │   └── main.ts          # Main entry point for the Electron application
│   ├── renderer
│   └── context
│       └── AppContext.tsx   # Context provider for the application 
├── pages  
│   ├── index.tsx    # Main page of the Next.js application
│   └── next-env.d.ts     # TypeScript definitions for Next.js
│   └── _app.tsx
├── public
│   └── favicon.ico           # Favicon for the application
├── package.json              # npm configuration file
├── tsconfig.json             # TypeScript configuration file
└── README.md                 # Project documentation
```

## Getting Started

To get started with this project, follow these steps:

1. **Clone the repository:**
   ```
   git clone <repository-url>
   cd electron-next-app
   ```

2. **Instale as dependências:**
   ```
   npm install
   ```

3. **Execute em modo de desenvolvimento:**
   Este comando iniciará o servidor de desenvolvimento do Next.js e a aplicação Electron simultaneamente.
   ```
   npm run dev:electron
   ```

## Development

- The main Electron process is located in `src/main/main.ts`.
- The Next.js application is served from the `src/renderer` directory.
- You can modify the renderer pages by editing files under `src/renderer/pages/`.

## Building for Production

Para construir a aplicação para produção, siga estes passos:

1. **Construa e exporte a aplicação Next.js:**
```
npm run build
```

## License

This project is licensed under the MIT License. See the LICENSE file for more details.
import React from 'react';
import { Button, Divider, Sidebar, Typography } from 'sosec-ds';
import { useAppContext } from '@/context/AppContext';

  const sidebarItems = [
  { id: 'geometricProps', name: 'Propriedades Geométricas', page: 'geometric-properties' },
  { id: 'combinations', name: 'Esforços e Combinações', page: 'combinations' },
  { id: 'protensao', name: 'Força de Protensão', page: 'forca-protensao' },
  { id: 'perdas', name: 'Perdas', page: 'perdas' },
  { id: 'verificacoes', name: 'Verificações', page: 'verificacoes'},
  { id: 'armadura-passiva', name: 'Armadura Pasiva', page: 'armadura-passiva'}
];


export default function Home() {
  // Garante que a janela principal também participe do contexto e ouça as atualizações.
  useAppContext();

  const handleNewWindowClick = (pageName: string) => {
      if (window.electronAPI) {
        window.electronAPI.openNewWindow(pageName);
      } else {
        console.error('Electron API não encontrada. Verifique se está rodando no Electron.');
      }
    };

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <Sidebar className="flex w-[280px] flex-shrink-0 flex-col border-r border-slate-200 bg-slate-50">
        <Sidebar.Header className="border-b border-slate-200 p-4">
          <Typography size="xxs" className="text-slate-600">
            Software para verificação e dimensionamento de vigas em concreto
            protendido pós-tracionadas
          </Typography>
        </Sidebar.Header>
        <Sidebar.Content className="flex-grow overflow-y-auto">
          <nav>

            {sidebarItems.map((item) => (
                <ul key={item.id} className="py-0">
                  <Button backgroundColor={'secondary'} id={item.id} width={'full'} borderRadius={'none'} onClick={() => handleNewWindowClick(item.page)}>
                    <Typography size="xs" align="left">
                      {item.name}
                    </Typography>
                  </Button>
                </ul>
              ))}
          </nav>
        </Sidebar.Content>

        <Sidebar.Footer className="border-t border-slate-200 p-4">
          <div className="mb-4">
          </div>
          <Typography size="xxs" className="text-slate-600">
            © 2024 - Todos os direitos reservados.
          </Typography>
        </Sidebar.Footer>
      </Sidebar>

      {/* Main Content */}
      <main className="flex-grow p-8">
        
      </main>
    </div>
  );
}

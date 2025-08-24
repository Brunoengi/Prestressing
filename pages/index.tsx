import React from 'react';
import { Button, Divider, Sidebar, Typography } from 'sosec-ds';

  const sidebarItems = [
  { id: 'geometricProps', name: 'Propriedades Geométricas', page: 'geometric-properties' },
  { id: 'combinations', name: 'Esforços e Combinações', page: 'combinations' },
  { id: 'reports', name: 'Relatórios', page: 'reports' },
  { id: 'settings', name: 'Configurações', page: 'settings' },
];


export default function Home() {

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
          <Typography size="xxs" className="text-slate-600">
            © 2024 - Todos os direitos reservados.
          </Typography>
        </Sidebar.Footer>
      </Sidebar>

      {/* Main Content */}
      <main className="flex-grow p-8">
        <Button backgroundColor="secondary">Clique Aqui</Button>
      </main>
    </div>
  );
}

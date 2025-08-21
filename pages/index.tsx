import React from 'react';
import { Button, Sidebar, Typography } from 'sosec-ds';

export default function Home() {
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
            <ul className="space-y-2">
              <Button width={'full'} borderRadius={'none'}><Typography size="xs" align="left">
                  Propriedades Geométricas
                </Typography></Button>
              <li className="cursor-pointer rounded-md p-2 hover:bg-slate-200">
                
              </li>
              <li className="cursor-pointer rounded-md p-2 hover:bg-slate-200">
                Análises
              </li>
              <li className="cursor-pointer rounded-md p-2 hover:bg-slate-200">
                Relatórios
              </li>
              <li className="cursor-pointer rounded-md p-2 hover:bg-slate-200">
                Configurações
              </li>
            </ul>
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
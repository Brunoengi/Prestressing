import React from 'react';
import { SplitScreen, Panel } from 'sosec-ds';

export default function Home() {
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
    <SplitScreen
      className="full-height"
      direction="horizontal"
      sizes={[
        '250px',
        1
      ]}
    >
      <Panel className="bg-dark text-gray-primary">
        Painel Fixo (250px)
      </Panel>
      <Panel>
        Painel Flus
      </Panel>
    </SplitScreen>
    </div>
  );
  
}
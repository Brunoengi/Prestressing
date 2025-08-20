import React from 'react';
import { SplitScreen} from 'sosec-ds';
import {Panel} from 'sosec-ds';



export default function Home() {
  return (
    <div className="flex h-screen">
    <SplitScreen
      className="full-height"
      direction="horizontal"
      sizes={[
        '250px',
        1
      ]}
    >
    <Panel className="bg-secondary text-white">
    Secondary
  </Panel>
    <Panel className="bg-primary text-white">
    Primary
  </Panel>
    </SplitScreen>
    </div>
  );
  
}
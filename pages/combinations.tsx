import React, { useEffect } from 'react';
import { Title, Table } from 'sosec-ds';
import { useAppContext } from '@/context/AppContext';

const CombinationsPage: React.FC = () => {
  // 1. Chame o hook no nível superior do componente para obter os dados.
  const { geometricPropsTable } = useAppContext();

  // 2. (Opcional) Use useEffect para logar os dados quando eles mudam.
  // Isso é mais limpo do que um console.log no meio do JSX.
  useEffect(() => {
    console.log('Dados disponíveis na página de combinações:', geometricPropsTable);
  }, [geometricPropsTable]);

  return (
    <main className="flex h-screen flex-col items-center p-[5px]">
      <Title>Esforços e Combinações</Title>
      <p className="my-4">Abaixo estão os dados das seções que você salvou na página anterior.</p>
      <p className="my-4">Total de seções salvas: {geometricPropsTable.length}</p>
      <Table columns={['id', 'seção', 'Área (cm²)', 'Ixg (cm⁴)']} data={geometricPropsTable} />
    </main>
  );
};

export default CombinationsPage;
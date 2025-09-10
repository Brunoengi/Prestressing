import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Define a estrutura para os pontos da seção
export interface Point {
  x: number;
  y: number;
}

// Define os tipos de seção para consistência
export type SectionType = 'retangular' | 'T' | 'Tmr' | 'I' | 'Imr';

// Define a estrutura para uma linha de dados de seção salva.
// Armazena todos os dados brutos para uso futuro.
export interface GeometricPropsTableRow {
  id: number;
  sectionType: SectionType;
  sectionLabel: string;
  inputs: { [key: string]: string };
  properties: { [key: string]: number };
  points: Point[];
}

// Define a estrutura para uma linha de dados da tabela de resumo de combinações.
export interface CombinationSummaryRow {
  id: number;
  geometricSection?: GeometricPropsTableRow; // Objeto da seção geométrica associada
  [key: string]: any; // Permite outras propriedades como vao, g1, etc.
}

// Define o tipo do nosso contexto
interface AppContextType {
  geometricPropsTable: GeometricPropsTableRow[];
  addGeometricPropsRow: (rowData: Omit<GeometricPropsTableRow, 'id'>) => void;
  clearGeometricPropsTable: () => void;
  combinationsSummaryTable: CombinationSummaryRow[];
  addCombinationRow: (rowData: Omit<CombinationSummaryRow, 'id'>) => void;
  clearCombinationsSummaryTable: () => void;
}

// Cria o contexto com um valor padrão
const AppContext = createContext<AppContextType | undefined>(undefined);

// Componente Provedor do Contexto
export const AppContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [geometricPropsTable, setGeometricPropsTable] = useState<GeometricPropsTableRow[]>([]);
  const [combinationsSummaryTable, setCombinationsSummaryTable] = useState<CombinationSummaryRow[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Função para carregar os dados do store
  const loadDataFromStore = () => {
    if (window.electronAPI) {
      window.electronAPI.getStoreValue('geometricPropsTable')
        .then(storedData => {
          if (storedData && Array.isArray(storedData)) {
            setGeometricPropsTable(storedData);
          }
        })
        .catch(err => console.error("Erro ao carregar dados de geometria:", err));
      window.electronAPI.getStoreValue('combinationsSummaryTable')
        .then(storedData => {
          if (storedData && Array.isArray(storedData)) {
            setCombinationsSummaryTable(storedData);
          }
        })
        .catch(err => console.error("Erro ao carregar dados:", err));
    }
  };

  // Carrega os dados do store do Electron na montagem inicial
  useEffect(() => {
    let isMounted = true;
    if (window.electronAPI) {
      window.electronAPI.getStoreValue('geometricPropsTable')
        .then(storedData => {
          if (isMounted && storedData && Array.isArray(storedData)) {
            setGeometricPropsTable(storedData);
          }
        })
        .catch(err => console.error("Erro ao carregar dados de geometria:", err));

      window.electronAPI.getStoreValue('combinationsSummaryTable')
        .then(storedData => {
          if (isMounted && storedData && Array.isArray(storedData)) {
            setCombinationsSummaryTable(storedData);
          }
        })
        .catch(err => console.error("Erro ao carregar dados de combinações:", err))
        .finally(() => { if(isMounted) setIsDataLoaded(true) });
    } else {
      // Fallback para ambiente web, onde a API do Electron não existe
      setIsDataLoaded(true);
    }
  }, []);

  // Ouve por atualizações de outras janelas
  useEffect(() => {
    if (window.electronAPI && window.electronAPI.on) {
      const handleStoreUpdate = (event: any, key: string) => {
        // Se a atualização for para a tabela que nos interessa, recarregamos os dados.
        if (key === 'geometricPropsTable') {
          console.log('Recebido evento de atualização para geometricPropsTable. Recarregando...');
          loadDataFromStore();
        } else if (key === 'combinationsSummaryTable') {
          console.log('Recebido evento de atualização para combinationsSummaryTable. Recarregando...');
          loadDataFromStore();
        }
      };
      window.electronAPI.on('store-updated', handleStoreUpdate);

      // Função de limpeza: é executada quando o componente é desmontado.
      return () => {
        window.electronAPI.removeListener('store-updated', handleStoreUpdate);
      };
    }
  }, []); // O array vazio garante que o efeito só rode na montagem e a limpeza na desmontagem.

  const addGeometricPropsRow = (rowData: Omit<GeometricPropsTableRow, 'id'>) => {
    if (!isDataLoaded) return;
    
    // Usa a forma funcional do setState para garantir que estamos usando o estado mais recente.
    setGeometricPropsTable(prevTable => {
      const nextId = prevTable.length > 0 ? Math.max(...prevTable.map(row => row.id)) + 1 : 1;
      const newRow = { ...rowData, id: nextId };
      const updatedTable = [...prevTable, newRow];
      
      // Salva a tabela atualizada no store.
      if (window.electronAPI) {
        window.electronAPI.setStoreValueAndNotify('geometricPropsTable', updatedTable);
      }
      return updatedTable;
    });
  };

  const clearGeometricPropsTable = () => {
    if (!isDataLoaded) return;

    setGeometricPropsTable(() => {
      if (window.electronAPI) {
        window.electronAPI.setStoreValueAndNotify('geometricPropsTable', []);
      }
      return [];
    });
  };

  const addCombinationRow = (rowData: Omit<CombinationSummaryRow, 'id'>) => {
    if (!isDataLoaded) return;
    
    setCombinationsSummaryTable(prevTable => {
      const nextId = prevTable.length > 0 ? Math.max(...prevTable.map(row => row.id)) + 1 : 1;
      const newRow = { ...rowData, id: nextId };
      const updatedTable = [...prevTable, newRow];
      
      if (window.electronAPI) {
        window.electronAPI.setStoreValueAndNotify('combinationsSummaryTable', updatedTable);
      }
      return updatedTable;
    });
  };

  const clearCombinationsSummaryTable = () => {
    if (!isDataLoaded) return;

    setCombinationsSummaryTable(() => {
      if (window.electronAPI) {
        window.electronAPI.setStoreValueAndNotify('combinationsSummaryTable', []);
      }
      return [];
    });
  };

  return (
    <AppContext.Provider value={{ 
      geometricPropsTable, addGeometricPropsRow, clearGeometricPropsTable,
      combinationsSummaryTable, addCombinationRow, clearCombinationsSummaryTable
    }}>
      {children}
    </AppContext.Provider>
  );
};

// Hook customizado para usar o contexto facilmente
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};
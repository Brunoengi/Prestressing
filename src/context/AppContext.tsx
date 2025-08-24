import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

/**
 * Define a forma de uma única linha na tabela de propriedades geométricas.
 * Renomeado de TableRow para ser mais específico.
 */
export interface GeometricPropsTableRow {
  id: string;
  seção: string;
  'Área (cm²)': string;
  'Ixg (cm⁴)': string;
}

// Define a forma do estado global compartilhado.
// Esta estrutura permite adicionar outros "pedaços" de estado no futuro.
interface AppState {
  geometricPropsTable: GeometricPropsTableRow[];
  // Exemplo: você poderia adicionar dados de outra tabela aqui.
  // materialTable: MaterialTableRow[];
}



// Define a forma completa do contexto, incluindo o estado e as funções (ações).
interface AppContextType extends AppState {
  addGeometricPropsRow: (newRowData: Omit<GeometricPropsTableRow, 'id'>) => void;
  clearGeometricPropsTable: () => void;
  // Exemplo: ações para a outra tabela.
  // addMaterialRow: (newRow: Omit<MaterialTableRow, 'id'>) => void;
}

// Cria o contexto com um valor padrão indefinido.
const AppContext = createContext<AppContextType | undefined>(undefined);

// Cria o componente Provedor que irá envolver a aplicação.
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

   // Efeito para carregar os dados do disco na inicialização
  useEffect(() => {
    const loadData = async () => {
      // A API do Electron só está disponível no ambiente Electron
      if (window.electronAPI) {
        // Carrega a tabela e o próximo ID em paralelo para otimizar a inicialização
        const [storedTable, storedNextId] = await Promise.all([
          window.electronAPI.getStoreValue('geometricPropsTable'),
          window.electronAPI.getStoreValue('nextGeometricPropId')
        ]);

        if (storedTable && Array.isArray(storedTable)) {
          setState(prevState => ({
            ...prevState,
            geometricPropsTable: storedTable,
          }));
        }
        // Prioriza o ID salvo. Se não existir, calcula a partir da tabela como fallback.
        if (typeof storedNextId === 'number' && storedNextId > 0) {
          setNextId(storedNextId);
        } else if (storedTable && storedTable.length > 0) {
          const maxId = Math.max(...storedTable.map(row => parseInt(row.id, 10) || 0));
          setNextId(maxId + 1);
        }
      }
      setIsInitialized(true); // Marca a inicialização como completa
    };

    loadData();
  }, []); // Array vazio garante que rode apenas uma vez

  const [state, setState] = useState<AppState>({
    geometricPropsTable: [],
    // materialTable: [],
  });
  const [nextId, setNextId] = useState(1);
  const [isInitialized, setIsInitialized] = useState(false); // Flag para controlar a carga inicial

  // Efeito para salvar os dados no disco sempre que a tabela for alterada
  useEffect(() => {
    // Só salva os dados se a inicialização já tiver ocorrido.
    // Isso evita que o estado inicial vazio sobrescreva os dados salvos antes de serem carregados.
    if (isInitialized && window.electronAPI) {
      window.electronAPI.setStoreValue('geometricPropsTable', state.geometricPropsTable);
    }
  }, [state.geometricPropsTable, isInitialized]); // Roda sempre que a tabela ou o status de inicialização mudar

  // Efeito para salvar o próximo ID a ser usado, garantindo que ele seja persistente.
  useEffect(() => {
    if (isInitialized && window.electronAPI) {
      window.electronAPI.setStoreValue('nextGeometricPropId', nextId);
    }
  }, [nextId, isInitialized]); // Roda sempre que o nextId ou o status de inicialização mudar

  // Ações específicas para a tabela de propriedades geométricas
  const addGeometricPropsRow = (newRowData: Omit<GeometricPropsTableRow, 'id'>) => {
    const newRowWithId: GeometricPropsTableRow = { id: nextId.toString(), ...newRowData };
    setState(prevState => ({
      ...prevState,
      geometricPropsTable: [...prevState.geometricPropsTable, newRowWithId],
    }));
    setNextId(prevId => prevId + 1);
  };

  const clearGeometricPropsTable = () => {
    setState(prevState => ({ ...prevState, geometricPropsTable: [] }));
    // O nextId não é resetado para garantir que os IDs sejam sempre únicos.
  };

  // Agrupa o estado e as ações para passar para o Provider.
  const value = {
    ...state,
    addGeometricPropsRow,
    clearGeometricPropsTable,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Hook customizado para consumir o contexto de forma fácil e segura.
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext deve ser usado dentro de um AppProvider');
  }
  return context;
};
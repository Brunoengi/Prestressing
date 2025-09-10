import React, { useState, useMemo, useEffect } from 'react';
import { Title, Typography, SplitScreen, Panel, Select, Input, Button, InputGroup, Chart, Table } from 'sosec-ds';
import { useAppContext, GeometricPropsTableRow } from '@/context/AppContext';
import { calculateProperties } from '@/lib/geometricCalculations';
import {
  Chart as ChartJS, // Alias para evitar conflito com o Title do sosec-ds
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartJSTitle, // Alias para evitar conflito com o Title do sosec-ds
  Tooltip,
  Legend,
} from 'chart.js';


// Registra os componentes necessários do Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ChartJSTitle,
  Tooltip,
  Legend
);


// Objeto de configuração para gerar o formulário dinamicamente
const sectionData = {
  'retangular': {
    label: 'Seção Retangular',
    required: [
      { key: 'b', label: 'Largura', symbol: 'b' },
      { key: 'h', label: 'Altura', symbol: 'h' }
    ],
    optional: [],
  },
  'T': {
    label: 'Seção T',
    required: [
      { key: 'bw', label: 'Largura da Alma', symbol: 'bw' },
      { key: 'h', label: 'Altura Total', symbol: 'h' },
      { key: 'bf', label: 'Largura da Mesa', symbol: 'bf' },
      { key: 'hf', label: 'Altura da Mesa', symbol: 'hf' }
    ],
    optional: []
  },
  'Tmr': {
    label: 'Seção T com mísulas',
    required: [
      { key: 'bw', label: 'Largura da Alma', symbol: 'bw' },
      { key: 'h', label: 'Altura Total', symbol: 'h' },
      { key: 'bf', label: 'Largura da Mesa', symbol: 'bf' },
      { key: 'hf', label: 'Altura da Mesa', symbol: 'hf' }
    ],
    optional: [
      { key: 'bmis', label: 'Largura da Mísula', symbol: 'bmis' },
      { key: 'hmis', label: 'Altura da Mísula', symbol: 'hmis' }
    ]
  },
  'I': {
    label: 'Seção I',
    required: [
      { key: 'bf', label: 'Largura Mesa Sup.', symbol: 'bf' },
      { key: 'hf', label: 'Altura Mesa Sup.', symbol: 'hf' },
      { key: 'bw', label: 'Largura da Alma', symbol: 'bw' },
      { key: 'h', label: 'Altura Total', symbol: 'h' },
      { key: 'bi', label: 'Largura Mesa Inf.', symbol: 'bi' },
      { key: 'hi', label: 'Altura Mesa Inf.', symbol: 'hi' }
    ],
    optional: []
  },
  'Imr': {
    label: 'Seção I com mísulas',
    required: [
      { key: 'bf', label: 'Largura Mesa Sup.', symbol: 'bf' },
      { key: 'hf', label: 'Altura Mesa Sup.', symbol: 'hf' },
      { key: 'bw', label: 'Largura da Alma', symbol: 'bw' },
      { key: 'h', label: 'Altura Total', symbol: 'h' },
      { key: 'bi', label: 'Largura Mesa Inf.', symbol: 'bi' },
      { key: 'hi', label: 'Altura Mesa Inf.', symbol: 'hi' }
    ],
    optional: [
      { key: 'bmissup', label: 'Largura Mísula Sup.', symbol: 'bmissup' },
      { key: 'hmissup', label: 'Altura Mísula Sup.', symbol: 'hmissup' },
      { key: 'bmisinf', label: 'Largura Mísula Inf.', symbol: 'bmisinf' },
      { key: 'hmisinf', label: 'Altura Mísula Inf.', symbol: 'hmisinf' }
    ]
  }
}

const initialInputValues: { [K in SectionType]: { [key: string]: string } } = {
  retangular: { b: '25', h: '100' },
  T: { bf: '80', hf: '20', bw: '25', h: '80' },
  Tmr: { bf: '80', hf: '20', bw: '25', h: '100', bmis: '15', hmis: '15' },
  I: { bf: '60', hf: '15', bw: '20', h: '100', bi: '50', hi: '15' },
  Imr: { bf: '80', hf: '20', bw: '25', h: '120', bi: '80', hi: '20', bmissup: '15', hmissup: '15', bmisinf: '15', hmisinf: '15' },
};

type SectionType = keyof typeof sectionData;

interface CalculationResults {
  props?: { [key: string]: number | string };
  points?: { x: number; y: number }[];
  error?: string;
}

const GeometricPropertiesPage: React.FC = () => {
  const [selectedSection, setSelectedSection] = useState<SectionType>('retangular');
  const [inputs, setInputs] = useState<{ [key: string]: string }>({});
  const [results, setResults] = useState<CalculationResults | null>(null);
  const { geometricPropsTable, addGeometricPropsRow, clearGeometricPropsTable } = useAppContext();
  console.log(geometricPropsTable)
  
  // Efeito para definir os valores iniciais dos inputs quando a seção muda
  useEffect(() => {
    setInputs(initialInputValues[selectedSection] || {});
    setResults(null); // Limpa os resultados ao trocar de seção
  }, [selectedSection]);

  const currentSectionData = useMemo(() => {
    return sectionData[selectedSection];
  }, [selectedSection]);

  // Transforma os dados do contexto para o formato esperado pela tabela de resumo
  const tableDataForDisplay = useMemo(() => {
    // Seja defensivo contra dados antigos que podem não ter a nova estrutura.
    return geometricPropsTable.map(row => {
      const area = row.properties?._A;
      const inertia = row.properties?._Ix;
      return {
        id: row.id,
        seção: row.sectionLabel || (row as any).seção || 'N/A', // Fallback para a estrutura antiga
        'Área (cm²)': typeof area === 'number' ? area.toFixed(2) : 'N/A',
        'Ixg (cm⁴)': typeof inertia === 'number' ? inertia.toFixed(2) : 'N/A',
      };
    });
  }, [geometricPropsTable]);

  const handleSectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSection = e.target.value as SectionType;
    setSelectedSection(newSection);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
    setResults(null); // Limpa os resultados ao alterar qualquer valor
  };

  const handleCalculate = () => {
    const requiredFields = currentSectionData.required.map(f => f.key);
    const missingOrInvalidFields = requiredFields.filter(
      key => !inputs[key] || isNaN(parseFloat(inputs[key])) || parseFloat(inputs[key]) <= 0
    );

    if (missingOrInvalidFields.length > 0) {
      setResults({ error: `Preencha os campos obrigatórios com valores positivos: ${missingOrInvalidFields.join(', ')}` });
      return;
    }

    // Constrói o objeto de entrada numérico, garantindo que todos os campos (obrigatórios e opcionais)
    // estejam presentes, com um padrão de 0 para valores ausentes ou inválidos.
    // Isso evita que a função de cálculo falhe por falta de propriedades.
    const allFields = [
      ...currentSectionData.required.map(f => f.key),
      ...currentSectionData.optional.map(f => f.key)
    ];
    const numericInputs = allFields.reduce((acc, key) => {
      acc[key] = parseFloat(inputs[key]) || 0;
      return acc;
    }, {} as { [key: string]: number });

    try {
      const calculatedData = calculateProperties(selectedSection, numericInputs) as { props: { [key: string]: number }, points: { x: number, y: number }[] };

      if (calculatedData && calculatedData.props) {
        // Armazena os resultados brutos (propriedades e pontos) no estado.
        setResults({ props: calculatedData.props, points: calculatedData.points || [] });
      } else {
        setResults({ error: "O cálculo não retornou resultados." });
      }
    } catch (error) {
      console.error("Erro no cálculo:", error);
      setResults({ error: (error as Error).message });
    }
  };

  const handleSave = () => {
    // Verifica se existem resultados válidos para salvar e se não há erro
    if (results && results.props && results.points && !results.error) {
      // Garante que todas as propriedades sejam salvas como números.
      // Isso evita que valores formatados como string (ex: "2500.00") sejam persistidos.
      const numericProperties = Object.entries(results.props).reduce((acc, [key, value]) => {
        acc[key] = typeof value === 'string' ? parseFloat(value) : value;
        return acc;
      }, {} as { [key: string]: number });

      const newRowData: Omit<GeometricPropsTableRow, 'id'> = {
        sectionType: selectedSection,
        sectionLabel: sectionData[selectedSection].label,
        inputs: inputs,
        properties: numericProperties,
        points: results.points,
      };
      addGeometricPropsRow(newRowData);
    }
  };

  const handleClearTable = () => {
    clearGeometricPropsTable();
  };

  const renderSymbol = (symbol: string) => {
    if (symbol.length <= 1) {
      return symbol;
    }
    const firstChar = symbol.charAt(0);
    const rest = symbol.slice(1);
    return (
      <>
        {firstChar}
        <sub>{rest}</sub>
      </>
    );
  };

  const renderResultsTable = () => {

    if (!results || !results.props || Object.keys(results.props).length === 0) {
      return (
        <Typography align="center" className="mt-4 text-gray-500">
          Os resultados aparecerão aqui após o cálculo.
        </Typography>
      );
    }

    // Mapeia as chaves retornadas pelo cálculo para os nomes e unidades desejados na tabela.
    // A propriedade 'Ix' (Momento de Inércia no eixo x do centroide) é exibida como 'Ixg'.
    const propertyDisplayConfig: { [key: string]: { name: React.ReactNode; unit: string; description: string } } = {
      A: { name: 'A', unit: 'cm²', description: 'Área da Seção' },
      yc: { name: <>y<sub>cg</sub></>, unit: 'cm', description: 'Posição Y do Centroide' },
      xc: { name: <>x<sub>cg</sub></>, unit: 'cm', description: 'Posição X do Centroide' },
      Ix: { name: <>I<sub>xg</sub></>, unit: 'cm⁴', description: 'Inércia em torno do eixo X do centroide' },
      Iy: { name: <>I<sub>yg</sub></>, unit: 'cm⁴', description: 'Inércia em torno do eixo Y do centroide' },
    };

    const propertiesToDisplay = Object.entries(results.props)
      .filter(([key]) => propertyDisplayConfig[key]) // Apenas exibe propriedades que têm uma configuração de exibição.
      .map(([key, value]) => ({
        key,
        name: (
          <span title={propertyDisplayConfig[key].description}>
            {propertyDisplayConfig[key].name}
          </span>
        ),
        value: value !== undefined && value !== null ? (typeof value === 'number' ? value.toFixed(2) : String(value)) : 'N/A',
        unit: propertyDisplayConfig[key].unit,
      }));

    return (
      <div className="mt-4 mx-auto max-w-md">
        <table className="w-full min-w-[300px] text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700">
              <th className="p-2 border-b font-semibold text-gray-700 dark:text-gray-200">Propriedade</th>
              <th className="p-2 border-b font-semibold text-gray-700 dark:text-gray-200 text-right">Valor</th>
              <th className="p-2 border-b font-semibold text-gray-700 dark:text-gray-200 text-center">Unidade</th>
            </tr>
          </thead>
          <tbody>
            {propertiesToDisplay.map(({ key, name, value, unit }) => (
              <tr key={key} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="p-2 border-b border-gray-200 dark:border-gray-600">{name}</td>
                <td className="p-2 border-b border-gray-200 dark:border-gray-600 font-mono text-right">{value}</td>
                <td className="p-2 border-b border-gray-200 dark:border-gray-600 text-center">{unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };


  return (
    <main className="flex h-screen flex-col items-center p-[5px]">
    <Button>
      Propriedades Geométricas
      </Button>
    <SplitScreen direction="horizontal" >
      <Panel>
        <SplitScreen direction="vertical" sizes={['80px', 1]} >
          <div className="flex justify-start items-center h-full">
            <InputGroup className='flex w-full max-w-md'>
              <InputGroup.Addon
                className='min-w-[180px] '
              >Selecione a Seção Transversal</InputGroup.Addon>
              <Select
                className="rounded-l-none"
                value={selectedSection}
                onChange={handleSectionChange}
                contents={{
                  id: 'section-select',
                  name: 'section-select',
                  options: [
                    { label: sectionData.retangular.label, value: 'retangular' },
                    { label: '--- Seção T ---', value: 'T_group', disabled: true },
                    { label: sectionData.T.label, value: 'T' },
                    { label: sectionData.Tmr.label, value: 'Tmr' },
                    { label: '--- Seção I ---', value: 'I_group', disabled: true },
                    { label: sectionData.I.label, value: 'I' },
                    { label: sectionData.Imr.label, value: 'Imr' },
                  ]
                }}
              />
            </InputGroup>
          </div>

            
            {currentSectionData && (
              <div className="mt-4 space-y-4">
                <div>
                  <Title className='mb-[20px]' align={'center'}>Campos Obrigatórios</Title>
                  <div className="flex flex-wrap justify-around gap-4 mt-2 mb-2">
                    {currentSectionData.required.map(field => (
                      <div key={field.key}>
                        <Typography as="label" htmlFor={field.key} className="block mb-1 text-xxs font-medium">
                          {field.label}
                        </Typography>
                        <InputGroup>
                          <InputGroup.Addon className="flex items-center justify-center w-20">{renderSymbol(field.symbol)}</InputGroup.Addon>
                          <InputGroup.Input
                            id={field.key}
                            name={field.key}
                            value={inputs[field.key] || ''}
                            onChange={handleInputChange}
                            type="number"
                            className='max-w-[4rem]'
                          />
                          <InputGroup.Addon>cm</InputGroup.Addon>
                        </InputGroup>
                      </div>
                    ))}
                  </div>
                </div>

                {currentSectionData.optional.length > 0 && (
                  <div>
                    <Title className='mt-[30px] mb-[20px]' align={'center'}>Campos Opcionais</Title>
                    <div className="flex flex-wrap justify-around gap-4 mt-2">
                      {currentSectionData.optional.map(field => (
                        <div key={field.key}>
                          <Typography as="label" htmlFor={field.key} className="block mb-1 text-xxs font-medium">
                            {`${field.label} (Opcional)`}
                          </Typography>
                          <InputGroup>
                            <InputGroup.Addon className="flex items-center justify-center w-20">{renderSymbol(field.symbol)}</InputGroup.Addon>
                            <InputGroup.Input
                              id={field.key}
                              name={field.key}
                              value={inputs[field.key] || ''}
                              onChange={handleInputChange}
                              type="number"
                              className='max-w-[4rem]'
                            />
                            <InputGroup.Addon>cm</InputGroup.Addon>
                          </InputGroup>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex justify-center mt-[20px]">
                  <Button onClick={handleCalculate} className="mr-2">Calcular</Button>
                  <Button onClick={handleSave} disabled={!results || !results.props || !!results.error}>Salvar</Button>
                </div>
              </div>
              
            )}
              <div className='mt-auto flex justify-center flex-col'>
                <Table columns={['id','seção', 'Área (cm²)', 'Ixg (cm⁴)']} maxRows={5} data={tableDataForDisplay} />
                <div className='mt-[20px]'>
                  <Button onClick={handleClearTable} disabled={geometricPropsTable.length === 0}>Apagar Registros</Button>
                </div>
              </div>
          </SplitScreen>
      </Panel>
      
      <Panel>
        <SplitScreen direction="vertical" sizes={[1,'200px']} >
          <Panel className="flex flex-col items-center justify-center">
            {/* Lógica para renderizar o gráfico */}
            {results && results.points && results.points.length > 0 ? (() => {
              const xValues = results.points.map((p: { x: number; y: number }) => p.x);
              const yValues = results.points.map((p: { x: number; y: number }) => p.y);

              const minX = Math.min(...xValues);
              const maxX = Math.max(...xValues);
              const minY = Math.min(...yValues);
              const maxY = Math.max(...yValues);

              const padding = 0.1; // 10% padding on each side of the range

              const rangeX = maxX - minX;
              const rangeY = maxY - minY;

              // Determine a common range to make scales proportional
              const maxRange = Math.max(rangeX, rangeY);

              // Calculate adjusted min/max for both axes to cover the maxRange symmetrically
              const paddedMaxRange = maxRange * (1 + 2 * padding);

              const adjustedMinX = minX - (paddedMaxRange - rangeX) / 2;
              const adjustedMaxX = maxX + (paddedMaxRange - rangeX) / 2;
              const adjustedMinY = minY - (paddedMaxRange - rangeY) / 2;
              const adjustedMaxY = maxY + (paddedMaxRange - rangeY) / 2;

              return (
              <div className="relative w-full h-full max-w-[500px] max-h-[600px] flex items-center justify-center"> {/* Contêiner com tamanho máximo e conteúdo centralizado */}
                <Chart
                  type='line' // Tipo de gráfico de linha para conectar os pontos
                  data={{
                    labels: [], // Não é necessário para gráficos de coordenadas X,Y
                    datasets: [
                      {
                        label: 'Seção Transversal',
                        data: results.points, // Dados dos pontos (formato {x: number, y: number}[])
                        borderColor: '#60a5fa', // Cor da linha (azul)
                        backgroundColor: 'rgba(96,165,250,0.2)', // Cor de preenchimento (azul claro com transparência)
                        fill: true, // Preenche a área da seção
                        tension: 0, // Linhas retas entre os pontos (para formas geométricas)
                        pointRadius: 0, // Não exibe os pontos individuais
                        showLine: true, // Conecta os pontos com uma linha
                        borderWidth: 2, // Espessura da linha
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true, // Manter o aspecto para proporcionalidade
                    aspectRatio: 1, // Força o gráfico a ser quadrado
                    scales: {
                      x: { type: 'linear', position: 'bottom', title: { display: true, text: 'X (cm)' }, min: adjustedMinX, max: adjustedMaxX },
                      y: { type: 'linear', title: { display: true, text: 'Y (cm)' }, min: adjustedMinY, max: adjustedMaxY },
                    },
                    plugins: {
                      legend: { display: false }, // Não exibe a legenda se houver apenas um dataset
                      title: { display: true, text: 'Gráfico da Seção Transversal' },
                    },
                  }}
                />
              </div>
              );})() : (
              <Typography align="center" className="mt-4">
                Insira os dados e clique em Calcular para ver o gráfico da seção.
              </Typography>
            )}
          </Panel>
            <Panel className="overflow-auto">
              {renderResultsTable()}
            </Panel>
          </SplitScreen>
      </Panel>
    </SplitScreen>
    </main>
  );
};

export default GeometricPropertiesPage;

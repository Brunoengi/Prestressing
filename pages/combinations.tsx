import React, { useEffect, useState } from 'react';
import { Title, Sidebar, Typography, Divider, InputGroup as SosecInputGroup, Button, SplitScreen } from 'sosec-ds';
import dynamic from 'next/dynamic';
import { useAppContext } from '@/context/AppContext';
import { calculateShearForce, calculateBendingMoment } from '@/utils/structuralCalculations';

// Importa componentes do Chart.js para criar os diagramas
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
} from 'chart.js';
// Importa componentes dinamicamente para evitar erros de renderização no servidor (SSR)
const Select = dynamic(() => import('sosec-ds').then((mod) => mod.Select), { ssr: false });

// Definição dos campos de entrada numérica para facilitar a renderização
const numericalInputs = [
  { id: 'vao', label: <span>vão</span>, unit: 'm' },
  { id: 'g1', label: <span>g<sub>1</sub></span>, unit: 'kN/m' },
  { id: 'g2', label: <span>g<sub>2</sub></span>, unit: 'kN/m' },
  { id: 'q', label: <span>q</span>, unit: 'kN/m' },
  { id: 'psi1', label: <span>&psi;<sub>1</sub></span>, unit: '' },
  { id: 'psi2', label: <span>&psi;<sub>2</sub></span>, unit: '' },
  { id: 'gamma_g1', label: <span>&gamma;<sub>g1</sub></span>, unit: '' },
  { id: 'gamma_g2', label: <span>&gamma;<sub>g2</sub></span>, unit: '' },
  { id: 'gamma_q', label: <span>&gamma;<sub>q</sub></span>, unit: '' },
];


// Componente Wrapper para os Inputs Numéricos.
// Este componente contém o InputGroup que não é compatível com SSR.
const NumericalInputsComponent: React.FC<{
  inputs: typeof numericalInputs;
  values: Record<string, string>;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ inputs, values, onChange }) => {
  // Define os IDs para cada coluna para organizar o layout
  const group1_ids = ['vao'];
  const group2_ids = ['g1', 'g2', 'q'];
  const group3_ids = ['psi1', 'psi2'];
  const group4_ids = ['gamma_g1', 'gamma_g2', 'gamma_q'];


  // Filtra os inputs com base nos IDs de cada coluna
  const group1_inputs = inputs.filter((input) => group1_ids.includes(input.id));
  const group2_inputs = inputs.filter((input) => group2_ids.includes(input.id));
  const group3_inputs = inputs.filter((input) => group3_ids.includes(input.id));
  const group4_inputs = inputs.filter((input) => group4_ids.includes(input.id));


  // Função auxiliar para renderizar uma coluna de inputs
  const renderInputColumn = (columnInputs: typeof numericalInputs) => (
    <div className="flex-1 space-y-2">
      {columnInputs.map((input) => (
        <SosecInputGroup key={input.id}>
          <SosecInputGroup.Addon className="flex items-center justify-center w-12 text-xs font-medium text-slate-600">{input.label}</SosecInputGroup.Addon>
          <SosecInputGroup.Input id={input.id} name={input.id} value={values[input.id] || ''} onChange={onChange} type="number" disabled={input.id === 'g1'} className="text-center max-w-[4rem] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500" />
          {input.unit && (
            <SosecInputGroup.Addon className="flex items-center justify-center w-16 text-xs text-slate-500">{input.unit}</SosecInputGroup.Addon>
          )}
        </SosecInputGroup>
      ))}
    </div>
  );

  return (
    <div>
      <Button>Carregamentos Solicitantes, Fatores de Ponderação e Majoração</Button>
      <div className="flex flex-row justify-around">
        <div>
          <div className='mt-[10px]'>
            {renderInputColumn(group1_inputs)}
          </div>
          <div  className='mt-[40px]'>
            {renderInputColumn(group2_inputs)}
          </div>
        </div>
        <div>
          <div  className='mt-[10px]'>
            {renderInputColumn(group3_inputs)}
          </div>
          <div  className='mt-[10px]'>
            {renderInputColumn(group4_inputs)}
          </div>
        </div>
      </div>
    </div>
  );
};

// Importa o wrapper dinamicamente, desabilitando SSR. Isso resolve o erro "Element type is invalid".
const NumericalInputsSection = dynamic(() => Promise.resolve(NumericalInputsComponent), { ssr: false });

// Registra os componentes do Chart.js para que possam ser utilizados
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ChartTitle,
  Tooltip,
  Legend
);

// Componente para renderizar o Diagrama de Esforço Cortante
interface ShearForceDiagramProps {
  combination: {
    nome: string;
    fdmin: number;
    fdmax: number;
  };
  span: number;
}

const ShearForceDiagram: React.FC<ShearForceDiagramProps> = ({ combination, span }) => {
  // Gera pontos de metro em metro ao longo do vão, garantindo que o ponto final seja incluído.
  const integerSpan = Math.floor(span);
  const labels = Array.from({ length: integerSpan + 1 }, (_, i) => i.toString());
  if (span > integerSpan && span > 0) {
    labels.push(span.toFixed(2));
  }

  // Calcula os dados para as curvas de Vd,min e Vd,max
  const dataMin = labels.map(x =>
    calculateShearForce(combination.fdmin, span, parseFloat(x))
  );
  const dataMax = labels.map(x =>
    calculateShearForce(combination.fdmax, span, parseFloat(x))
  );

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Vd,min (kN)',
        data: dataMin,
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        tension: 0, // Linhas retas
      },
      {
        label: 'Vd,max (kN)',
        data: dataMax,
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        tension: 0, // Linhas retas
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: false }, // O título já é exibido fora do gráfico
    },
    scales: {
      x: { title: { display: true, text: 'Posição (m)' } },
      y: { title: { display: true, text: 'Esforço Cortante (kN)' } },
    },
  };

  return <div className="relative h-full w-full"><Line options={chartOptions} data={chartData} /></div>;
};

// Componente para renderizar o Diagrama de Momento Fletor
interface BendingMomentDiagramProps {
  combination: {
    nome: string;
    fdmin: number;
    fdmax: number;
  };
  span: number;
}

const BendingMomentDiagram: React.FC<BendingMomentDiagramProps> = ({ combination, span }) => {
  // Gera pontos de metro em metro ao longo do vão, garantindo que o ponto final seja incluído.
  const integerSpan = Math.floor(span);
  const labels = Array.from({ length: integerSpan + 1 }, (_, i) => i.toString());
  if (span > integerSpan && span > 0) {
    labels.push(span.toFixed(2));
  }

  // Calcula os dados para as curvas de Md,min e Md,max
  const dataMin = labels.map(x =>
    calculateBendingMoment(combination.fdmin, span, parseFloat(x))
  );
  const dataMax = labels.map(x =>
    calculateBendingMoment(combination.fdmax, span, parseFloat(x))
  );

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Md,min (kN·m)',
        data: dataMin,
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        tension: 0.1, // Curvas suaves para o momento
      },
      {
        label: 'Md,max (kN·m)',
        data: dataMax,
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        tension: 0.1, // Curvas suaves para o momento
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: false },
    },
    scales: {
      x: { title: { display: true, text: 'Posição (m)' } },
      y: {
        title: { display: true, text: 'Momento Fletor (kN·m)' },
        // Inverte o eixo Y para que valores positivos fiquem para baixo,
        // seguindo a convenção da engenharia estrutural.
        reverse: true,
      },
    },
  };

  return <div className="relative h-full w-full"><Line options={chartOptions} data={chartData} /></div>;
};

// Componente de Alerta para feedback ao usuário.
interface AlertProps {
  message: string;
  type: 'warning' | 'error' | 'info';
}

const Alert: React.FC<AlertProps> = ({ message, type }) => {
  if (!message) return null;

  // Mapeia o tipo de alerta para as classes de estilo correspondentes do Tailwind CSS.
  const typeClasses = {
    warning: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    error: 'bg-red-100 text-red-800 border border-red-200',
    info: 'bg-blue-100 text-blue-800 border border-blue-200',
  };

  return (
    <div className={`p-3 rounded-md text-xs font-medium ${typeClasses[type]}`} dangerouslySetInnerHTML={{ __html: message }} />
  );
};

const CombinationsPage: React.FC = () => {
  // 1. Chame o hook no nível superior do componente para obter os dados.
  const { geometricPropsTable, combinationsSummaryTable, addCombinationRow, clearCombinationsSummaryTable } = useAppContext();
  const [selectedSection, setSelectedSection] = useState<string | number>();
  // Estado único para todos os valores dos inputs.
  // Os valores são armazenados como strings para compatibilidade com os campos de input.
  const [inputValues, setInputValues] = useState<Record<string, string>>({
    vao: '20',
    g1: '-', // g1 será calculado quando uma seção for selecionada
    g2: '5',
    q: '5',
    psi1: '0.7',
    psi2: '0.6',
    gamma_g1: '1.4',
    gamma_g2: '1.4',
    gamma_q: '1.4',
  });

  const [calculatedCombinations, setCalculatedCombinations] = useState<any[] | null>(null);
  const [alert, setAlert] = useState<{ message: string; type: 'warning' | 'error' | 'info' } | null>(null);
  const [diagramType, setDiagramType] = useState<'DEC' | 'DMF'>('DEC');
  const [isSaveEnabled, setIsSaveEnabled] = useState(false);

  useEffect(() => {
    console.log('Dados disponíveis na página de combinações:', geometricPropsTable);
  }, [geometricPropsTable]);

  // Este useEffect é acionado sempre que a seção selecionada muda.
  // Ele é responsável por calcular e atualizar o valor de g1.
  useEffect(() => {
    // Se nenhuma seção estiver selecionada, não faz nada.
    if (!selectedSection) {
      return;
    }

    // 1. Encontra os dados da seção selecionada na tabela.
    const sectionData = geometricPropsTable.find(row => row.id === selectedSection);

    if (sectionData) {
      // 2. Extrai o valor da área diretamente do objeto de propriedades.
      // A propriedade 'A' já é um número.
      const area = sectionData.properties?._A;

      // Garante que a conversão foi bem-sucedida.
      if (!isNaN(area)) {
        // 3. Realiza o cálculo.
        const g1Value = (25 * area) / 10000;

        // 4. Atualiza o estado dos inputs, inserindo o novo valor de g1.
        setInputValues((currentValues) => ({
          ...currentValues,
          g1: g1Value.toFixed(2),
        }));

        // Limpa o alerta de aviso assim que uma seção válida é selecionada.
        setAlert(null);
      }
    }
  }, [selectedSection, geometricPropsTable]);

  const handleSelectChange = (selectedOption: { value: string | number; label: string }) => {
    // PASSO DE DEBUG: Verificar se esta função é chamada e qual valor ela recebe.
    console.log('handleSelectChange acionado com:', selectedOption);

    // O valor de um <select> HTML é sempre uma string. Precisamos convertê-lo
    // para um número para que a comparação `row.id === selectedSection` funcione,
    // já que `row.id` é um número.
    const numericValue = parseInt(String(selectedOption.value), 10);
    setSelectedSection(numericValue);
    setIsSaveEnabled(false); // Desabilita o botão Salvar ao mudar a seleção
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Adiciona uma verificação para impedir a modificação manual do campo 'g1'.
    // Esta é uma camada extra de segurança caso a propriedade 'disabled' do input não funcione como esperado.
    if (name === 'g1') {
      return;
    }
    setInputValues((prev) => ({ ...prev, [name]: value }));
    setIsSaveEnabled(false); // Desabilita o botão salvar ao mudar os inputs
  };

  const handleCalculate = () => {
    // Validação: Verifica se g1 foi definido (ou seja, se não é 0).
    const g1Value = parseFloat(inputValues.g1);
    if (isNaN(g1Value) || g1Value === 0) {
      setAlert({
        type: 'warning',
        // A mensagem usa `g₁` para uma melhor representação visual.
        message: 'Selecione uma seção transversal para definir <strong>g₁</strong> antes de calcular.',
      });
      return; // Interrompe a execução da função se a validação falhar.
    }

    // Limpa qualquer alerta anterior se a validação passar.
    setAlert(null);
    // Converte os valores de string para número antes de calcular.
    const values = Object.entries(inputValues).reduce((acc, [key, value]) => {
      acc[key] = parseFloat(value) || 0;
      return acc;
    }, {} as Record<string, number>);

    const newCombinations = [
      {
        nome: 'Quase Permanente',
        fdmin: values.g1 + values.g2,
        fdmax: values.g1 + values.g2 + (values.q * values.psi2),
      },
      {
        nome: 'Frequente',
        fdmin: values.g1 + values.g2,
        fdmax: values.g1 + values.g2 + (values.q * values.psi1),
      },
      {
        nome: 'Rara',
        fdmin: values.g1 + values.g2,
        fdmax: values.g1 + values.g2 + values.q,
      },
      {
        nome: 'Última',
        fdmin: (values.gamma_g1 * values.g1) + (values.gamma_g2 * values.g2),
        fdmax:
          (values.gamma_g1 * values.g1) +
          (values.gamma_g2 * values.g2) +
          (values.gamma_q * values.q),
      },
    ];
    setCalculatedCombinations(newCombinations);
    setIsSaveEnabled(true); // Habilita o botão Salvar após o cálculo
  };

  const handleSave = () => {
    // Se o botão salvar for clicado sem que um cálculo tenha sido feito,
    // exibe um alerta e interrompe a função.
    if (!isSaveEnabled) {
      setAlert({
        message: 'É necessário calcular as combinações antes de salvar.',
        type: 'warning',
      });
      return;
    }

    // Validação extra: garantir que uma seção foi selecionada antes de salvar.
    if (!selectedSection) {
        setAlert({
            message: 'É necessário selecionar uma seção transversal antes de salvar.',
            type: 'warning',
        });
        return;
    }

    // Encontra o objeto completo da seção geométrica selecionada.
    const geometricSectionData = geometricPropsTable.find(row => row.id === selectedSection);

    if (!geometricSectionData) {
        setAlert({
            message: 'Não foi possível encontrar os dados da seção geométrica selecionada. O salvamento foi cancelado.',
            type: 'error',
        });
        return;
    }

    const newSummaryRow = {
      ...inputValues,
      geometricSection: geometricSectionData, // Inclui o objeto completo da seção geométrica.
    };

    addCombinationRow(newSummaryRow);

    setIsSaveEnabled(false); // Desabilita o botão após salvar para forçar novo cálculo
    setAlert(null);
  };

  const handleResetSummary = () => {
    if (window.confirm("Tem certeza que deseja apagar o histórico de carregamentos?")) {
      clearCombinationsSummaryTable();
      setAlert({
        message: 'O histórico de carregamentos foi resetado.',
        type: 'info',
      });
    }
  };

  // Mapeia os dados brutos do contexto para o formato de opções do seletor.
  const options = geometricPropsTable.map(row => {
    const area = row.properties?._A;
    const areaDisplay = typeof area === 'number' ? area.toFixed(2) : 'N/A';

    return {
      value: row.id,
      label: `ID: ${row.id}, ${row.sectionLabel}, Área: ${areaDisplay} cm²`,
    };
  });

  const selectContents = {
    id: 'section-select',
    name: 'section-select',
    options: options,
  };

  // Função para aplicar classes de estilo ao botão de diagrama ativo
  const getDiagramButtonClass = (type: 'DEC' | 'DMF') => {
    const baseClass = 'mx-[2px] transition-colors duration-200';
    if (diagramType === type) {
      return `${baseClass} bg-blue-600 text-white hover:bg-blue-700`; // Estilo ativo
    }
    return `${baseClass} bg-slate-200 text-slate-700 hover:bg-slate-300`; // Estilo inativo
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar para Entradas */}
      <Sidebar className="flex w-[300px] flex-shrink-0 flex-col border-r border-slate-200 bg-slate-50">


        <Sidebar.Content className="flex-grow overflow-y-auto space-y-6">
          {/* Seletor de Seção */}
          {geometricPropsTable.length > 0 ? (
            <div>
              <Button
                className='w-full'
              >Selecione a Seção Transversal</Button>
              {/* DEBUG: Substituindo o Select customizado por um select HTML padrão para isolar o problema.
                  Se este funcionar, o problema está no componente Select da biblioteca sosec-ds. */}
              <select
                id="section-select-debug"
                value={selectedSection || ''}
                onChange={(e) => handleSelectChange({ value: e.target.value, label: '' })}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="" disabled>
                  Escolha uma seção salva
                </option>
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="p-4 text-center bg-slate-100 rounded-md">
              <Typography size="xs" className="text-slate-500">
                Nenhuma seção foi salva ainda.
              </Typography>
            </div>
          )}



          {/* Inputs Numéricos */}
          <NumericalInputsSection
            inputs={numericalInputs}
            values={inputValues}
            onChange={handleInputChange}
          />
          <div className='mt-2 flex justify-center'>
            <Button className='mx-[2px]' onClick={handleCalculate}>Calcular</Button>
            <Button className='mx-[2px]' onClick={handleSave}>Salvar</Button>
          </div>

        </Sidebar.Content>

        <Sidebar.Footer className="border-t border-slate-200 ">
          {alert ? (
            <Alert message={alert.message} type={alert.type} />
          ) : (
            <Typography size="xs" align='center' className="text-slate-600">
              Alertas do sistema aparecerão aqui.
            </Typography>
          )}
        </Sidebar.Footer>
      </Sidebar>

      <main className="flex-grow p-8 overflow-y-auto">
        <SplitScreen direction='vertical' sizes={['50px', 1]}>
          <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center">
            <div /> {/* Espaçador esquerdo para balancear */}
            <Title align="center">Combinações</Title>
            <div className="flex justify-end">
              <Button className={getDiagramButtonClass('DEC')} onClick={() => setDiagramType('DEC')}>DEC</Button>
              <Button className={getDiagramButtonClass('DMF')} onClick={() => setDiagramType('DMF')}>DMF</Button>
            </div>
          </div>
          <div className="flex h-full flex-col">
            {/* Seção dos Gráficos (condicional) */}
            {calculatedCombinations && (
              <div className="grid flex-grow grid-cols-2 grid-rows-2 gap-8">
                {calculatedCombinations.map((comb) => (
                  <div key={comb.nome} className="flex flex-col rounded-md border border-slate-200 p-4">
                    <Typography className="mb-2 text-center font-medium" size="sm">
                      {comb.nome}
                    </Typography>
                    <Divider className="mb-4" />
                    <div className="relative flex-grow">
                      {diagramType === 'DEC' ? (
                        <ShearForceDiagram combination={comb} span={parseFloat(inputValues.vao) || 0} />
                      ) : (
                        <BendingMomentDiagram combination={comb} span={parseFloat(inputValues.vao) || 0} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Seção de Resultados em Tabela (sempre visível) */}
            <div className="mt-8 flex-shrink-0 flex justify-center">
              <div className="w-1/2">
                <div className="flex items-center justify-center space-x-4">
                  <Title align="center" size="sm">Resumo dos Carregamentos</Title>
                  <Button
                    onClick={handleResetSummary}
                    variant="danger"
                    size="sm"
                    className="px-2 py-1 text-xs"
                    disabled={combinationsSummaryTable.length === 0}
                  >
                    Resetar
                  </Button>
                </div>
                <div className="overflow-x-auto rounded-md border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th scope="col" className="px-3 py-2 text-left text-xs font-semibold tracking-wider text-slate-600">id</th>
                        {numericalInputs.map(input => (
                          <th key={input.id} scope="col" className="px-3 py-2 text-center text-xs font-semibold tracking-wider text-slate-600">
                            {input.label}
                            {input.unit && ` (${input.unit})`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {combinationsSummaryTable.map((row) => (
                        <tr key={row.id} className="even:bg-slate-50 hover:bg-slate-100 transition-colors duration-150">
                          <td className="whitespace-nowrap px-3 py-2 text-sm font-medium text-slate-900">{row.id}</td>
                          {numericalInputs.map(input => (
                            <td key={input.id} className="whitespace-nowrap px-3 py-2 text-right text-sm text-slate-500">
                              {row[input.id] || <>&nbsp;</>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </SplitScreen>

      </main>
    </div>
  );
};

export default CombinationsPage;

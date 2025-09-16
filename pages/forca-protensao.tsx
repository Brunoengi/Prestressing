import React, { useState, useEffect, useMemo } from 'react';
import { Title, InputGroup, Typography, Button } from 'sosec-ds';
import { useAppContext, CombinationSummaryRow } from '@/context/AppContext';
import dynamic from 'next/dynamic';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
  Filler, // Importante para preencher a área do gráfico
} from 'chart.js';

// O componente Select da biblioteca sosec-ds pode ter problemas com Renderização no Lado do Servidor (SSR),
// então o importamos dinamicamente para garantir que ele seja renderizado apenas no cliente.
const SosecSelect = dynamic(() => import('sosec-ds').then((mod) => mod.Select), { ssr: false });
const Chart = dynamic(() => import('sosec-ds').then((mod) => mod.Chart), { ssr: false });

// Registra os componentes do Chart.js para que possam ser utilizados
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ChartTitle,
  Tooltip,
  Legend,
  Filler
);

/**
 * Componente reutilizável para renderizar um gráfico de seção transversal.
 * Encapsula a lógica de dados, opções e renderização do Chart.js.
 */
interface SectionChartProps {
  title: string;
  points: { x: number; y: number }[];
  movingPoint?: { x: number; y: number } | null;
  fixedPoint?: { x: number; y: number } | null;
  dimensionLine?: boolean;
}

const SectionChart: React.FC<SectionChartProps> = ({ title, points, movingPoint, fixedPoint, dimensionLine }) => {
  const chartData = useMemo(() => {
    return {
      datasets: [
        // Dataset da seção transversal (polígono azul)
        {
          label: 'Seção Transversal',
          data: points,
          borderColor: '#60a5fa',
          backgroundColor: 'rgba(96, 165, 250, 0.2)',
          fill: true, tension: 0, pointRadius: 0, borderWidth: 2,
        },
        // Dataset para o ponto fixo (círculo vazado)
        ...(fixedPoint && dimensionLine ? [{
          label: 'Centroide (CG)',
          data: [fixedPoint],
          backgroundColor: 'white', borderColor: 'red', borderWidth: 2, pointRadius: 5, type: 'scatter' as const,
        }] : []),
        // Dataset para o ponto móvel (círculo vermelho preenchido)
        ...(movingPoint ? [{
          label: 'Ponto Móvel',
          data: [movingPoint],
          backgroundColor: 'red', pointRadius: 6, type: 'scatter' as const,
        }] : []),
        // Dataset para a linha de cota
        ...(fixedPoint && movingPoint && dimensionLine ? [{
          label: 'Excentricidade (e)',
          data: [fixedPoint, movingPoint],
          borderColor: 'rgba(0, 0, 0, 0.7)', borderWidth: 1.5, borderDash: [4, 4], pointRadius: 0, type: 'line' as const,
        }] : []),
      ],
    };
  }, [points, movingPoint, fixedPoint, dimensionLine]);

  const chartOptions = useMemo(() => {
    const xValues = points.map(p => p.x);
    const yValues = points.map(p => p.y);
    const minX = Math.min(...xValues);
    const maxX = Math.max(...xValues);
    const minY = Math.min(...yValues);
    const maxY = Math.max(...yValues);
    const rangeX = maxX - minX;
    const rangeY = maxY - minY;
    const maxRange = Math.max(rangeX, rangeY) * 1.2;

    const adjustedMinX = minX - (maxRange - rangeX) / 2;
    const adjustedMaxX = maxX + (maxRange - rangeX) / 2;
    const adjustedMinY = minY - (maxRange - rangeY) / 2;
    const adjustedMaxY = maxY + (maxRange - rangeY) / 2;

    return {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 1,
      scales: {
        x: { type: 'linear', position: 'bottom', title: { display: true, text: 'X (cm)' }, min: adjustedMinX, max: adjustedMaxX },
        y: { type: 'linear', title: { display: true, text: 'Y (cm)' }, min: adjustedMinY, max: adjustedMaxY },
      },
      plugins: { legend: { display: false }, title: { display: true, text: title } },
    };
  }, [points, title]);

  return <Chart type="line" data={chartData} options={chartOptions} />;
};

// Define a estrutura para uma linha da tabela de resultados
interface ResultRow {
  id: number;
  protensao: 'Limitada' | 'Completa';
  pInfinitoCalculo: string | number;
  pInfinitoProjeto: string | number;
  piCalculo: string | number;
  piProjeto: string | number;
  armadura: string;
  numCordoalhas: string | number;
  numCabos: string | number;
}

const ForcaProtensaoPage: React.FC = () => {
  // 1. Acessa o contexto da aplicação para obter os dados salvos da tabela de resumo de combinações.
  const { combinationsSummaryTable } = useAppContext();

  // 2. Define os estados para controlar os valores dos inputs da página.
  const [grauProtensao, setGrauProtensao] = useState<'limitada' | 'completa'>('limitada');
  const [fck, setFck] = useState<number>(25);
  const [selectedCombination, setSelectedCombination] = useState<string | number>();
  const [tendonVerticalOffset, setTendonVerticalOffset] = useState<number>(0);
  const [secondChartPointY, setSecondChartPointY] = useState<number | null>(null);
  const [activeCombinationData, setActiveCombinationData] = useState<CombinationSummaryRow | null>(null);
  // Estados para os novos inputs
  const [sectionsToSubdivide, setSectionsToSubdivide] = useState<number>(11);
  const [estimatedLossPercentage, setEstimatedLossPercentage] = useState<number>(20);
  const [prestressingSteel, setPrestressingSteel] = useState<string>('');
  const [resultsTable, setResultsTable] = useState<ResultRow[]>([]);

  // 3. Prepara as listas de opções para cada um dos selects.
  const grauProtensaoOptions = [
    { label: 'Limitada', value: 'limitada' },
    { label: 'Completa', value: 'completa' },
  ];

  const fckValues = [25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90];
  const fckOptions = fckValues.map(value => ({
    label: `${value} MPa`,
    value: value,
  }));

  // Mapeia os dados salvos da tabela de resumo de combinações para as opções do select.
  const savedOptions = [
    // Adiciona a opção de placeholder desabilitada no início da lista.
    { label: 'Escolha uma opção salva', value: '', disabled: true },
    ...combinationsSummaryTable.map(row => {
      // Constrói uma label mais rica, incluindo informações da seção geométrica associada.
      const sectionLabel = row.geometricSection 
        ? ` (Seção ID ${row.geometricSection.id}: ${row.geometricSection.sectionLabel})`
        : '';
      const label = `ID: ${row.id}${sectionLabel} - Vão: ${row.vao}, g₁: ${row.g1}, g₂: ${row.g2}, q: ${row.q}`;
      return {
        value: row.id,
        label: label,
      };
    })
  ];

  // Opções para os novos selects
  const subdivisionOptions = [
    { label: '11 seções', value: 11 },
    { label: '15 seções', value: 15 },
    { label: '21 seções', value: 21 },
  ];

  const lossPercentageOptions = Array.from({ length: 16 }, (_, i) => 15 + i).map(value => ({
    label: `${value} %`,
    value: value,
  }));

  // Opções para o tipo de armadura de protensão
  const prestressingSteelOptions = [
    { label: 'Selecione uma armadura', value: '', disabled: true },
    // Grupo CP 190
    { label: '--- CP 190 ---', value: 'group_cp190', disabled: true },
    { label: 'CP 190 RB 9,5', value: 'cp190_9.5' },
    { label: 'CP 190 RB 12,7', value: 'cp190_12.7' },
    { label: 'CP 190 RB 15,2', value: 'cp190_15.2' },
    // Grupo CP 210
    { label: '--- CP 210 ---', value: 'group_cp210', disabled: true },
    { label: 'CP 210 RB 9,5', value: 'cp210_9.5' },
    { label: 'CP 210 RB 12,7', value: 'cp210_12.7' },
    { label: 'CP 210 RB 15,2', value: 'cp210_15.2' },
    // Grupo CP 220
    { label: '--- CP 220 ---', value: 'group_cp220', disabled: true },
    { label: 'CP 220 RB 9,5', value: 'cp220_9.5' },
    { label: 'CP 220 RB 12,7', value: 'cp220_12.7' },
    { label: 'CP 220 RB 15,2', value: 'cp220_15.2' },
    // Grupo CP 230
    { label: '--- CP 230 ---', value: 'group_cp230', disabled: true },
    { label: 'CP 230 RB 9,5', value: 'cp230_9.5' },
    { label: 'CP 230 RB 12,7', value: 'cp230_12.7' },
    { label: 'CP 230 RB 15,2', value: 'cp230_15.2' },
    // Grupo CP 240
    { label: '--- CP 240 ---', value: 'group_cp240', disabled: true },
    { label: 'CP 240 RB 9,5', value: 'cp240_9.5' },
    { label: 'CP 240 RB 12,7', value: 'cp240_12.7' },
    { label: 'CP 240 RB 15,2', value: 'cp240_15.2' },
  ];

  // Efeito para sincronizar a seleção da seção geométrica quando uma combinação é escolhida.
  useEffect(() => {
    if (selectedCombination) {
      // Encontra a combinação selecionada nos dados do contexto.
      const combination = combinationsSummaryTable.find(c => c.id === selectedCombination);
      if (combination) {
        // Define os dados completos da combinação selecionada como ativos.
        // Isso disponibiliza `combination.geometricSection` para o resto do componente.
        setActiveCombinationData(combination);
        setTendonVerticalOffset(0); // Reseta o deslocamento do primeiro gráfico

        // Define o valor inicial para o ponto do segundo gráfico
        const points = combination.geometricSection?.points;
        if (points && points.length > 0) {
          const minY = Math.min(...points.map(p => p.y));
          setSecondChartPointY(minY + 10);
        } else {
          setSecondChartPointY(null);
        }
      } else {
        setActiveCombinationData(null);
        setSecondChartPointY(null);
      }
    } else {
      setActiveCombinationData(null);
      setSecondChartPointY(null);
    }
  }, [selectedCombination, combinationsSummaryTable]);

  // --- Dados e Lógica para o Primeiro Gráfico ---
  const firstChartPoints = useMemo(() => {
    const props = activeCombinationData?.geometricSection?.properties;
    const originalCentroidY = props?._Yg;
    const originalCentroidX = props?._Xg;

    const originalCentroid = (props && originalCentroidX !== undefined && originalCentroidY !== undefined)
      ? { x: originalCentroidX, y: originalCentroidY } : null;

    const tendonPosition = originalCentroid
      ? { x: originalCentroid.x, y: originalCentroid.y + tendonVerticalOffset } : null;

    return { originalCentroid, tendonPosition };
  }, [activeCombinationData, tendonVerticalOffset]);

  const maxOffset = useMemo(() => {
    const props = activeCombinationData?.geometricSection?.properties;
    const points = activeCombinationData?.geometricSection?.points;
    if (!props || !points || points.length === 0 || props._Yg === undefined) return 0;
    const yMax = Math.max(...points.map(p => p.y));
    return Math.floor(yMax - props._Yg);
  }, [activeCombinationData]);

  // --- Dados e Lógica para o Segundo Gráfico ---
  const secondChartSliderBounds = useMemo(() => {
    const props = activeCombinationData?.geometricSection?.properties;
    const points = activeCombinationData?.geometricSection?.points;
    if (!props || !points || points.length === 0 || props._Yg === undefined) return { min: 0, max: 0, disabled: true };
    const minY = Math.min(...points.map(p => p.y));
    const min = minY + 10;
    const max = props._Yg;
    return { min, max, disabled: min >= max };
  }, [activeCombinationData]);

  // 4. Funções "handler" para atualizar o estado quando o valor de um select muda.
  const handleGrauChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setGrauProtensao(e.target.value as 'limitada' | 'completa');
  };

  const handleFckChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFck(Number(e.target.value));
  };

  const handleCombinationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCombination(Number(e.target.value));
  };

  const handleSubdivisionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSectionsToSubdivide(Number(e.target.value));
  };

  const handleLossPercentageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setEstimatedLossPercentage(Number(e.target.value));
  };

  const handlePrestressingSteelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPrestressingSteel(e.target.value);
  };

  const handleGenerateResults = () => {
    // Lógica de validação (ex: garantir que uma combinação e armadura foram selecionadas)
    if (!selectedCombination || !prestressingSteel) {
      alert('Por favor, selecione uma "Opção Salva" e uma "Armadura de Protensão" antes de gerar os resultados.');
      return;
    }

    // Lógica para adicionar uma nova linha à tabela de resultados.
    // Os valores de cálculo são placeholders por enquanto.
    const newResult: ResultRow = {
      id: resultsTable.length + 1,
      protensao: grauProtensao === 'limitada' ? 'Limitada' : 'Completa',
      armadura: prestressingSteelOptions.find(opt => opt.value === prestressingSteel)?.label || prestressingSteel,
      pInfinitoCalculo: "...", pInfinitoProjeto: "...", piCalculo: "...", piProjeto: "...", numCordoalhas: "...", numCabos: "...",
    };
    setResultsTable(prev => [...prev, newResult]);
  };
  return (
    <main className="flex h-screen flex-col items-center p-8 bg-white">
      <Title>Força de Protensão</Title>
      <div className="mt-8 w-full max-w-4xl space-y-6">
        {/* Input: Grau de Protensão */}
        <InputGroup>
          <InputGroup.Addon className="min-w-[180px]">Grau de Protensão</InputGroup.Addon>
          <SosecSelect
            className="rounded-l-none"
            value={grauProtensao}
            onChange={handleGrauChange}
            contents={{
              id: 'grau-protensao-select',
              name: 'grau-protensao-select',
              options: grauProtensaoOptions,
            }}
          />
        </InputGroup>

        {/* Input: fck */}
        <InputGroup>
          <InputGroup.Addon className="min-w-[180px]">fck</InputGroup.Addon>
          <SosecSelect
            className="rounded-l-none"
            value={fck}
            onChange={handleFckChange}
            contents={{
              id: 'fck-select',
              name: 'fck-select',
              options: fckOptions,
            }}
          />
        </InputGroup>

        {/* Input: Opções Salvas */}
        <InputGroup>
          <InputGroup.Addon className="min-w-[180px]">Opções Salvas</InputGroup.Addon>
          <SosecSelect
            className="rounded-l-none"
            value={selectedCombination || ''}
            onChange={handleCombinationChange}
            contents={{
              id: 'saved-options-select',
              name: 'saved-options-select',
              options: savedOptions,
            }}
            disabled={savedOptions.length === 0}
          />
        </InputGroup>

        {/* Input: Deslocamento Vertical do Centroide (Range Slider) */}
        {activeCombinationData && (
          <InputGroup>
            <InputGroup.Addon className="min-w-[180px]">Excentricidade (e)</InputGroup.Addon>
            <input
              type="range"
              min="0"
              max={maxOffset}
              step="1"
              value={tendonVerticalOffset}
              onChange={(e) => setTendonVerticalOffset(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer mx-4"
            />
            <InputGroup.Addon className="min-w-[80px] text-center font-mono">
              {tendonVerticalOffset.toFixed(2)} cm
            </InputGroup.Addon>
          </InputGroup>
        )}

        {/* Input: Posição do Ponto no Segundo Gráfico */}
        {activeCombinationData && (
          <InputGroup>
            <InputGroup.Addon className="min-w-[180px]">Posição Y (Gráfico 2)</InputGroup.Addon>
            <input
              type="range"
              min={secondChartSliderBounds.min}
              max={secondChartSliderBounds.max}
              step="1"
              value={secondChartPointY ?? secondChartSliderBounds.min}
              onChange={(e) => setSecondChartPointY(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer mx-4 disabled:bg-slate-100 disabled:cursor-not-allowed"
              disabled={secondChartSliderBounds.disabled}
            />
            <InputGroup.Addon className="min-w-[80px] text-center font-mono">
              {(secondChartPointY ?? 0).toFixed(2)} cm
            </InputGroup.Addon>
          </InputGroup>
        )}
      </div>

      {/* Seção do Gráfico */}
      <div className="mt-10 w-full max-w-5xl grid grid-cols-2 gap-8">
        {activeCombinationData?.geometricSection?.points ? (
          <>
            {/* Gráfico 1 */}
            <div className="w-full max-w-[400px] h-[400px] mx-auto">
              <SectionChart
                title="Cabo Equivalente"
                points={activeCombinationData.geometricSection.points}
                movingPoint={firstChartPoints.tendonPosition}
                fixedPoint={firstChartPoints.originalCentroid}
                dimensionLine={true}
              />
            </div>

            {/* Gráfico 2 */}
            <div className="w-full max-w-[400px] h-[400px] mx-auto">
              <SectionChart
                title="Ponto Móvel Inferior"
                points={activeCombinationData.geometricSection.points}
                movingPoint={
                  activeCombinationData.geometricSection.properties._Xg !== undefined && secondChartPointY !== null
                    ? { x: activeCombinationData.geometricSection.properties._Xg, y: secondChartPointY }
                    : null
                }
              />
            </div>
          </>
        ) : (
          <div className="col-span-2 flex items-center justify-center h-[400px] border border-dashed border-slate-300 rounded-md bg-slate-50">
            <Typography className="text-slate-500 text-center p-4">
              Selecione uma "Opção Salva" para visualizar os gráficos da seção.
            </Typography>
          </div>
        )}
      </div>

      {/* Novos Inputs abaixo dos gráficos */}
      <div className="mt-8 w-full max-w-4xl space-y-6">
        {/* Input: Subdivisão da Viga */}
        <InputGroup>
          <InputGroup.Addon className="min-w-[280px]">Quantas seções deve-se subdividir a viga?</InputGroup.Addon>
          <SosecSelect
            className="rounded-l-none"
            value={sectionsToSubdivide}
            onChange={handleSubdivisionChange}
            contents={{
              id: 'subdivision-select',
              name: 'subdivision-select',
              options: subdivisionOptions,
            }}
          />
        </InputGroup>

        {/* Input: Perdas Estimadas */}
        <InputGroup>
          <InputGroup.Addon className="min-w-[280px]">Porcentagem de Perdas Estimadas (%)</InputGroup.Addon>
          <SosecSelect
            className="rounded-l-none"
            value={estimatedLossPercentage}
            onChange={handleLossPercentageChange}
            contents={{
              id: 'loss-percentage-select',
              name: 'loss-percentage-select',
              options: lossPercentageOptions,
            }}
          />
        </InputGroup>

        {/* Input: Armadura de Protensão */}
        <InputGroup>
          <InputGroup.Addon className="min-w-[280px]">Armadura de Protensão</InputGroup.Addon>
          <SosecSelect
            className="rounded-l-none"
            value={prestressingSteel}
            onChange={handlePrestressingSteelChange}
            contents={{
              id: 'prestressing-steel-select',
              name: 'prestressing-steel-select',
              options: prestressingSteelOptions,
            }}
          />
        </InputGroup>

        {/* Botão para Gerar Resultados */}
        <div className="flex justify-center pt-4">
          <Button onClick={handleGenerateResults}>
            Gerar Resultados
          </Button>
        </div>
      </div>

      {/* Tabela de Resultados */}
      <div className="mt-10 w-full max-w-7xl">
        <Title size="sm" align="center" className="mb-4">Resultados Gerados</Title>
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">Id</th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">Protensão</th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">P<sub>∞ <sub>cálculo</sub></sub></th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">P<sub>∞ <sub>projeto</sub></sub></th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">P<sub>i <sub>cálculo</sub></sub></th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">P<sub>i <sub>projeto</sub></sub></th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">Armadura</th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">nº Cordoalhas/Cabo</th>
                <th className="px-4 py-2 text-left font-semibold text-slate-600">nº Cabos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {resultsTable.length > 0 ? (
                resultsTable.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2 whitespace-nowrap">{row.id}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{row.protensao}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{row.pInfinitoCalculo}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{row.pInfinitoProjeto}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{row.piCalculo}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{row.piProjeto}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{row.armadura}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{row.numCordoalhas}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{row.numCabos}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={9} className="text-center py-4 text-slate-500">Nenhum resultado foi gerado ainda.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

export default ForcaProtensaoPage;
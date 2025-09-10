import React, { useState } from 'react';
import { Title, InputGroup } from 'sosec-ds';
import { useAppContext } from '@/context/AppContext';
import dynamic from 'next/dynamic';

// O componente Select da biblioteca sosec-ds pode ter problemas com Renderização no Lado do Servidor (SSR),
// então o importamos dinamicamente para garantir que ele seja renderizado apenas no cliente.
const SosecSelect = dynamic(() => import('sosec-ds').then((mod) => mod.Select), { ssr: false });

const ProtensaoPage: React.FC = () => {
  // 1. Acessa o contexto da aplicação para obter os dados salvos da tabela de resumo de combinações.
  const { combinationsSummaryTable } = useAppContext();

  // 2. Define os estados para controlar os valores dos inputs da página.
  const [grauProtensao, setGrauProtensao] = useState<'limitada' | 'completa'>('limitada');
  const [fck, setFck] = useState<number>(25);
  const [selectedCombination, setSelectedCombination] = useState<string | number>();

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
  const savedOptions = combinationsSummaryTable.map(row => {
    // Constrói a label formatada para cada opção, exibindo os dados relevantes.
    const label = `ID: ${row.id}, Vão: ${row.vao}, g₁: ${row.g1}, g₂: ${row.g2}, q: ${row.q}, ψ₁: ${row.psi1}, ψ₂: ${row.psi2}, γ_g₁: ${row.gamma_g1}, γ_g₂: ${row.gamma_g2}, γ_q: ${row.gamma_q}`;
    return {
      value: row.id,
      label: label,
    };
  });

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
            value={selectedCombination}
            onChange={handleCombinationChange}
            contents={{
              id: 'saved-options-select',
              name: 'saved-options-select',
              options: savedOptions,
              placeholder: savedOptions.length > 0 ? 'Selecione uma combinação salva' : 'Nenhuma combinação salva',
            }}
            disabled={savedOptions.length === 0}
          />
        </InputGroup>
      </div>
    </main>
  );
};

export default ProtensaoPage;
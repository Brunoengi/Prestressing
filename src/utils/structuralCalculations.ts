/**
 * Calcula o esforço cortante (V) em um ponto 'x' específico ao longo de uma viga biapoiada
 * com uma carga uniformemente distribuída.
 *
 * A fórmula é V(x) = wL/2 - wx
 *
 * @param load A carga uniformemente distribuída (ex: em kN/m).
 * @param span O vão total da viga (em metros).
 * @param x A posição ao longo da viga para calcular o esforço cortante (em metros).
 * @returns O valor do esforço cortante no ponto x (ex: em kN).
 */
export const calculateShearForce = (load: number, span: number, x: number): number => {
  return (load * span) / 2 - load * x;
};

/**
 * Calcula o momento fletor (M) em um ponto 'x' específico ao longo de uma viga biapoiada
 * com uma carga uniformemente distribuída.
 *
 * A fórmula é M(x) = (wL/2)x - wx²/2
 *
 * @param load A carga uniformemente distribuída (ex: em kN/m).
 * @param span O vão total da viga (em metros).
 * @param x A posição ao longo da viga para calcular o momento fletor (em metros).
 * @returns O valor do momento fletor no ponto x (ex: em kN·m).
 */
export const calculateBendingMoment = (load: number, span: number, x: number): number => {
  return (load * span / 2) * x - (load * x * x) / 2;
};
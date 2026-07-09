/**
 * API pública del feature "Widget Embebible de Cálculo Hipotecario".
 * Otros módulos (UI del widget, endpoints de backend, captura de leads) deben
 * importar desde aquí y no desde los archivos internos.
 */

export type {
  AmortizationPeriod,
  AmortizationSystem,
  MortgageInput,
  MortgageResult,
  TermUnit,
} from './types';
export { MortgageInputError } from './types';
export {
  calculateMortgage,
  calculateMonthlyPayment,
} from './mortgage-engine';

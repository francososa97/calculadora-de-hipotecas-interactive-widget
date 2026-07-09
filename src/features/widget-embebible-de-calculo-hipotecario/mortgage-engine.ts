/**
 * Motor de cálculo hipotecario compartido (E1-T1).
 *
 * Núcleo puro y sin dependencias: funciones deterministas que calculan la cuota,
 * el cronograma de amortización y los totales de un préstamo. Es reutilizado tanto
 * por el widget embebible (cliente) como por servicios de backend, por lo que no
 * importa DOM ni librerías externas.
 */

import {
  AmortizationPeriod,
  AmortizationSystem,
  MortgageInput,
  MortgageInputError,
  MortgageResult,
  TermUnit,
} from './types';

const MONTHS_PER_YEAR = 12;
/** Umbral por debajo del cual el saldo se considera cancelado (redondeo). */
const BALANCE_EPSILON = 0.005;
/** Tope de períodos para evitar bucles infinitos ante entradas degeneradas. */
const MAX_PERIODS = 100 * MONTHS_PER_YEAR;

/** Redondea a `decimals` decimales evitando errores de coma flotante binaria. */
function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** Convierte un plazo a cantidad de meses según su unidad. */
function termToMonths(term: number, unit: TermUnit): number {
  return unit === 'years' ? term * MONTHS_PER_YEAR : term;
}

/**
 * Valida y normaliza la entrada, aplicando defaults. Lanza `MortgageInputError`
 * cuando algún parámetro es inválido.
 */
function normalizeInput(input: MortgageInput): {
  principal: number;
  periodicRate: number;
  totalMonths: number;
  system: AmortizationSystem;
  extraMonthlyPayment: number;
} {
  const { principal, annualInterestRatePercent, term } = input;
  const termUnit: TermUnit = input.termUnit ?? 'years';
  const system: AmortizationSystem = input.system ?? 'french';
  const extraMonthlyPayment = input.extraMonthlyPayment ?? 0;

  if (!Number.isFinite(principal) || principal <= 0) {
    throw new MortgageInputError('El principal debe ser un número mayor a 0.');
  }
  if (!Number.isFinite(annualInterestRatePercent) || annualInterestRatePercent < 0) {
    throw new MortgageInputError('La tasa de interés anual debe ser un número >= 0.');
  }
  if (!Number.isInteger(term) || term <= 0) {
    throw new MortgageInputError('El plazo debe ser un entero mayor a 0.');
  }
  if (!Number.isFinite(extraMonthlyPayment) || extraMonthlyPayment < 0) {
    throw new MortgageInputError('El pago extra mensual debe ser un número >= 0.');
  }

  const totalMonths = termToMonths(term, termUnit);
  const periodicRate = annualInterestRatePercent / 100 / MONTHS_PER_YEAR;

  return { principal, periodicRate, totalMonths, system, extraMonthlyPayment };
}

/**
 * Calcula la cuota mensual constante bajo el sistema francés.
 * Con tasa 0 la cuota es simplemente capital / plazo.
 */
export function calculateMonthlyPayment(
  principal: number,
  periodicRate: number,
  totalMonths: number,
): number {
  if (periodicRate === 0) {
    return principal / totalMonths;
  }
  const factor = (1 + periodicRate) ** totalMonths;
  return (principal * periodicRate * factor) / (factor - 1);
}

/**
 * Genera el cronograma de amortización completo aplicando pagos extra a capital.
 * Soporta sistema francés (cuota constante) y alemán (amortización constante).
 */
function buildSchedule(
  principal: number,
  periodicRate: number,
  totalMonths: number,
  system: AmortizationSystem,
  extraMonthlyPayment: number,
): AmortizationPeriod[] {
  const schedule: AmortizationPeriod[] = [];
  const basePayment = calculateMonthlyPayment(principal, periodicRate, totalMonths);
  const constantPrincipal = principal / totalMonths;

  let balance = principal;
  let period = 0;

  while (balance > BALANCE_EPSILON && period < MAX_PERIODS) {
    period += 1;
    const interest = balance * periodicRate;

    let scheduledPrincipal =
      system === 'german' ? constantPrincipal : basePayment - interest;
    // Con tasa 0 el sistema francés degenera a amortización constante.
    if (!Number.isFinite(scheduledPrincipal) || scheduledPrincipal < 0) {
      scheduledPrincipal = 0;
    }

    let extra = Math.min(extraMonthlyPayment, Math.max(balance - scheduledPrincipal, 0));
    let principalPaid = scheduledPrincipal + extra;

    // Último período: no amortizar más que el saldo pendiente.
    if (principalPaid > balance) {
      principalPaid = balance;
      extra = Math.max(principalPaid - scheduledPrincipal, 0);
    }

    balance -= principalPaid;
    if (balance < BALANCE_EPSILON) {
      balance = 0;
    }

    schedule.push({
      period,
      payment: round(interest + principalPaid),
      interest: round(interest),
      principal: round(principalPaid - extra),
      extraPayment: round(extra),
      remainingBalance: round(balance),
    });
  }

  return schedule;
}

/**
 * Punto de entrada del motor: valida la entrada, construye el cronograma y
 * agrega los totales. Es una función pura y determinista.
 */
export function calculateMortgage(input: MortgageInput): MortgageResult {
  const { principal, periodicRate, totalMonths, system, extraMonthlyPayment } =
    normalizeInput(input);

  const schedule = buildSchedule(
    principal,
    periodicRate,
    totalMonths,
    system,
    extraMonthlyPayment,
  );

  const monthlyPayment = calculateMonthlyPayment(principal, periodicRate, totalMonths);

  let totalPaid = 0;
  let totalInterest = 0;
  for (const p of schedule) {
    totalPaid += p.payment;
    totalInterest += p.interest;
  }

  return {
    monthlyPayment: round(monthlyPayment),
    totalPaid: round(totalPaid),
    totalInterest: round(totalInterest),
    totalPrincipal: round(principal),
    totalPeriods: schedule.length,
    periodicRate,
    schedule,
  };
}

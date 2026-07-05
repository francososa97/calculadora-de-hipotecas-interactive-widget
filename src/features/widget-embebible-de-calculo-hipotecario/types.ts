/**
 * Tipos del Widget Embebible de Cálculo Hipotecario.
 *
 * Nota: `src/shared/types/index.ts` aún no existe en el scaffold, por lo que los
 * tipos de dominio se definen localmente. Cuando el módulo compartido esté
 * disponible, estos tipos pueden re-exportarse desde allí sin romper consumidores.
 */

/** Datos de entrada del formulario, ya normalizados a números. */
export interface MortgageInput {
  /** Precio total de la propiedad, en la moneda del sitio. */
  readonly propertyPrice: number;
  /** Pago inicial (anticipo) aportado por el comprador. */
  readonly downPayment: number;
  /** Tasa de interés nominal anual, en porcentaje (ej. 7.5 = 7.5%). */
  readonly annualInterestRate: number;
  /** Plazo del crédito en años. */
  readonly termYears: number;
}

/** Una fila de la tabla de amortización. */
export interface AmortizationRow {
  readonly period: number;
  readonly payment: number;
  readonly principal: number;
  readonly interest: number;
  readonly balance: number;
}

/** Resultado calculado del crédito. */
export interface MortgageResult {
  /** Monto financiado (precio - anticipo). */
  readonly loanAmount: number;
  /** Cuota periódica (mensual). */
  readonly monthlyPayment: number;
  /** Total pagado a lo largo de la vida del crédito. */
  readonly totalPaid: number;
  /** Total de intereses pagados. */
  readonly totalInterest: number;
  /** Cantidad total de cuotas. */
  readonly numberOfPayments: number;
  /** Tabla de amortización completa. */
  readonly schedule: readonly AmortizationRow[];
}

/** Error de validación asociado a un campo del formulario. */
export interface FieldError {
  readonly field: keyof MortgageInput;
  readonly message: string;
}

/**
 * Resultado de validar el formulario: o bien los datos válidos, o la lista de
 * errores por campo. Discriminado por `ok` para un manejo type-safe.
 */
export type ValidationResult =
  | { readonly ok: true; readonly value: MortgageInput }
  | { readonly ok: false; readonly errors: readonly FieldError[] };

/** Nombres de los campos del formulario, en orden de render. */
export const FIELD_NAMES = [
  'propertyPrice',
  'downPayment',
  'annualInterestRate',
  'termYears',
] as const;

/** Opciones de configuración del widget al montarlo. */
export interface WidgetConfig {
  /** Código de moneda ISO 4217 para el formateo (ej. 'USD', 'EUR', 'ARS'). */
  readonly currency?: string;
  /** Locale BCP-47 para formatear números (ej. 'es-AR', 'en-US'). */
  readonly locale?: string;
  /** Valores iniciales del formulario. */
  readonly defaults?: Partial<MortgageInput>;
  /**
   * Callback invocado cada vez que se calcula un resultado válido.
   * Útil para lead-gen / analytics del sitio anfitrión.
   */
  readonly onCalculate?: (result: MortgageResult, input: MortgageInput) => void;
}

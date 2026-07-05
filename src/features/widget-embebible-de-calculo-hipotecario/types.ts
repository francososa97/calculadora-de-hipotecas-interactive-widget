/**
 * Tipos del widget embebible de cálculo hipotecario (Task E1-T2).
 * Se definen localmente porque src/shared/types/index.ts aún no existe en el
 * repositorio; migrar aquí cuando el módulo compartido esté disponible.
 */

/** Configuración resuelta que recibe el widget para renderizarse. */
export interface MortgageWidgetConfig {
  /** Monto inicial del préstamo. */
  readonly amount: number;
  /** Tasa nominal anual expresada en porcentaje (p. ej. 5.5 = 5,5%). */
  readonly annualRatePct: number;
  /** Plazo del crédito en años. */
  readonly years: number;
  /** Código de moneda ISO 4217 (p. ej. USD, ARS, EUR). */
  readonly currency: string;
  /** Locale BCP 47 para formateo (p. ej. es-AR). */
  readonly locale: string;
  /** Color de acento aplicado a la UI dentro del Shadow DOM. */
  readonly accentColor: string;
  /** Título mostrado en la cabecera del widget. */
  readonly title: string;
  /** Texto del botón de llamada a la acción. */
  readonly ctaLabel: string;
  /** URL de destino del CTA; null oculta el botón. */
  readonly ctaUrl: string | null;
}

/** Parámetros de una simulación hipotecaria puntual. */
export interface MortgageInput {
  readonly amount: number;
  readonly annualRatePct: number;
  readonly years: number;
}

/** Resultado calculado de una simulación hipotecaria. */
export interface MortgageResult {
  /** Cuota mensual (sistema francés). */
  readonly monthlyPayment: number;
  /** Suma total abonada a lo largo del crédito. */
  readonly totalPaid: number;
  /** Intereses totales pagados. */
  readonly totalInterest: number;
  /** Cantidad total de cuotas. */
  readonly numberOfPayments: number;
}

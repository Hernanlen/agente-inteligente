import { fmtBs } from '../lib/format'
import type { Plan } from '../lib/types'
import { Icon, type IconName } from './Icon'

interface CostBreakdownProps {
  plan: Plan
}

const ICONO_COSTO: Record<string, IconName> = {
  'Arancel SEGIP': 'id-card',
  'Antecedentes policiales': 'shield',
  'Certificado médico': 'activity',
  Autoescuela: 'school',
  'Revisión y copias': 'clipboard',
  Transporte: 'route',
}

const COLOR_COSTO: Record<string, string> = {
  'Arancel SEGIP': 'var(--c-1)',
  'Antecedentes policiales': 'var(--c-2)',
  'Certificado médico': 'var(--c-4)',
  Autoescuela: 'var(--c-3)',
  'Revisión y copias': 'var(--c-6)',
  Transporte: 'var(--c-5)',
}

export function CostBreakdown({ plan }: CostBreakdownProps) {
  const maximo = Math.max(...plan.costo_desglose.map((d) => d.monto), 1)
  const gestion = plan.costo_desglose
    .filter((d) => d.concepto !== 'Transporte')
    .reduce((acc, d) => acc + d.monto, 0)
  const transporte = plan.costo_desglose.find((d) => d.concepto === 'Transporte')?.monto ?? 0

  return (
    <section className="card costs">
      <div className="costs__head">
        <div>
          <span className="card__eyebrow">
            <Icon name="coins" size={14} /> Desglose económico
          </span>
          <h2>{fmtBs(plan.costo_total)}</h2>
          <p>
            {fmtBs(gestion)} en trámites y {fmtBs(transporte)} en movilidad urbana.
          </p>
        </div>
        <span className="costs__badge">
          {plan.categoria.id} · arancel {plan.categoria.arancel} Bs
        </span>
      </div>

      <ul className="costs__list">
        {plan.costo_desglose.map((item) => (
          <li key={item.concepto} className="cost-row">
            <span className="cost-row__icon" style={{ color: COLOR_COSTO[item.concepto] }}>
              <Icon name={ICONO_COSTO[item.concepto] ?? 'wallet'} size={16} />
            </span>
            <span className="cost-row__body">
              <span className="cost-row__label">
                {item.concepto}
                <strong>{fmtBs(item.monto)}</strong>
              </span>
              <span className="cost-row__bar">
                <i
                  style={{
                    width: `${(item.monto / maximo) * 100}%`,
                    background: COLOR_COSTO[item.concepto],
                  }}
                />
              </span>
            </span>
            <span className="cost-row__pct">
              {((item.monto / plan.costo_total) * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>

      <div className="costs__foot">
        <div>
          <span>Total estimado</span>
          <strong>{fmtBs(plan.costo_total)}</strong>
        </div>
        <p>
          <Icon name="info" size={13} /> Montos referenciales del informe. Verifique aranceles
          vigentes antes de pagar.
        </p>
      </div>
    </section>
  )
}

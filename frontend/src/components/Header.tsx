import { useEffect, useRef, useState } from 'react'
import type { Vista } from '../lib/types'
import { Icon } from './Icon'

interface HeaderProps {
  fuente: 'api' | 'offline' | 'detectando'
  tieneResultado: boolean
  vista: Vista
  onVista: (vista: Vista) => void
  onInicio: () => void
  onMetodologia: () => void
  onExportarJSON: () => void
  onExportarCSV: () => void
  onExportarMarkdown: () => void
  onImprimir: () => void
}

const NAV: Array<{ id: Vista; nombre: string; icono: 'route' | 'chart' | 'table' | 'compare' }> = [
  { id: 'plan', nombre: 'Hoja de ruta', icono: 'route' },
  { id: 'evolucion', nombre: 'Evolución', icono: 'chart' },
  { id: 'inspector', nombre: 'Inspector', icono: 'table' },
  { id: 'comparador', nombre: 'Comparador', icono: 'compare' },
]

export function Header({
  fuente,
  tieneResultado,
  vista,
  onVista,
  onInicio,
  onMetodologia,
  onExportarJSON,
  onExportarCSV,
  onExportarMarkdown,
  onImprimir,
}: HeaderProps) {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuAbierto) return
    const cerrar = (evento: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(evento.target as Node)) setMenuAbierto(false)
    }
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [menuAbierto])

  const estado =
    fuente === 'api'
      ? { texto: 'API conectada', clase: 'status--online' }
      : fuente === 'offline'
        ? { texto: 'Modo offline', clase: 'status--offline' }
        : { texto: 'Detectando…', clase: 'status--pending' }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button type="button" className="brand" onClick={onInicio} aria-label="Ir al inicio">
          <span className="brand__mark">
            <Icon name="dna" size={22} />
          </span>
          <span className="brand__text">
            <span className="brand__name">
              SEGIP<span>·</span>AI
            </span>
            <span className="brand__sub">Planificador evolutivo</span>
          </span>
        </button>

        {tieneResultado ? (
          <nav className="nav" aria-label="Secciones del plan">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav__btn ${vista === item.id ? 'is-active' : ''}`}
                onClick={() => onVista(item.id)}
                aria-current={vista === item.id ? 'page' : undefined}
              >
                <Icon name={item.icono} size={15} />
                {item.nombre}
              </button>
            ))}
          </nav>
        ) : (
          <span className="header-tagline">Algoritmos Genéticos · SEGIP-SEGELIC</span>
        )}

        <div className="header-actions">
          <span className={`status ${estado.clase}`} title="El motor local garantiza el funcionamiento sin internet">
            <i />
            {estado.texto}
          </span>

          <button type="button" className="btn btn--ghost btn--sm header-method" onClick={onMetodologia}>
            <Icon name="book" size={15} />
            Metodología
          </button>

          {tieneResultado ? (
            <>
              <button
                type="button"
                className="btn btn--ghost btn--icon"
                onClick={onImprimir}
                title="Imprimir o guardar como PDF"
                aria-label="Imprimir o guardar como PDF"
              >
                <Icon name="print" size={17} />
              </button>
              <div className="menu" ref={menuRef}>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => setMenuAbierto((v) => !v)}
                  aria-expanded={menuAbierto}
                  aria-haspopup="menu"
                >
                  <Icon name="download" size={16} />
                  Exportar
                  <Icon name="chevron-down" size={14} />
                </button>
                {menuAbierto ? (
                  <div className="menu__panel" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onExportarJSON()
                        setMenuAbierto(false)
                      }}
                    >
                      <Icon name="file" size={16} />
                      <span>
                        JSON completo
                        <small>Plan + historial + comparación</small>
                      </span>
                      <em>.json</em>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onExportarCSV()
                        setMenuAbierto(false)
                      }}
                    >
                      <Icon name="table" size={16} />
                      <span>
                        Convergencia CSV
                        <small>Máx, promedio y mínimo por generación</small>
                      </span>
                      <em>.csv</em>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onExportarMarkdown()
                        setMenuAbierto(false)
                      }}
                    >
                      <Icon name="file" size={16} />
                      <span>
                        Informe Markdown
                        <small>Hoja de ruta y tabla de convergencia</small>
                      </span>
                      <em>.md</em>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onImprimir()
                        setMenuAbierto(false)
                      }}
                    >
                      <Icon name="print" size={16} />
                      <span>
                        Imprimir / PDF
                        <small>Informe de evidencia para la entrega</small>
                      </span>
                      <em>PDF</em>
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </header>
  )
}

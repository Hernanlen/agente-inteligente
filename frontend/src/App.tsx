import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { Header } from './components/Header'
import { Landing } from './components/Landing'
import { Methodology } from './components/Methodology'
import { PrintReport } from './components/PrintReport'
import { Icon } from './components/Icon'
import { apiEstaDisponible, detectarApi, optimizarAgente } from './lib/api'
import { exportarCSV, exportarJSON, exportarMarkdown, imprimir } from './lib/export'
import {
  CONFIG_INICIAL,
  PERFIL_INICIAL,
  cargarChecklist,
  cargarConfig,
  cargarPerfil,
  guardarChecklist,
  guardarConfig,
  guardarPerfil,
} from './lib/storage'
import { validarPerfil } from './lib/validation'
import type { ConfigGA, Perfil, RespuestaOptimizar, Vista } from './lib/types'

const PERFIL_EJEMPLO: Perfil = {
  nombre: 'Hernán Laruta',
  edad: 20,
  ci_vigente: true,
  categoria: 'P',
  zona: 'zona_sur',
  requisitos: {
    medico: false,
    autoescuela: false,
    antecedentes: true,
    deposito: false,
  },
  prioridad: 'equilibrado',
}

export default function App() {
  const [perfil, setPerfil] = useState<Perfil>(() => cargarPerfil())
  const [config, setConfig] = useState<ConfigGA>(() => cargarConfig())
  const [respuesta, setRespuesta] = useState<RespuestaOptimizar | null>(null)
  const [vista, setVista] = useState<Vista>('plan')
  const [cargando, setCargando] = useState(false)
  const [fuente, setFuente] = useState<'api' | 'offline' | 'detectando'>('detectando')
  const [error, setError] = useState<string | null>(null)
  const [generacion, setGeneracion] = useState(0)
  const [reproduciendo, setReproduciendo] = useState(false)
  const [seleccionado, setSeleccionado] = useState<string | null>(null)
  const [checklist, setChecklist] = useState<Record<string, boolean>>({})
  const arriba = useRef<HTMLDivElement>(null)

  const validacion = useMemo(() => validarPerfil(perfil), [perfil])
  const resultado = respuesta?.resultado ?? null

  useEffect(() => {
    let activo = true
    detectarApi().then((disponible) => {
      if (activo) setFuente(disponible ? 'api' : 'offline')
    })
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    guardarPerfil(perfil)
  }, [perfil])

  useEffect(() => {
    guardarConfig(config)
  }, [config])

  useEffect(() => {
    if (!resultado) return
    setGeneracion(resultado.historial.length - 1)
    setSeleccionado(resultado.mejor.cromosoma)
    setChecklist(cargarChecklist(resultado.mejor.cromosoma))
  }, [resultado])

  useEffect(() => {
    if (!reproduciendo || !resultado) return
    const total = resultado.historial.length - 1
    if (generacion >= total) {
      setReproduciendo(false)
      return
    }
    const temporizador = window.setInterval(() => {
      setGeneracion((actual) => {
        if (actual >= total) {
          setReproduciendo(false)
          return actual
        }
        return actual + 1
      })
    }, 260)
    return () => window.clearInterval(temporizador)
  }, [reproduciendo, resultado, generacion])

  useEffect(() => {
    arriba.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [vista, Boolean(resultado)])

  const ejecutar = useCallback(
    async (perfilObjetivo: Perfil, configObjetivo: ConfigGA) => {
      setCargando(true)
      setError(null)
      try {
        const datos = await optimizarAgente(perfilObjetivo, configObjetivo)
        setRespuesta(datos)
        if (datos.resultado) {
          setVista('plan')
          setReproduciendo(false)
        }
        setFuente(datos.meta.fuente === 'api' ? 'api' : apiEstaDisponible() ? 'api' : 'offline')
      } catch (e) {
        setError(
          e instanceof Error
            ? `No se pudo completar la optimización: ${e.message}`
            : 'No se pudo completar la optimización.',
        )
      } finally {
        setCargando(false)
      }
    },
    [],
  )

  const onSubmit = () => {
    if (!validacion.habilitado) return
    void ejecutar(perfil, config)
  }

  const onRerun = () => {
    if (!validacion.habilitado) return
    void ejecutar(perfil, config)
  }

  const onEditarPerfil = () => {
    setRespuesta(null)
    setVista('plan')
    setReproduciendo(false)
  }

  const onEjemplo = () => {
    setPerfil(PERFIL_EJEMPLO)
    setConfig(CONFIG_INICIAL)
    setRespuesta(null)
    setVista('plan')
  }

  const onToggleChecklist = (id: string, valor: boolean) => {
    if (!resultado) return
    const siguiente = { ...checklist, [id]: valor }
    setChecklist(siguiente)
    guardarChecklist(resultado.mejor.cromosoma, siguiente)
  }

  const onReiniciarChecklist = () => {
    if (!resultado) return
    setChecklist({})
    guardarChecklist(resultado.mejor.cromosoma, {})
  }

  const onPlay = () => {
    if (!resultado) return
    if (generacion >= resultado.historial.length - 1) setGeneracion(0)
    setReproduciendo((v) => !v)
  }

  const onMetodologia = () => {
    setVista('metodologia')
    if (resultado) setRespuesta((r) => r)
  }

  const onExportarJSON = () => {
    if (!resultado) return
    exportarJSON(resultado, perfil, config, checklist)
  }

  const onExportarCSV = () => {
    if (!resultado) return
    exportarCSV(resultado)
  }

  const onExportarMarkdown = () => {
    if (!resultado) return
    exportarMarkdown(resultado, checklist)
  }

  return (
    <div className="app" ref={arriba}>
      <Header
        fuente={fuente}
        tieneResultado={Boolean(resultado)}
        vista={vista}
        onVista={setVista}
        onInicio={onEditarPerfil}
        onMetodologia={onMetodologia}
        onExportarJSON={onExportarJSON}
        onExportarCSV={onExportarCSV}
        onExportarMarkdown={onExportarMarkdown}
        onImprimir={imprimir}
      />

      {error ? (
        <div className="container">
          <div className="alert-bar" role="alert">
            <Icon name="alert" size={17} />
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)} aria-label="Cerrar aviso">
              <Icon name="close" size={15} />
            </button>
          </div>
        </div>
      ) : null}

      {resultado ? (
        <>
          <Dashboard
            resultado={resultado}
            vista={vista}
            generacion={generacion}
            onGeneracion={setGeneracion}
            reproduciendo={reproduciendo}
            onPlay={onPlay}
            seleccionado={seleccionado}
            onSeleccionar={setSeleccionado}
            config={config}
            onConfigChange={setConfig}
            onRerun={onRerun}
            cargando={cargando}
            checklist={checklist}
            onToggleChecklist={onToggleChecklist}
            onReiniciarChecklist={onReiniciarChecklist}
            onEditarPerfil={onEditarPerfil}
            fuente={fuente}
            duracion={respuesta?.meta.duracion_ms}
          />
          <PrintReport resultado={resultado} checklist={checklist} />
        </>
      ) : vista === 'metodologia' ? (
        <main className="dashboard">
          <div className="container">
            <button type="button" className="back-link" onClick={onEditarPerfil}>
              <Icon name="arrow-left" size={15} /> Volver al formulario
            </button>
            <Methodology resultado={null} />
          </div>
        </main>
      ) : (
        <Landing
          perfil={perfil}
          onChange={setPerfil}
          config={config}
          onConfigChange={setConfig}
          validacion={validacion}
          onSubmit={onSubmit}
          cargando={cargando}
          onEjemplo={onEjemplo}
          fuente={fuente}
        />
      )}

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__brand">
            <span className="brand__mark brand__mark--sm">
              <Icon name="dna" size={16} />
            </span>
            <div>
              <strong>SEGIP·AI</strong>
              <span>Planificador evolutivo de trámites</span>
            </div>
          </div>
          <p className="site-footer__note">
            Trabajo académico de Inteligencia Artificial · Universidad Mayor de San Andrés.
            Tiempos, aranceles y requisitos son referenciales: confirme la normativa vigente en
            SEGIP y Banco Unión.
          </p>
          <div className="site-footer__meta">
            <button type="button" onClick={onMetodologia}>
              <Icon name="book" size={14} /> Metodología
            </button>
            <span>React · FastAPI · AG de 12 bits</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

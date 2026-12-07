import { useState, useMemo, useEffect, useRef, ChangeEvent } from 'react'
import { TRADUCCIONES, type Traduccion } from '../i18n/traducciones'
import { obtenerPaises, obtenerEntidades, obtenerMunicipios } from '../services/catalogos'

export type InstitucionForm = {
  nombreInstitucion: string
  tipoInstitucion: string
  tipoInstitucionNivelUno: string
  tipoInstitucionNivelDos: string
  pais: string
  entidad: string
  municipio: string
  privada: string
  nombre: string
  correo: string
  observaciones: string
  origenInformacion: string
  origenInformacionOtro: string 
}

export const FORM_INICIAL: InstitucionForm = {
  nombreInstitucion: '', 
  tipoInstitucion: '', 
  tipoInstitucionNivelUno: '', 
  tipoInstitucionNivelDos: '',
  pais: '', 
  entidad: '', 
  municipio: '', 
  privada: '', 
  nombre: '', 
  correo: '', 
  observaciones: '', 
  origenInformacion: '',
  origenInformacionOtro: '', 
}

export const limpiarNombreInstitucion = (s: string) =>
  s.toUpperCase().normalize('NFD').replace(/N\u0303/g, 'Ñ').replace(/[\u0300-\u036f]/g, '').replace(/[.,]/g, '').replace(/_/g, ' ').replace(/^\s+/, '').replace(/\s{2,}/g, ' ')

export const normalizar = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
export const normalizarMayus = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()

function AutocompleteTabla({ 
  value, onChange, opciones, placeholder, disabled, onSearch 
}: { 
  value: string, onChange: (id: string) => void, opciones: any[], placeholder: string, disabled?: boolean, onSearch?: (search: string) => void
}) {
  const [abierto, setAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [escribiendo, setEscribiendo] = useState(false) 
  const contenedorRef = useRef<HTMLDivElement>(null)
  const [textoFijo, setTextoFijo] = useState('')

  const opcionSeleccionada = opciones.find(o => String(o.id) === value)
  
  useEffect(() => {
    if (opcionSeleccionada) {
      setTextoFijo(opcionSeleccionada.nombre)
    }
  }, [opcionSeleccionada])

  const textoMostrado = escribiendo 
    ? busqueda 
    : (opcionSeleccionada?.nombre ?? (disabled && value === '143' ? 'México' : textoFijo))

  useEffect(() => {
    const handler = (e: MouseEvent) => { 
      if (contenedorRef.current && !contenedorRef.current.contains(e.target as Node)) {
        setAbierto(false)
        setEscribiendo(false)
        setBusqueda('')
      }
    }
    document.addEventListener('mousedown', handler); return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtrados = useMemo(() => {
    const q = normalizar(busqueda)
    if (!q) return opciones
    return opciones.filter((o) => normalizar(o.nombre).includes(q))
  }, [busqueda, opciones])

  return (
    <div ref={contenedorRef} className="relative">
      <input
        type="text"
        placeholder={placeholder}
        value={textoMostrado}
        disabled={disabled}
        onChange={(e) => {
          setBusqueda(e.target.value)
          setEscribiendo(true)
          setAbierto(true)
          if (onSearch) onSearch(e.target.value) 
          if (e.target.value === '') {
            onChange('') 
            setTextoFijo('')
          }
        }}
        onFocus={() => { setAbierto(true); setEscribiendo(true); setBusqueda('') }}
        autoComplete="off"
        className={`w-full rounded-md shadow-sm p-2 border focus:border-[#5c0a2e] focus:ring-[#5c0a2e] ${
          disabled ? 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed' : 'bg-white border-gray-300'
        }`}
      />
      
      {abierto && !disabled && filtrados.length > 0 && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-gray-100">
              {filtrados.slice(0, 300).map((op) => {
                const activo = String(op.id) === value
                return (
                  <tr 
                    key={op.id} 
                    onClick={() => { 
                      onChange(String(op.id)); 
                      setTextoFijo(op.nombre);
                      setAbierto(false); 
                      setEscribiendo(false); 
                      setBusqueda('') 
                    }}
                    className={`cursor-pointer transition-colors ${activo ? 'bg-[#5c0a2e]/5' : 'hover:bg-gray-50'}`}
                  >
                    <td className="px-3 py-2 text-gray-700">{op.nombre}</td>
                    <td className="px-3 py-2 w-10 text-center">
                      <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full border-2 ${activo ? 'border-[#5c0a2e] bg-[#5c0a2e]' : 'border-gray-300'}`}>
                        {activo && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function NivelConOpciones({ form, setForm, name, opciones, t }: any) {
  const valorActual = form[name]
  const otra = t === TRADUCCIONES.en ? 'Other' : 'Otro'
  const opcionInicial = opciones.includes(valorActual) ? valorActual : valorActual ? otra : ''
  const [opcion, setOpcion] = useState<string>(opcionInicial)
  const [otroTexto, setOtroTexto] = useState(opcionInicial === otra ? valorActual : '')

  const aplicar = (op: string, textoOtro: string) => { setForm((prev: any) => ({ ...prev, [name]: op === otra ? textoOtro : op })) }
  const handleOpcionClick = (op: string) => { setOpcion(op); if (op === otra) aplicar(otra, otroTexto); else { setOtroTexto(''); aplicar(op, '') } }
  const handleOtroChange = (texto: string) => { setOtroTexto(texto); aplicar(otra, texto) }

  return (
    <div className="px-4 pb-4 space-y-3">
      <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr><th className="text-left font-medium px-3 py-2">{t.tablaTipo}</th><th className="text-left font-medium px-3 py-2 w-24">{t.tablaSeleccion}</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {opciones.map((op: string) => {
              const activa = opcion === op
              return (
                <tr key={op} onClick={() => handleOpcionClick(op)} className={`cursor-pointer transition-colors ${activa ? 'bg-[#5c0a2e]/5' : 'hover:bg-gray-50'}`}>
                  <td className="px-3 py-2 text-gray-700">{op}</td>
                  <td className="px-3 py-2"><span className={`inline-flex items-center justify-center w-5 h-5 rounded-full border-2 ${activa ? 'border-[#5c0a2e] bg-[#5c0a2e]' : 'border-gray-300'}`}>{activa && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {opcion === otra && (
        <div className="space-y-1.5 pt-2">
          <label htmlFor={`otro-${name}`} className="text-xs font-medium text-gray-600">{t.especificaTipo}</label>
          <input id={`otro-${name}`} type="text" placeholder={t.phOtroTipo} value={otroTexto} onChange={(e) => handleOtroChange(e.target.value)} autoFocus className="w-full border-gray-300 rounded-md p-2 border" />
        </div>
      )}
    </div>
  )
}

function NivelesAcordeon({ form, setForm, t }: any) {
  const [abierto, setAbierto] = useState<string | null>(null)
  const toggle = (key: string) => setAbierto((prev) => (prev === key ? null : key))

  const HeaderNivel = ({ nivelKey, label }: { nivelKey: string, label: string }) => {
    const activo = abierto === nivelKey
    const tieneValor = (form as any)[nivelKey].trim().length > 0
    return (
      <button type="button" onClick={() => toggle(nivelKey)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold ${tieneValor ? 'bg-[#5c0a2e] text-white' : 'bg-gray-200 text-gray-600'}`}>{tieneValor ? '✓' : '·'}</span>
          <span className="text-sm font-bold text-gray-700">{label}</span>
          {tieneValor && !activo && <span className="text-xs text-gray-400 truncate max-w-50">— {(form as any)[nivelKey]}</span>}
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`text-gray-400 transition-transform ${activo ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9" /></svg>
      </button>
    )
  }

  return (
    <div className="md:col-span-3 rounded-lg border border-gray-200 bg-gray-50/50 mt-2">
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-[#000000] font-(family-name:--font-patria)">{t.nivelesTitulo} <span className="text-[#fc2222]">*</span></h3>
        <p className="text-xs text-gray-500 mt-0.5">{t.nivelesSubtitulo}</p>
      </div>
      <ul className="divide-y divide-gray-200">
        <li>
          <HeaderNivel nivelKey="tipoInstitucionNivelUno" label={t.nivelUno} />
          {abierto === 'tipoInstitucionNivelUno' && <NivelConOpciones form={form} setForm={setForm} name="tipoInstitucionNivelUno" opciones={t.opcionesNivelUno} t={t}  />}
        </li>
        <li>
          <HeaderNivel nivelKey="tipoInstitucionNivelDos" label={t.nivelDos} />
          {abierto === 'tipoInstitucionNivelDos' && <NivelConOpciones form={form} setForm={setForm} name="tipoInstitucionNivelDos" opciones={t.opcionesNivelDos} t={t} />}
        </li>
      </ul>
    </div>
  )
}

export function FormularioAlta({ 
  form, 
  setForm, 
  handleSubmit, 
  handleChange, 
  bloqueado, 
  enviado, 
  setVista, 
  t, 
  paises, 
  entidades, 
  municipios, 
  setBusquedaPais, 
  setBusquedaEntidad, 
  setBusquedaMunicipio, 
  institucionesSimilares,
  buscandoDuplicados 
}: any) {

  const camposObligatorios = [
    form.nombreInstitucion, 
    form.tipoInstitucion, 
    form.privada, 
    form.tipoInstitucionNivelUno, 
    form.tipoInstitucionNivelDos, 
    form.pais, 
    form.origenInformacion,
  ]

  const camposLlenos = camposObligatorios.filter((valor) => valor && valor.trim() !== '').length
  const progreso = Math.round((camposLlenos / camposObligatorios.length) * 100)

  return (
    <main className="flex-1 w-full p-4 md:p-8">
      
      <div className="flex items-center justify-between mb-4 pb-4 border-b-2 border-gray-200">
        <h1 className="text-2xl font-semibold text-gray-900 font-(family-name:--font-patria)">{t.altaTitulo}</h1>
      </div>

      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">{t.progreso}</span>
          <span className="text-sm font-bold text-(--pverde900)">{progreso}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div className="bg-(--dorado500) h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${progreso}%` }}></div>
        </div>
      </div>

      <p className="text-sm text-gray-500 mb-8">{t.altaSubtitulo}<span className="text-red-500">*</span>{t.altaSubtitulo2}</p>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 font-(family-name:--font-patria)">{t.datosInstitucion}</h3>
            <p className="text-sm text-gray-500">{t.infoIns}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5 md:col-span-2 relative">
              <label className="text-sm font-bold text-gray-700">{t.nombreInstitucion} <span className="text-red-500">*</span></label>
              <input
                name="nombreInstitucion"
                type="text"
                placeholder={t.phNombreInstitucion}
                value={form.nombreInstitucion}
                onChange={(e) => setForm((prev: any) => ({ ...prev, nombreInstitucion: limpiarNombreInstitucion(e.target.value) }))}
                onBlur={() => setForm((prev: any) => ({ ...prev, nombreInstitucion: prev.nombreInstitucion.trimEnd() }))}
                required
                className="w-full border-gray-300 rounded-md shadow-sm p-2 border focus:border-[#5c0a2e] focus:ring-[#5c0a2e]"
              />
              
              {buscandoDuplicados && (
                <p className="text-sm text-gray-500 mt-1">Buscando duplicados...</p>
              )}
              {!buscandoDuplicados && institucionesSimilares && institucionesSimilares.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-300 rounded-md shadow-sm p-3 text-sm mt-2">
                  <p className="font-semibold text-yellow-800 mb-1">Posibles duplicados encontrados:</p>
                  <ul className="list-disc pl-5 text-yellow-700 max-h-32 overflow-y-auto">
                    {institucionesSimilares.map((inst: any) => (
                      <li key={inst.id_institucion}>{inst.desc_institucion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700">{t.tipoInstitucion} <span className="text-red-500">*</span></label>
              <select name="tipoInstitucion" value={form.tipoInstitucion} onChange={handleChange} required className="w-full border-gray-300 rounded-md shadow-sm p-2 border focus:border-[#5c0a2e] focus:ring-[#5c0a2e]">
                <option value="">{t.seleccionaOpcion}</option>
                <option value="NACIONAL">{t.opcionNacional}</option>
                <option value="EXTRANJERA">{t.opcionExtranjera}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700">{t.privada} <span className="text-red-500">*</span></label>
              <select name="privada" value={form.privada} onChange={handleChange} required className="w-full border-gray-300 rounded-md shadow-sm p-2 border focus:border-[#5c0a2e] focus:ring-[#5c0a2e]">
                <option value="">{t.seleccionaOpcion}</option>
                <option value="SI">{t.opcionSi}</option>
                <option value="NO">{t.opcionNo}</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">{t.origenInformacion}</label>

              {form.origenInformacion === 'Otro' ? (
                <div className="relative">
                  <input
                    type="text"
                    name="origenInformacionOtro"
                    value={form.origenInformacionOtro}
                    onChange={handleChange}
                    className="input-style w-full pr-16"
                    placeholder="Especifica el origen"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      handleChange({ target: { name: 'origenInformacion', value: '' } } as any)
                      handleChange({ target: { name: 'origenInformacionOtro', value: '' } } as any)
                    }}
                    className="absolute right-3 top-2.5 text-xs text-slate-500 hover:text-[#13322e] underline"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <select
                  name="origenInformacion"
                  value={form.origenInformacion}
                  onChange={handleChange}
                  className="input-style w-full"
                >
                  <option value="">{t.seleccionaOpcion}</option>
                  {t.opcionesOrigen.map((op: string) => (
                    <option key={op} value={op}>{op}</option>
                  ))}
                </select>
              )}
            </div>
  
            <div className="space-y-1.5 md:col-span-3">
              <NivelesAcordeon form={form} setForm={setForm} t={t} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 font-(family-name:--font-patria)">{t.ubicacion}</h3>
            <p className="text-sm text-gray-500">{t.domicilio}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700">{t.pais} <span className="text-red-500">*</span></label>
              <AutocompleteTabla value={form.pais} onChange={(v) => setForm((prev: any) => ({ ...prev, pais: v }))} opciones={paises} placeholder="Selecciona o busca el país..." disabled={form.tipoInstitucion === 'NACIONAL'} onSearch={setBusquedaPais} />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700">{t.entidad} <span className="text-gray-400">{t.opcional}</span></label>
              <AutocompleteTabla value={form.entidad} onChange={(v) => setForm((prev: any) => ({ ...prev, entidad: v }))} opciones={entidades} placeholder="Selecciona o busca el estado..." disabled={bloqueado || !form.pais} onSearch={setBusquedaEntidad} />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700">{t.municipio} <span className="text-gray-400">{t.opcional}</span></label>
              <AutocompleteTabla value={form.municipio} onChange={(v) => setForm((prev: any) => ({ ...prev, municipio: v }))} opciones={municipios} placeholder="Selecciona o busca el municipio..." disabled={bloqueado || !form.entidad} onSearch={setBusquedaMunicipio} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 mt-8 border-t border-gray-200">
          <div />
          <div>
            <button type="submit" className="px-6 py-2 bg-[#5c0a2e] text-white rounded-md font-medium hover:bg-[#4a0825] flex items-center gap-2">
              {t.guardar}
            </button>
          </div>
        </div>
      </form>

      {enviado && (
        <div className="mt-6 bg-green-50 border border-green-200 p-4 rounded-md text-green-800 flex justify-between items-center">
          <span>{t.registradaOk}</span>
          <button type="button" onClick={() => setVista('lista')} className="font-semibold underline text-sm">Ver registradas</button>
        </div>
      )}
    </main>
  )
}

export function ModalEditar({ institucion, t, idioma, onCerrar, onGuardar, onEliminar, paises }: any) {

  const [form, setForm] = useState<InstitucionForm>({
    nombreInstitucion: institucion.desc_institucion,
    tipoInstitucion: institucion.tipo_institucion ?? '',
    tipoInstitucionNivelUno: institucion.nivel_uno_nombre ?? '',
    tipoInstitucionNivelDos: institucion.nivel_dos_nombre ?? '',
    pais: String(institucion.id_pais ?? ''),
    entidad: String(institucion.id_entidad ?? ''),
    municipio: String(institucion.id_municipio ?? ''),
    privada: institucion.ind_empresa === '1' || institucion.ind_empresa === 'S' ? 'SI' : 'NO',
    nombre: '',
    correo: '', 
    observaciones: '', 
    origenInformacion: institucion.origen_informacion 
        ? (t.opcionesOrigen.includes(institucion.origen_informacion) ? institucion.origen_informacion : 'Otro')
        : '',
    origenInformacionOtro: institucion.origen_informacion && !t.opcionesOrigen.includes(institucion.origen_informacion) 
        ? institucion.origen_informacion 
        : (institucion.origen_informacion_otro ?? ''),
  })

  const [entidades, setEntidades] = useState<any[]>([])
  const [municipios, setMunicipios] = useState<any[]>([])
  
  const [isFirstRender, setIsFirstRender] = useState(true)

  useEffect(() => {
    if (isFirstRender) {
      setIsFirstRender(false)
      return
    }

    if (form.tipoInstitucion === 'NACIONAL') {
      setForm((prev) => ({ ...prev, pais: '143', entidad: '', municipio: '' }))
    } else if (form.tipoInstitucion === 'EXTRANJERA') {
      setForm((prev) => ({ ...prev, pais: '', entidad: '', municipio: '' }))
    }
  }, [form.tipoInstitucion])

  useEffect(() => {
    let activo = true
    if (!form.pais) { setEntidades([]); return }
    obtenerEntidades(Number(form.pais)).then(lista => { if (activo) setEntidades(lista) }).catch(console.error)
    return () => { activo = false }
  }, [form.pais])

  useEffect(() => {
    let activo = true
    if (!form.entidad) { setMunicipios([]); return }
    obtenerMunicipios(Number(form.entidad)).then(lista => { if (activo) setMunicipios(lista) }).catch(console.error)
    return () => { activo = false }
  }, [form.entidad])

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-4 sticky top-0 bg-white z-10">
          <h2 className="text-lg font-semibold text-[#13322e] font-(family-name:--font-patria)">{idioma === 'es' ? 'Editar institución' : 'Edit institution'}</h2>
          <button onClick={onCerrar} className="text-slate-400 text-2xl">×</button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.nombreInstitucion}</label>
            <input
              type="text"
              name="nombreInstitucion"
              value={form.nombreInstitucion}
              onChange={(e) => setForm((prev) => ({ ...prev, nombreInstitucion: limpiarNombreInstitucion(e.target.value) }))}
              onBlur={() => setForm((prev) => ({ ...prev, nombreInstitucion: prev.nombreInstitucion.trimEnd() }))}
              className="input-style w-full"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.tipoInstitucion}</label>
            <select name="tipoInstitucion" value={form.tipoInstitucion} onChange={handleChange} className="input-style w-full">
              <option value="">{t.seleccionaOpcion}</option>
              <option value="NACIONAL">{t.opcionNacional}</option>
              <option value="EXTRANJERA">{t.opcionExtranjera}</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.nivelUno}</label>
            <input type="text" name="tipoInstitucionNivelUno" value={form.tipoInstitucionNivelUno} onChange={handleChange} className="input-style w-full" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.nivelDos}</label>
            <input type="text" name="tipoInstitucionNivelDos" value={form.tipoInstitucionNivelDos} onChange={handleChange} className="input-style w-full" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.pais}</label>
          <AutocompleteTabla 
            value={form.pais} 
            onChange={(v) => setForm((prev) => ({ ...prev, pais: v, entidad: '', municipio: '' }))} 
            opciones={paises} 
            placeholder="Selecciona un país"
            disabled={form.tipoInstitucion === 'NACIONAL'} 
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.entidad}</label>
            <AutocompleteTabla 
              value={form.entidad} 
              onChange={(v) => setForm((prev) => ({ ...prev, entidad: v, municipio: '' }))} 
              opciones={entidades} 
              placeholder="Selecciona una entidad"
              disabled={!form.pais}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.municipio}</label>
            <AutocompleteTabla 
              value={form.municipio} 
              onChange={(v) => setForm((prev) => ({ ...prev, municipio: v }))} 
              opciones={municipios} 
              placeholder="Selecciona un municipio"
              disabled={!form.entidad}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.privada}</label>
            <select name="privada" value={form.privada} onChange={handleChange} className="input-style w-full">
              <option value="">{t.seleccionaOpcion}</option>
              <option value="SI">{t.opcionSi}</option>
              <option value="NO">{t.opcionNo}</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">{t.origenInformacion}</label>
            
            {form.origenInformacion === 'Otro' ? (
              <div className="relative">
                <input
                  type="text"
                  name="origenInformacionOtro"
                  value={form.origenInformacionOtro}
                  onChange={handleChange}
                  className="input-style w-full pr-16"
                  placeholder="Especifica el origen"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => {
                    handleChange({ target: { name: 'origenInformacion', value: '' } } as any)
                    handleChange({ target: { name: 'origenInformacionOtro', value: '' } } as any)
                  }}
                  className="absolute right-3 top-2.5 text-xs text-slate-500 hover:text-[#13322e] underline"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <select
                name="origenInformacion"
                value={form.origenInformacion}
                onChange={handleChange}
                className="input-style w-full"
              >
                <option value="">{t.seleccionaOpcion}</option>
                {t.opcionesOrigen.map((op: string) => (
                  <option key={op} value={op}>{op}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 p-4 sticky bottom-0 bg-white">
          <button type="button" onClick={onEliminar} className="text-sm font-medium text-(--pguinda600) hover:text-(--pguinda900) transition-colors">
            {idioma === 'es' ? 'Eliminar' : 'Delete'}
          </button>
          <div className="flex gap-3">
            <button type="button" onClick={onCerrar} className="border border-slate-300 text-slate-700 px-4 py-2 rounded-md font-medium hover:bg-slate-50">{t.cancelar}</button>
            <button type="button" onClick={() => onGuardar(form)} className="bg-[#13322e] text-white px-4 py-2 rounded-md font-medium hover:bg-[#0d2320]">{idioma === 'es' ? 'Guardar' : 'Save'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
import { useState, ChangeEvent } from 'react'
import * as XLSX from 'xlsx'
import { crearInstitucion, type CrearInstitucionPayload } from '../services/instituciones'

export function CargaMasiva() {
  const [paso, setPaso] = useState(1)
  const [archivo, setArchivo] = useState<File | null>(null)

  const [datos, setDatos] = useState<any[]>([])
  const [cargando, setCargando] = useState(false)
  const [progreso, setProgreso] = useState(0)
  const [resultado, setResultado] = useState<{ exitos: number, errores: number } | null>(null)

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setArchivo(file)
    const reader = new FileReader()

    reader.onload = (evt) => {
      const bstr = evt.target?.result
      const wb = XLSX.read(bstr, { type: 'binary' })
      const wsname = wb.SheetNames[0]
      const ws = wb.Sheets[wsname]
      const data = XLSX.utils.sheet_to_json(ws)
      setDatos(data)
    }
    reader.readAsBinaryString(file)
  }

  const procesarCarga = async () => {
    if (datos.length === 0) return
    setCargando(true)
    setProgreso(0)
    let exitos = 0
    let errores = 0

    for (let i = 0; i < datos.length; i++) {
      const fila = datos[i]
      
      const payload: CrearInstitucionPayload = {
        desc_institucion: String(fila['Institución'] || '').trim().toUpperCase(),
        cve_institucion: `INST-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${i}`,
        cve_peoplesoft: '',
        tipo_institucion: fila['Tipo de institución'] === 'Nacional' ? 'NACIONAL' : 'EXTRANJERA',
        id_tipo_institucion: fila['Tipo de institución'] === 'Nacional' ? 1 : 2,
        id_pais: fila['País'] === 'Mexico' ? 143 : null,
        
        id_entidad: null, 
        id_entidad_ubicacion: null,
        id_municipio: null,
        id_tipo_inst_nivel_uno: null, 
        id_tipo_inst_nivel_dos: null,
        
        ind_empresa: '0',
        origen_informacion: null,
        origen_informacion_otro: null,
        observaciones: '',
      }

      try {
        await crearInstitucion(payload)
        exitos++
      } catch (error) {
        console.error(`Error en fila ${i + 1}:`, error)
        errores++
      }

      setProgreso(Math.round(((i + 1) / datos.length) * 100))
    }

    setCargando(false)
    setResultado({ exitos, errores })
    setPaso(5) 
  }

  return (
    <main className="flex-1 w-full p-4 md:p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-10 min-h-150">
        
        <div className="mb-8 border-b-2 border-gray-200 pb-4">
          <h1 className="text-2xl font-semibold text-gray-900 font-(family-name:--font-patria)">
            Carga Masiva de Instituciones
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Herramienta para la carga masiva de instituciones desde un archivo Excel.
          </p>
        </div>

        <div className="flex items-center justify-between mb-10 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 z-0 rounded"></div>
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#9d2449] z-0 rounded transition-all duration-300"
            style={{ width: `${((paso - 1) / 4) * 100}%` }}
          ></div>

          {['Reglas', 'Consideraciones', 'Plantilla', 'Subir archivo', 'Resumen'].map((label, index) => {
            const num = index + 1
            const activo = paso === num
            const completado = paso > num
            return (
              <div key={label} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors duration-300
                  ${activo ? 'bg-[#9d2449] border-[#9d2449] text-white' 
                    : completado ? 'bg-[#9d2449] border-[#9d2449] text-white' 
                    : 'bg-white border-gray-300 text-gray-400'}`}>
                  {completado ? '✓' : num}
                </div>
                <span className={`text-xs font-medium absolute top-10 whitespace-nowrap ${activo ? 'text-[#9d2449]' : 'text-gray-500'}`}>
                  {label}
                </span>
              </div>
            )
          })}
        </div>

        <div className="mt-12">

          {paso === 1 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800">Reglas de formato para la plantilla</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600">
                <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h3 className="font-bold text-gray-800 mb-2">1. Institución</h3>
                  <p>El nombre debe estar en mayúsculas y sin acentos. Evita caracteres especiales.</p>
                </div>
                <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h3 className="font-bold text-gray-800 mb-2">2. Ubicación</h3>
                  <p>El País, Entidad y Municipio deben coincidir exactamente con el catálogo del sistema.</p>
                </div>
                <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h3 className="font-bold text-gray-800 mb-2">3. Niveles</h3>
                  <p>Los niveles uno y dos deben ser texto válido (ej. Pública, Federal).</p>
                </div>
              </div>
            </div>
          )}

          {paso === 2 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800">Consideraciones</h2>
              <ul className="list-decimal pl-5 space-y-3 text-sm text-gray-700">
                <li>Utiliza únicamente archivos con extensión <strong>.xlsx</strong> o <strong>.xls</strong>.</li>
                <li>Tamaño máximo de <strong>15 MB</strong>.</li>
                <li>La primera fila del archivo debe contener los encabezados exactos.</li>
                <li>Se pueden cargar hasta <strong>3,000 instituciones</strong> por archivo.</li>
              </ul>
            </div>
          )}

          {paso === 3 && (
            <div className="space-y-6 text-center">
              <h2 className="text-lg font-semibold text-gray-800">Descarga la plantilla</h2>
              <p className="text-sm text-gray-600 max-w-2xl mx-auto">
                Oprime el botón para obtener una plantilla con la estructura correcta.
              </p>
              <div className="flex justify-center mt-6">
                <button className="px-6 py-3 bg-[#9d2449] text-white rounded-md font-medium hover:bg-[#7a1c39] transition-colors flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  Descargar plantilla Excel
                </button>
              </div>
            </div>
          )}

          {paso === 4 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800">Sube tu archivo Excel</h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 bg-gray-50 text-center">
                <input 
                  type="file" 
                  accept=".xlsx, .xls" 
                  id="file-upload" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-[#9d2449] mb-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  <span className="text-sm font-medium text-[#9d2449]">Examinar archivo</span>
                  <span className="text-xs text-gray-500 mt-1">Archivo .xlsx o .xls, máximo 3,000 registros</span>
                </label>
              </div>
              {archivo && (
                <div className="bg-green-50 border border-green-200 p-4 rounded-md">
                  <p className="text-sm text-green-800 font-medium">Archivo: {archivo.name}</p>
                  <p className="text-xs text-green-600 mt-1">{datos.length} registros detectados listos para subir.</p>
                </div>
              )}
            </div>
          )}

          {paso === 5 && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-3xl mb-4">
                ✓
              </div>
              <h2 className="text-lg font-semibold text-gray-800">¡Proceso completado!</h2>
              {resultado ? (
                <div className="space-y-2">
                  <p className="text-green-600 font-medium">Instituciones creadas: {resultado.exitos}</p>
                  {resultado.errores > 0 && (
                    <p className="text-red-500 text-sm">Errores encontrados: {resultado.errores}</p>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Procesando información...</p>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-between items-center border-t border-gray-200 pt-6 mt-12">
          <button 
            onClick={() => setPaso((p) => Math.max(p - 1, 1))} 
            disabled={paso === 1 || cargando}
            className={`px-4 py-2 rounded-md font-medium text-sm ${paso === 1 || cargando ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 bg-gray-100 hover:bg-gray-200'}`}
          >
            Anterior
          </button>
          
          {paso < 4 && (
            <button 
              onClick={() => setPaso((p) => Math.min(p + 1, 5))} 
              className="px-6 py-2 rounded-md font-medium text-sm text-white bg-[#9d2449] hover:bg-[#7a1c39]"
            >
              Siguiente
            </button>
          )}

          {paso === 4 && (
            <button 
              onClick={procesarCarga}
              disabled={!archivo || cargando}
              className={`px-6 py-2 rounded-md font-medium text-sm text-white ${!archivo || cargando ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#9d2449] hover:bg-[#7a1c39]'}`}
            >
              {cargando ? `Subiendo... ${progreso}%` : 'Iniciar Carga'}
            </button>
          )}

          {paso === 5 && (
            <button 
              onClick={() => { setPaso(1); setArchivo(null); setDatos([]); setResultado(null); }} 
              className="px-6 py-2 rounded-md font-medium text-sm text-white bg-[#9d2449] hover:bg-[#7a1c39]"
            >
              Nueva carga
            </button>
          )}
        </div>

        {cargando && paso === 4 && (
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
            <div className="bg-[#9d2449] h-2.5 rounded-full transition-all duration-300" style={{ width: `${progreso}%` }}></div>
          </div>
        )}

      </div>
    </main>
  )
}
import { useState } from 'react'

export function CargaMasiva() {
  const [paso, setPaso] = useState(1)
  const [archivo, setArchivo] = useState<File | null>(null)

  return (
    <main className="flex-1 w-full p-4 md:p-8">

      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-10 min-h-150">
        

        <div className="mb-8 border-b-2 border-gray-200 pb-4">
          <h1 className="text-2xl font-semibold text-gray-900 font-(family-name:--font-patria)">
            Plantilla de carga ICSOE
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Herramienta para la carga masiva de trabajadores. Sigue los pasos para conformar tu archivo.
          </p>
        </div>


        <div className="flex items-center justify-between mb-10 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 z-0 rounded"></div>
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#9d2449] z-0 rounded transition-all duration-300"
            style={{ width: `${((paso - 1) / 4) * 100}%` }}
          ></div>

          {['Contratista', 'Contratante', 'Contrato', 'Trabajadores', 'Resumen'].map((label, index) => {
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
                  <h3 className="font-bold text-gray-800 mb-2">1. Número de Seguridad Social (NSS)</h3>
                  <p>Debe ser de <strong>11 dígitos</strong>. Se aceptan caracteres numéricos. Los caracteres deben ser 11 para todos los casos.</p>
                </div>
                <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h3 className="font-bold text-gray-800 mb-2">2. CURP</h3>
                  <p>Debe ser de <strong>18 caracteres alfanuméricos</strong>. No debe espacios entre cada uno de los caracteres.</p>
                </div>
                <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h3 className="font-bold text-gray-800 mb-2">3. Salario Base de Cotización (SBC)</h3>
                  <p>Debe ser numérico con <strong>2 decimales</strong>. No debe espacios entre cada uno de los caracteres.</p>
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-md text-yellow-800 text-sm mt-4">
                <strong>Importante:</strong> La plantilla requiere habilitar la ejecución de Macros y funciona abriendo el archivo mediante MS Excel.
              </div>
            </div>
          )}


          {paso === 2 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800">Consideraciones</h2>
              <ul className="list-decimal pl-5 space-y-3 text-sm text-gray-700">
                <li>Preferentemente realizar correcciones en el archivo <strong>XLSM</strong> y no editar el CSV.</li>
                <li>Tamaño máximo de <strong>15 MB</strong>.</li>
                <li>Captura información únicamente en las primeras <strong>3 columnas</strong>, de lo contrario no se podrá realizar la carga masiva.</li>
                <li>Se pueden cargar hasta <strong>3,000 trabajadores</strong> por cada archivo de carga masiva.</li>
                <li>Utiliza el formato definido para la carga masiva.</li>
              </ul>
            </div>
          )}


          {paso === 3 && (
            <div className="space-y-6 text-center">
              <h2 className="text-lg font-semibold text-gray-800">Descarga la plantilla</h2>
              <p className="text-sm text-gray-600 max-w-2xl mx-auto">
                Oprime el botón para obtener una plantilla que te ayudará a conformar tu archivo, garantizando que la información cuente con la estructura correcta.
              </p>
              
              <div className="flex justify-center mt-6">
                <button className="px-6 py-3 bg-[#9d2449] text-white rounded-md font-medium hover:bg-[#7a1c39] transition-colors flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  Descargar la plantilla de carga
                </button>
              </div>
            </div>
          )}


          {paso === 4 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800">Carga masiva de trabajadores</h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 bg-gray-50 text-center">
                <input 
                  type="file" 
                  accept=".csv" 
                  id="file-upload" 
                  className="hidden" 
                  onChange={(e) => setArchivo(e.target.files?.[0] || null)}
                />
                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-[#9d2449] mb-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  <span className="text-sm font-medium text-[#9d2449]">Examinar archivo</span>
                  <span className="text-xs text-gray-500 mt-1">Archivo con extensión .csv, 3,000 registros máximo</span>
                </label>
              </div>
              {archivo && (
                <p className="text-sm text-green-600 font-medium text-center">
                  Archivo seleccionado: {archivo.name}
                </p>
              )}
            </div>
          )}


          {paso === 5 && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-3xl mb-4">
                ✓
              </div>
              <h2 className="text-lg font-semibold text-gray-800">¡Proceso completado!</h2>
              <p className="text-gray-500 text-sm">El archivo CSV ha sido procesado correctamente.</p>
            </div>
          )}
        </div>


        <div className="flex justify-between items-center border-t border-gray-200 pt-6 mt-12">
          <button 
            onClick={() => setPaso((p) => Math.max(p - 1, 1))} 
            disabled={paso === 1}
            className={`px-4 py-2 rounded-md font-medium text-sm ${paso === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 bg-gray-100 hover:bg-gray-200'}`}
          >
            Anterior
          </button>
          
          <button 
            onClick={() => setPaso((p) => Math.min(p + 1, 5))} 
            disabled={paso === 5 || (paso === 4 && !archivo)}
            className={`px-6 py-2 rounded-md font-medium text-sm text-white ${paso === 5 || (paso === 4 && !archivo) ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#9d2449] hover:bg-[#7a1c39]'}`}
          >
            {paso === 5 ? 'Finalizar' : 'Siguiente'}
          </button>
        </div>

      </div>
    </main>
  )
}
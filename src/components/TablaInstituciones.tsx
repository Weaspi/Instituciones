import { useMemo } from 'react'
import { type InstitucionForm } from './FormularioAlta'

type InstitucionGuardada = InstitucionForm & {
  _id: string
  fechaRegistro: string
  idNumerico: number
}

export function TablaInstituciones({
  institucionesAPI, 
  cargando, 
  error, 
  t, 
  idioma,
  paginaActual, 
  totalPaginas, 
  totalRegistros, 
  haySiguiente, 
  onCambiarPagina, 
  filtros, 
  setFiltros, 
  onEditar, 
  pageSize, 
  setPageSize,
  estadoFiltro,
  setEstadoFiltro,
  onRestaurar,
  ordenFiltro,      
  setOrdenFiltro,     
  onRecargar
}: any) {

  const filtradas: InstitucionGuardada[] = useMemo(() => {
    return (institucionesAPI ?? []).map((i: any) => ({
      _id: `api-${i.id_institucion}`,
      idNumerico: i.id_institucion,
      fechaRegistro: '',
      nombreInstitucion: i.desc_institucion,
      tipoInstitucion: i.tipo_institucion ?? '',
      tipoInstitucionNivelUno: i.nivel_uno_nombre ?? '',
      tipoInstitucionNivelDos: i.nivel_dos_nombre ?? '',
      pais: i.pais_nombre ?? '',
      entidad: i.entidad_nombre ?? '',
      municipio: i.municipio_nombre ?? '',
      privada: i.ind_empresa ?? '',
      nombre: '',
      correo: '',
      observaciones: '',
      origenInformacion: i.origen_informacion ?? '',
      origenInformacionOtro: i.origen_informacion_otro ?? '',
    }))
  }, [institucionesAPI])

  return (
    <div className="w-full">
      <div className="max-w-8xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
        
        {/* 👇 CABECERA CORREGIDA 👇 */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <span className="text-xs font-semibold tracking-wider text-[#9d2449] uppercase">{t.catalogo}</span>
            <h2 className="text-[22px] font-semibold text-gray-900 leading-tight font-(family-name:--font-patria)">
              {t.listaTitulo}
            </h2>
          </div>
          
          <button
            onClick={onRecargar}
            disabled={cargando}
            className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Recargar datos"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className={cargando ? "animate-spin" : ""}
            >
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
              <path d="M21 3v5h-5" />
            </svg>
            {cargando ? 'Recargando...' : 'Recargar'}
          </button>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8">
            
            {/* BARRA DE FILTROS */}
            <div className="w-full grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div>
                <label className="text-sm font-medium text-gray-800 mb-1.5 block">
                  {idioma === 'es' ? 'Buscar institución' : 'Search institution'}
                </label>
                <input
                  type="text"
                  placeholder={t.buscar}
                  value={filtros.search}
                  onChange={(e) => setFiltros((prev: any) => ({ ...prev, search: e.target.value }))}
                  className="w-full border-gray-300 rounded-md p-2.5 border focus:border-[#9d2449] focus:ring-1 focus:ring-[#9d2449] text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-800 mb-1.5 block">
                  {idioma === 'es' ? 'Estado' : 'Status'}
                </label>
                <select
                  value={estadoFiltro}
                  onChange={(e) => {
                    setEstadoFiltro(e.target.value)
                    onCambiarPagina(1)
                  }}
                  className="w-full border-gray-300 rounded-md p-2.5 border focus:border-[#9d2449] focus:ring-1 focus:ring-[#9d2449] text-sm font-medium"
                >
                  <option value="activas">Activas</option>
                  <option value="inactivas">Inactivas (Eliminadas)</option>
                  <option value="todas">Todas</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-800 mb-1.5 block">
                  {idioma === 'es' ? 'Ordenar por' : 'Sort by'}
                </label>
                <select
                  value={ordenFiltro}
                  onChange={(e) => {
                    setOrdenFiltro(e.target.value)
                    onCambiarPagina(1)
                  }}
                  className="w-full border-gray-300 rounded-md p-2.5 border focus:border-[#9d2449] focus:ring-1 focus:ring-[#9d2449] text-sm font-medium"
                >
                  <option value="-id_institucion">Más recientes primero</option>
                  <option value="id_institucion">Más antiguos primero</option>
                  <option value="-desc_institucion">Nombre (Z-A)</option>
                  <option value="desc_institucion">Nombre (A-Z)</option>
                </select>
              </div>
            </div>

            {cargando && (
              <div className="text-center py-12 text-gray-500 text-sm">
                {idioma === 'es' ? 'Cargando instituciones...' : 'Loading institutions...'}
              </div>
            )}

            {error && (
              <div className="mb-6 rounded-md bg-red-50 border border-red-200 p-4 text-sm text-red-800">
                {error}
              </div>
            )}

            {filtradas.length === 0 && !cargando ? (
              <div className="text-center py-16 text-gray-500 text-sm">
                {filtros.search || filtros.id_pais || filtros.tipo_institucion
                  ? t.sinCoincidencias
                  : t.sinRegistros}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                  <table className="min-w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold font-(family-name:--font-patria)">{t.colNombre}</th>
                        <th className="px-4 py-3 font-semibold font-(family-name:--font-patria)">{t.colTipoInstitucion || 'Tipo de Inst.'}</th>
                        <th className="px-4 py-3 font-semibold font-(family-name:--font-patria)">{t.colPais}</th>
                        <th className="px-4 py-3 font-semibold font-(family-name:--font-patria)">{t.colEntidad}</th>
                        <th className="px-4 py-3 font-semibold font-(family-name:--font-patria)">{t.colMunicipio}</th>
                        <th className="px-4 py-3 font-semibold font-(family-name:--font-patria)">{t.colInstitucion1 || 'Nivel 1'}</th>
                        <th className="px-4 py-3 font-semibold font-(family-name:--font-patria)">{t.colInstitucion2 || 'Nivel 2'}</th>
                        <th className="px-4 py-3 font-semibold text-center font-(family-name:--font-patria)">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filtradas.map((i) => (
                        <tr key={i._id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-4 py-3 text-gray-900 font-medium">{i.nombreInstitucion}</td>
                          <td className="px-4 py-3 text-gray-600">{i.tipoInstitucion}</td>
                          <td className="px-4 py-3 text-gray-600">{i.pais}</td>
                          <td className="px-4 py-3 text-gray-600">{i.entidad}</td>
                          <td className="px-4 py-3 text-gray-600">{i.municipio}</td>
                          <td className="px-4 py-3 text-gray-600">{i.tipoInstitucionNivelUno}</td>
                          <td className="px-4 py-3 text-gray-600">{i.tipoInstitucionNivelDos}</td>
                          <td className="px-4 py-3 text-center">
                            
                            {estadoFiltro === 'inactivas' ? (
                              <button
                                type="button"
                                onClick={() => onRestaurar(i.idNumerico)}
                                className="inline-flex items-center gap-1.5 rounded-md border border-(--pguinda900) bg-white px-3 py-1.5 text-xs font-medium text-green-900 transition-colors hover:bg-green-50 focus:ring-2 focus:ring-green-600"
                              >
                                Restaurar
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const original = institucionesAPI.find(
                                    (x: any) => x.id_institucion === i.idNumerico
                                  )
                                  if (original) onEditar(original)
                                }}
                                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-[#9d2449] transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-[#9d2449]"
                              >
                                {idioma === 'es' ? 'Editar' : 'Edit'}
                              </button>
                            )}
                            
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between mt-6 gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                      <strong>Total:</strong> {totalRegistros} resultados
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-600">Registros por página:</label>
                      <select
                        value={pageSize}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        className="border-gray-300 rounded-md p-1 border text-sm focus:border-[#9d2449]"
                      >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      disabled={paginaActual <= 1 || cargando}
                      onClick={() => onCambiarPagina(paginaActual - 1)}
                      className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-md text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-colors"
                    >
                      ← Anterior
                    </button>

                    <span className="text-sm font-medium text-gray-700">
                      Página {paginaActual} {totalPaginas > 1 ? `de ${totalPaginas}` : ''}
                    </span>

                    <button
                      type="button"
                      disabled={!haySiguiente || cargando}
                      onClick={() => onCambiarPagina(paginaActual + 1)}
                      className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-md text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-colors"
                    >
                      Siguiente →
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
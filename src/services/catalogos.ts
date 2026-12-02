const API_BASE_URL = 'http://172.16.11.24:8000'

async function fetchTodasLasPaginas(urlBase: string, pageSize = 50) {
  const todos: any[] = []
  let totalPages: number | null = null
  let paginaActual = 1

  while (true) {
    const sep = urlBase.includes('?') ? '&' : '?'
    const url = `${urlBase}${sep}page=${paginaActual}&page_size=${pageSize}`
    
    const res = await fetch(url)
    if (res.status === 404) break
    if (!res.ok) throw new Error(`Error al cargar datos: ${res.status}`)

    const data = await res.json()
    const lista: any[] = Array.isArray(data) ? data : data?.results ?? []
    
    if (lista.length === 0) break

    todos.push(...lista)

    const headerTotalPages = res.headers.get('X-Total-Pages')
    if (headerTotalPages) {
      totalPages = Number(headerTotalPages)
    }

    if (totalPages !== null && paginaActual >= totalPages) break
    if (!Array.isArray(data) && !data?.next) break
    if (lista.length < pageSize) break

    paginaActual++
    if (paginaActual > 100) break 
  }

  return todos
}

const cache = new Map<string, Promise<any[]>>()

function cargarCatalogo(url: string) {
  if (!cache.has(url)) {
    const promesa = fetchTodasLasPaginas(url).catch((error) => {
      cache.delete(url) 
      throw error
    })
    cache.set(url, promesa)
  }
  return cache.get(url)!
}

export async function obtenerPaises(search: string = '') {
  const querySearch = search ? `?search=${encodeURIComponent(search)}` : ''
  
  // 👇 ESTA LÍNEA ES LA CLAVE: Usa cargarCatalogo para traer TODAS las páginas
  const lista = await cargarCatalogo(`${API_BASE_URL}/api/v1/paises${querySearch}`)

  return lista.map((p: any) => ({
    id: String(p.id_pais),
    nombre: p.nombre_es || p.nombre,
  }))
}

export async function obtenerEntidades(idPais: number, search: string = '') {
  const querySearch = search ? `&search=${encodeURIComponent(search)}` : ''
  const lista = await cargarCatalogo(`${API_BASE_URL}/api/v1/estados?id_pais=${idPais}${querySearch}`)

  return lista.map((e: any) => ({
    id: String(e.id_estado || e.id),
    nombre: e.nombre_estado || e.nombre || e.nombre_es,
  }))
}

export async function obtenerMunicipios(idEntidad: number, search: string = '') {
  const querySearch = search ? `?search=${encodeURIComponent(search)}` : ''
  const lista = await cargarCatalogo(`${API_BASE_URL}/api/v1/estados/${idEntidad}/municipios${querySearch}`)

  return lista.map((m: any) => ({
    id: String(m.id_municipio || m.id),
    nombre: m.nombre_municipio || m.nombre || m.nombre_es,
  }))
}
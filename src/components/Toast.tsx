import { useEffect } from 'react'

export function Toast({ 
  mensaje, 
  tipo = 'error', 
  onCerrar 
}: { 
  mensaje: string, 
  tipo?: 'error' | 'success' | 'info',
  onCerrar: () => void 
}) {
  useEffect(() => {
    const timer = setTimeout(onCerrar, 4000)
    return () => clearTimeout(timer)
  }, [onCerrar])

  const colores = {
    error: 'bg-red-50 border-red-500 text-red-800',
    success: 'bg-green-50 border-green-500 text-green-800',
    info: 'bg-blue-50 border-blue-500 text-blue-800',
  }

  return (
    <div className={`fixed top-25 right-4 z-[9999] flex items-start gap-3 p-4 border-l-4 rounded-md shadow-lg max-w-md transition-all duration-300 ${colores[tipo]}`}>
      <div className="flex-1">
        <p className="font-semibold text-sm">{tipo === 'error' ? 'Error' : tipo === 'success' ? 'Éxito' : 'Aviso'}</p>
        <p className="text-sm mt-1">{mensaje}</p>
      </div>
      <button onClick={onCerrar} className="text-gray-500 hover:text-gray-800 font-bold text-lg leading-none">×</button>
    </div>
  )
}
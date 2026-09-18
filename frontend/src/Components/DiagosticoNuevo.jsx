import React, { useState, useEffect } from 'react'
import { UrlDiagnosis, UrlEquipment } from '../Utils/Url'

const URL_DIAGNOSTICO = UrlDiagnosis()
const URL_EQUIPOS     = UrlEquipment()

export default function DiagnosticoNuevo ({ handleClose, equipoId }) {
  const [equipoSelId, setEquipoSelId] = useState(equipoId || '')
  const [descripcionProblema, setDescProb] = useState('')
  const [diagnostico, setDiagnostico]     = useState('')
  const [solucionPropuesta, setSolucion]  = useState('')
  const [costoEstimado, setCosto]         = useState('')
  const [tiempoEstimado, setTiempo]       = useState('')
  const [technico, setTechnico]           = useState('')

  const [equipos, setEquipos]   = useState([])
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState(false)
  const [errors, setErrors]     = useState({})

  useEffect(() => {
    fetch(URL_EQUIPOS)
      .then(r => r.json())
      .then(data => {
        const lista = Array.isArray(data) ? data
          : Array.isArray(data.results) ? data.results : []
        setEquipos(lista)
      })
      .catch(() => {})
  }, [])

  const validate = () => {
    const errs = {}
    if (!equipoSelId)            errs.equipo      = 'Selecciona un equipo'
    if (!descripcionProblema.trim()) errs.descProb = 'Describe el problema'
    if (!diagnostico.trim())     errs.diagnostico = 'El diagnóstico es requerido'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    setError('')
    try {
      const response = await fetch(URL_DIAGNOSTICO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipmentId: equipoSelId,
          problemDescription: descripcionProblema,
          diagnosis: diagnostico,
          proposedSolution: solucionPropuesta,
          estimatedCost: costoEstimado ? parseFloat(costoEstimado) : undefined,
          estimatedTime: tiempoEstimado,
          technician: technico
        })
      })
      const data = await response.json()
      if (response.ok) {
        setSuccess(true)
        setTimeout(() => handleClose(), 1500)
      } else {
        setError(data.message || 'Error al guardar el diagnóstico')
      }
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>

      {success && <div className="alert alert-success">✅ Diagnóstico registrado exitosamente</div>}
      {error   && <div className="alert alert-danger">⚠️ {error}</div>}

      {/* Sección: Selección de equipo */}
      <div style={{
        fontSize: 13, fontWeight: 700, color: 'var(--clr-text-muted)',
        textTransform: 'uppercase', letterSpacing: 1,
        borderBottom: '1px solid var(--clr-border)', paddingBottom: 'var(--spacing-sm)'
      }}>
        🔧 Equipo a Diagnosticar
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="diag-equipo">
          Equipo <span style={{ color: 'var(--clr-danger)' }}>*</span>
        </label>
        <select
          id="diag-equipo"
          className="form-select"
          style={{ borderColor: errors.equipo ? 'var(--clr-danger)' : undefined }}
          value={equipoSelId}
          onChange={e => { setEquipoSelId(e.target.value); setErrors(p => ({ ...p, equipo: '' })) }}
          disabled={!!equipoId}
        >
          <option value="">— Seleccionar equipo —</option>
          {equipos.map(eq => (
            <option key={eq.id} value={eq.id}>
              {eq.name}{eq.Costumer ? ` — ${eq.Costumer.name}` : ''}
            </option>
          ))}
        </select>
        {errors.equipo && <span className="form-error">⚠ {errors.equipo}</span>}
      </div>

      {/* Sección: Diagnóstico técnico */}
      <div style={{
        fontSize: 13, fontWeight: 700, color: 'var(--clr-text-muted)',
        textTransform: 'uppercase', letterSpacing: 1,
        borderBottom: '1px solid var(--clr-border)', paddingBottom: 'var(--spacing-sm)'
      }}>
        🔬 Diagnóstico Técnico
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="diag-problema">
          Descripción del Problema <span style={{ color: 'var(--clr-danger)' }}>*</span>
        </label>
        <textarea
          id="diag-problema"
          className="form-textarea"
          style={{ borderColor: errors.descProb ? 'var(--clr-danger)' : undefined }}
          value={descripcionProblema}
          onChange={e => { setDescProb(e.target.value); setErrors(p => ({ ...p, descProb: '' })) }}
          placeholder="Problema que reporta el cliente..."
          rows={2}
        />
        {errors.descProb && <span className="form-error">⚠ {errors.descProb}</span>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="diag-diagnostico">
          Diagnóstico Técnico <span style={{ color: 'var(--clr-danger)' }}>*</span>
        </label>
        <textarea
          id="diag-diagnostico"
          className="form-textarea"
          style={{ borderColor: errors.diagnostico ? 'var(--clr-danger)' : undefined }}
          value={diagnostico}
          onChange={e => { setDiagnostico(e.target.value); setErrors(p => ({ ...p, diagnostico: '' })) }}
          placeholder="Descripción técnica del problema encontrado..."
          rows={3}
        />
        {errors.diagnostico && <span className="form-error">⚠ {errors.diagnostico}</span>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="diag-solucion">Solución Propuesta</label>
        <textarea
          id="diag-solucion"
          className="form-textarea"
          value={solucionPropuesta}
          onChange={e => setSolucion(e.target.value)}
          placeholder="Solución técnica propuesta para resolver el problema..."
          rows={2}
        />
      </div>

      {/* Sección: Estimados */}
      <div style={{
        fontSize: 13, fontWeight: 700, color: 'var(--clr-text-muted)',
        textTransform: 'uppercase', letterSpacing: 1,
        borderBottom: '1px solid var(--clr-border)', paddingBottom: 'var(--spacing-sm)'
      }}>
        💰 Estimados
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="diag-costo">Costo Estimado (L.)</label>
          <input
            id="diag-costo"
            className="form-input"
            type="number"
            min="0"
            step="0.01"
            value={costoEstimado}
            onChange={e => setCosto(e.target.value)}
            placeholder="0.00"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="diag-tiempo">Tiempo Estimado</label>
          <input
            id="diag-tiempo"
            className="form-input"
            type="text"
            value={tiempoEstimado}
            onChange={e => setTiempo(e.target.value)}
            placeholder="Ej: 2-3 días hábiles"
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="diag-tecnico">Técnico Asignado</label>
        <input
          id="diag-tecnico"
          className="form-input"
          type="text"
          value={technico}
          onChange={e => setTechnico(e.target.value)}
          placeholder="Nombre del técnico responsable"
        />
      </div>

      {/* Botones */}
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'flex-end', marginTop: 'var(--spacing-sm)' }}>
        <button
          type="button"
          id="diag-cancelar"
          className="btn btn-outline"
          onClick={handleClose}
        >
          Cancelar
        </button>
        <button
          type="submit"
          id="diag-guardar"
          className="btn btn-primary"
          disabled={saving || success}
        >
          {saving ? '⏳ Guardando...' : '🔬 Registrar Diagnóstico'}
        </button>
      </div>
    </form>
  )
}

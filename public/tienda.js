const API_URL = '/api/tiendas'

const formTienda = document.getElementById('form-tienda')
const tiendaIdInput = document.getElementById('tienda-id')
const ciudadInput = document.getElementById('ciudad')
const direccionInput = document.getElementById('direccion')
const telefonoInput = document.getElementById('telefono')
const responsableInput = document.getElementById('responsable')
const aperturaInput = document.getElementById('apertura')
const cierreInput = document.getElementById('cierre')

const tituloFormulario = document.getElementById('titulo-formulario')
const btnGuardar = document.getElementById('btn-guardar')
const btnCancelar = document.getElementById('btn-cancelar')
const btnRefrescar = document.getElementById('btn-refrescar')
const tablaTiendas = document.getElementById('tabla-tiendas')
const totalTiendas = document.getElementById('total-tiendas')
const alerta = document.getElementById('alerta')

const mostrarAlerta = (mensaje, tipo = 'success') => {
  alerta.textContent = mensaje
  alerta.className = `alert alert-${tipo}`
  alerta.classList.remove('d-none')
}

const ocultarAlerta = () => {
  alerta.classList.add('d-none')
}

const limpiarFormulario = () => {
  formTienda.reset()
  tiendaIdInput.value = ''
  tituloFormulario.textContent = 'Registrar Tienda'
  btnGuardar.textContent = 'Guardar Tienda'
  btnGuardar.className = 'btn btn-primary'
  btnCancelar.classList.add('d-none')
}

const obtenerDatosFormulario = () => ({
  ciudad: ciudadInput.value.trim(),
  direccion: direccionInput.value.trim(),
  telefono: telefonoInput.value.trim(),
  responsable: responsableInput.value.trim(),
  apertura: aperturaInput.value.trim(),
  cierre: cierreInput.value.trim()
})

const renderizarTiendas = (tiendas) => {
  totalTiendas.textContent = tiendas.length

  if (!Array.isArray(tiendas) || tiendas.length === 0) {
    tablaTiendas.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted py-4">No hay tiendas registradas.</td>
      </tr>
    `
    return
  }

  tablaTiendas.innerHTML = tiendas
    .map(
      (tienda) => `
        <tr>
          <td>${tienda.id}</td>
          <td>${tienda.ciudad}</td>
          <td>${tienda.direccion}</td>
          <td>${tienda.telefono}</td>
          <td>${tienda.responsable}</td>
          <td>${tienda.apertura} - ${tienda.cierre}</td>
          <td class="text-center text-nowrap">
            <button
              type="button"
              class="btn btn-warning btn-sm me-1"
              onclick="prepararEdicion(${tienda.id})"
            >
              Editar
            </button>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              onclick="eliminarTienda(${tienda.id})"
            >
              Eliminar
            </button>
          </td>
        </tr>
      `
    )
    .join('')
}

const listarTiendas = async () => {
  try {
    const respuesta = await fetch(API_URL)
    const resultado = await respuesta.json()

    if (!respuesta.ok || !resultado.ok) {
      throw new Error(resultado.message || 'No se pudieron cargar las tiendas')
    }

    renderizarTiendas(resultado.data)
  } catch (error) {
    console.error(error)
    tablaTiendas.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-danger py-4">Error al cargar las tiendas</td>
      </tr>
    `
    mostrarAlerta(error.message, 'danger')
  }
}

window.prepararEdicion = async (id) => {
  ocultarAlerta()
  try {
    const respuesta = await fetch(`${API_URL}/${id}`)
    const resultado = await respuesta.json()

    if (!respuesta.ok || !resultado.ok) {
      throw new Error(resultado.message || 'No se pudo obtener la tienda')
    }

    const tienda = resultado.data
    tiendaIdInput.value = tienda.id
    ciudadInput.value = tienda.ciudad
    direccionInput.value = tienda.direccion
    telefonoInput.value = tienda.telefono
    responsableInput.value = tienda.responsable
    aperturaInput.value = tienda.apertura
    cierreInput.value = tienda.cierre

    tituloFormulario.textContent = `Editar Tienda #${tienda.id}`
    btnGuardar.textContent = 'Actualizar Tienda'
    btnGuardar.className = 'btn btn-warning'
    btnCancelar.classList.remove('d-none')
  } catch (error) {
    console.error(error)
    mostrarAlerta(error.message, 'danger')
  }
}

window.eliminarTienda = async (id) => {
  const confirmar = confirm(`¿Seguro que deseas eliminar la tienda con ID ${id}?`)
  if (!confirmar) return

  ocultarAlerta()
  try {
    const respuesta = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    })
    const resultado = await respuesta.json()

    if (!respuesta.ok || !resultado.ok) {
      throw new Error(resultado.message || 'No se pudo eliminar la tienda')
    }

    if (tiendaIdInput.value === String(id)) {
      limpiarFormulario()
    }

    mostrarAlerta(resultado.message || 'Tienda eliminada correctamente', 'success')
    await listarTiendas()
  } catch (error) {
    console.error(error)
    mostrarAlerta(error.message, 'danger')
  }
}

formTienda.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  ocultarAlerta()

  const id = tiendaIdInput.value
  const datos = obtenerDatosFormulario()
  const esEdicion = Boolean(id)
  const url = esEdicion ? `${API_URL}/${id}` : API_URL
  const metodo = esEdicion ? 'PUT' : 'POST'

  try {
    const respuesta = await fetch(url, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datos)
    })
    const resultado = await respuesta.json()

    if (!respuesta.ok || !resultado.ok) {
      const detalleErrores = Array.isArray(resultado.errores)
        ? ` (${resultado.errores.join(', ')})`
        : ''
      throw new Error((resultado.message || 'Error al guardar la tienda') + detalleErrores)
    }

    mostrarAlerta(
      esEdicion
        ? 'Tienda actualizada correctamente'
        : `Tienda creada correctamente (ID: ${resultado.id})`,
      'success'
    )
    limpiarFormulario()
    await listarTiendas()
  } catch (error) {
    console.error(error)
    mostrarAlerta(error.message, 'danger')
  }
})

btnCancelar.addEventListener('click', () => {
  ocultarAlerta()
  limpiarFormulario()
})

btnRefrescar.addEventListener('click', () => {
  ocultarAlerta()
  listarTiendas()
})

document.addEventListener('DOMContentLoaded', listarTiendas)


const { pool } = require('../config/database')

const validarCampos = ({ ciudad, direccion, telefono, responsable, apertura, cierre } = {}) => {
    const errores = []
    if (!ciudad || ciudad.trim() === '') errores.push('La ciudad es obligatoria')
    if (!direccion || direccion.trim() === '') errores.push('La direccion es obligatoria')
    if (!telefono || !/^\d{9}$/.test(telefono.trim())) errores.push('El telefono debe tener 9 digitos numericos')
    if (!responsable || responsable.trim() === '') errores.push('El responsable es obligatorio')
    if (!apertura || apertura.trim() === '') errores.push('La hora de apertura es obligatoria')
    if (!cierre || cierre.trim() === '') errores.push('La hora de cierre es obligatoria')
    return errores
}

const listarTiendas = async (req, res) => {
    try {
        const [tiendas] = await pool.query('SELECT * FROM tiendas ORDER BY id')
        res.status(200).json({
            ok: true,
            total: tiendas.length,
            data: tiendas
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el sistema'
        })
    }
}

const obtenerTienda = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                ok: false,
                message: 'El ID no puede ser un numero negativo o cero'
            })
        }

        const [registro] = await pool.execute('SELECT * FROM tiendas WHERE id = ?', [id])

        if (registro.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'No existe la tienda'
            })
        }

        res.status(200).json({
            ok: true,
            data: registro[0]
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

const crearTienda = async (req, res) => {
    try {
        const errores = validarCampos(req.body)

        if (errores.length > 0) {
            return res.status(400).json({
                ok: false,
                message: 'Verifique los datos solicitados',
                errores
            })
        }

        const { ciudad, direccion, telefono, responsable, apertura, cierre } = req.body
        const consulta = 'INSERT INTO tiendas (ciudad, direccion, telefono, responsable, apertura, cierre) VALUES (?,?,?,?,?,?)'
        const [registro] = await pool.execute(consulta, [
            ciudad.trim(),
            direccion.trim(),
            telefono.trim(),
            responsable.trim(),
            apertura.trim(),
            cierre.trim()
        ])

        res.status(201).json({
            ok: true,
            id: registro.insertId
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

const actualizarTienda = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                ok: false,
                message: 'El ID no puede ser negativo o cero'
            })
        }

        const errores = validarCampos(req.body)
        if (errores.length > 0) {
            return res.status(400).json({
                ok: false,
                message: 'Verifique los datos solicitados',
                errores
            })
        }

        const [existe] = await pool.execute('SELECT id FROM tiendas WHERE id = ?', [id])
        if (existe.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'El id no existe'
            })
        }

        const consulta = 'UPDATE tiendas SET ciudad=?, direccion=?, telefono=?, responsable=?, apertura=?, cierre=?, update_at=NOW() WHERE id=?'
        const { ciudad, direccion, telefono, responsable, apertura, cierre } = req.body
        const [resultado] = await pool.execute(consulta, [
            ciudad.trim(),
            direccion.trim(),
            telefono.trim(),
            responsable.trim(),
            apertura.trim(),
            cierre.trim(),
            id
        ])

        res.status(200).json({
            ok: true,
            filasAfectadas: resultado.affectedRows
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

const eliminarTienda = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                ok: false,
                message: 'EL ID no puede ser negativo o cero'
            })
        }

        const [resultado] = await pool.execute('DELETE FROM tiendas WHERE id = ?', [id])
        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                ok: false,
                message: 'EL ID no existe'
            })
        }

        res.status(200).json({
            ok: true,
            message: 'tienda eliminada'
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno del servidor'
        })
    }
}

module.exports = {
    listarTiendas,
    obtenerTienda,
    crearTienda,
    actualizarTienda,
    eliminarTienda
}
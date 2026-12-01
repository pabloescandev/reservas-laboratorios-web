import { useCallback, useEffect, useState } from 'react';
import { listarLaboratorios, obtenerLaboratorio, editarLaboratorio, crearLaboratorio } from '../../services/laboratorioService';
import './GestionLaboratorios.css';

const ETIQUETAS_ESTADO = {
  D: 'Disponible',
  M: 'Mantenimiento',
};

export function GestionLaboratorios({ laboratorioInicialId = '' }) {
  const [laboratorios, setLaboratorios] = useState([]);
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [idBusqueda, setIdBusqueda] = useState(
    laboratorioInicialId ? String(laboratorioInicialId) : ''
  );
  const [editarNombre, setEditarNombre] = useState('');
  const [editarAforo, setEditarAforo] = useState('');
  const [editarUbicacion, setEditarUbicacion] = useState('');
  const [editarEstado, setEditarEstado] = useState('D');
  const [editarUrlFoto, setEditarUrlFoto] = useState('');
  const [editarSoftware, setEditarSoftware] = useState('');

  const cargarLaboratorios = useCallback(() => {
    listarLaboratorios()
      .then((datos) => {
        setLaboratorios(Array.isArray(datos) ? datos : []);
        setError('');
      })
      .catch((err) => setError(err?.message || 'No se pudieron cargar los laboratorios'));
  }, []);

  const cargarLaboratorioEnFormulario = useCallback(async (id) => {
    if (!id) return;
    setError('');
    setMensajeExito('');
    try {
      const lab = await obtenerLaboratorio(id);
      setIdBusqueda(String(lab.lab_id));
      setEditarNombre(lab.lab_nombre || '');
      setEditarAforo(lab.lab_aforo ?? '');
      setEditarUbicacion(lab.lab_ubicacion || '');
      setEditarEstado(lab.lab_estado || 'D');
      setEditarUrlFoto(lab.lab_foto_url || '');
      setEditarSoftware(lab.lab_software_instalado || '');
    } catch (err) {
      setError(err?.message || 'No se encontró el laboratorio');
    }
  }, []);

  useEffect(() => {
    cargarLaboratorios();
  }, [cargarLaboratorios]);

  useEffect(() => {
    if (laboratorioInicialId) {
      cargarLaboratorioEnFormulario(laboratorioInicialId);
    }
  }, [laboratorioInicialId, cargarLaboratorioEnFormulario]);

  function handleBuscarLaboratorio() {
    cargarLaboratorioEnFormulario(idBusqueda);
  }

  async function handleActualizarLaboratorio(e) {
    e.preventDefault();
    setError('');
    setMensajeExito('');

    const labIdNum = Number(idBusqueda);
    if(!Number.isInteger(labIdNum) || labIdNum <= 0) {
      setError('Ingresar un id válido del laboratorio a editar');
      return;
    }

    const datosAztualizados = {
      nombre : editarNombre.trim(),
      aforo : Number(editarAforo),
      ubicacion : editarUbicacion.trim(),
      estado : editarEstado.trim(),
      fotoUrl : editarUrlFoto.trim() || null,
      softwareInstalado : editarSoftware || null,
    };

    setGuardando(true);

    try{
      const actualizado = await editarLaboratorio(labIdNum, datosAztualizados);

      setIdBusqueda(String(actualizado.lab_id));
      setEditarNombre(actualizado.lab_nombre || '');
      setEditarAforo(actualizado.lab_aforo ?? '');
      setEditarUbicacion(actualizado.lab_ubicacion || '');
      setEditarEstado(actualizado.lab_estado || 'D');
      setEditarUrlFoto(actualizado.lab_foto_url || '');
      setEditarSoftware(actualizado.lab_software_instalado || '');

      setMensajeExito(`Laboratorio #${actualizado.lab_id} actualizado correctamente.`);
      cargarLaboratorios();
    } catch (err) {
      setError(err?.message || 'No se pudo actualizar el laboraotrio');
    } finally {
      setGuardando(false);
    }
  }

  async function handleCrearLaboratorio(e) {
    e.preventDefault();
    setError('');
    setMensajeExito('');

    const form = e.currentTarget;
    const datos = new FormData(form);
    const raw = Object.fromEntries(datos.entries());

    const nuevoLab = {
      nombre : String(raw.nombre || '').trim(),
      ubicacion: String(raw.ubicacion || '').trim(),
      aforo: Number(raw.aforo),
      estado: String(raw.estado || 'D').trim(),
      fotoUrl: String(raw.urlFoto || '').trim() || null,
      softwareInstalado: String(raw.softwareInstalado || '').trim() || null,
    };

    setGuardando(true);

    try{
      const creado = await crearLaboratorio(nuevoLab);
      form.reset();
      setMensajeExito(`Laboratorio "${creado.lab_nombre}" registrado correctamente.`);
      cargarLaboratorios();
    } catch (err) {
      setError(err?.message || 'No se pudo registrar el laboratorio');
    } finally {
      setGuardando(false);
    }
  }

  function obtenerClaseEstado(estado){
    if (estado == 'D') return 'estado-lab lab-disponible';
    if (estado == 'M') return 'estado-lab lab-mantenimiento';
    return 'estado-lab lab-inactivo';
  }

  useEffect(() => {
    if (!mensajeExito) return;
    const timer = setTimeout(() => {
      setMensajeExito('');
    }, 4000);
    return () => clearTimeout(timer);
  }, [mensajeExito]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => {
      setError('');
    }, 5000);
    return () => clearTimeout(timer);
  }, [error]);


  return (
    <div className="contenedor-laboratorios">
      {error && (
        <p className="mensaje-error" role="alert">
          {error}
        </p>
      )}

      {
        mensajeExito && (
          <p className="mensaje-exito" role="status">
            {mensajeExito}
          </p>
        )
      }

      {/* 1. Tarjeta Registrar nuevo laboratorio */}
      <form className="tarjeta-lab" onSubmit={handleCrearLaboratorio}>
        <h2 className="titulo-lab">Registrar nuevo laboratorio</h2>

        <div className="fila-doble-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="nombre-lab">
              Nombre del laboratorio:
            </label>
            <input
              id="nombre-lab"
              name="nombre"
              type="text"
              className="caja-lab"
              minLength={3}
              required
              placeholder="Ej. Lab. de Cómputo 1"
            />
          </div>

          <div className="campo-lab campo-corto">
            <label className="etiqueta-lab" htmlFor="aforo-lab">
              Aforo máximo:
            </label>
            <input
              id="aforo-lab"
              name="aforo"
              type="number"
              min={1}
              max={100}
              step={1}
              className="caja-lab"
              required
              placeholder="Ej. 30"
            />
          </div>
        </div>

        <div className="fila-doble-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="ubicacion-lab">
              Ubicación en el campus:
            </label>
            <input
              id="ubicacion-lab"
              name="ubicacion"
              type="text"
              className="caja-lab"
              minLength={3}
              required
              placeholder="Ej. Bloque A, Planta Baja"
            />
          </div>

          <div className="campo-lab campo-corto">
            <label className="etiqueta-lab" htmlFor="estado-lab">
              Estado:
            </label>
            <select
              id="estado-lab"
              name="estado"
              className="selector-lab"
              defaultValue="D"
              required
            >
              <option value="D">Disponible</option>
              <option value="M">Mantenimiento</option>
            </select>
          </div>
        </div>

        <div className="campo-lab">
          <label className="etiqueta-lab" htmlFor="url-foto-lab">
            URL de la fotografía:
          </label>
          <input
            id="url-foto-lab"
            name="urlFoto"
            type="text"
            className="caja-lab"
            placeholder="/img/labs/ejemplo.jpg"
          />
        </div>

        <div className="campo-lab">
          <label className="etiqueta-lab" htmlFor="software-lab">
            Software instalado:
          </label>
          <textarea
            id="software-lab"
            name="softwareInstalado"
            className="area-software"
            placeholder="Ej. Visual Studio Code, Docker, PostgreSQL..."
          />
        </div>

        <button type="submit" className="boton-guardar-lab" disabled={guardando}>
          {guardando? 'Registrando...' : 'Registrar laboratorio'}
        </button>
      </form>

      {/* 2. Tarjeta Modificar laboratorio */}
      <form className="tarjeta-lab" onSubmit={handleActualizarLaboratorio}>
        <h2 className="titulo-lab">Modificar laboratorio</h2>

        <div className="fila-busqueda-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="buscar-id-lab">
              ID del laboratorio:
            </label>
            <input
              id="buscar-id-lab"
              name="id"
              type="number"
              min={1}
              className="caja-lab"
              value={idBusqueda}
              onChange={(e) => setIdBusqueda(e.target.value)}
              required
              placeholder="Ej. 1"
            />
          </div>

          <button
            type="button"
            className="boton-secundario-lab"
            onClick={handleBuscarLaboratorio}
            disabled={guardando}
          >
            Buscar laboratorio
          </button>
        </div>

        <div className="fila-doble-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="editar-nombre-lab">
              Nombre del laboratorio:
            </label>
            <input
              id="editar-nombre-lab"
              name="nombre"
              type="text"
              className="caja-lab"
              minLength={3}
              value={editarNombre}
              onChange={(e) => setEditarNombre(e.target.value)}
              required
            />
          </div>

          <div className="campo-lab campo-corto">
            <label className="etiqueta-lab" htmlFor="editar-aforo-lab">
              Aforo máximo:
            </label>
            <input
              id="editar-aforo-lab"
              name="aforo"
              type="number"
              min={1}
              max={100}
              step={1}
              className="caja-lab"
              value={editarAforo}
              onChange={(e) => setEditarAforo(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="fila-doble-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="editar-ubicacion-lab">
              Ubicación en el campus:
            </label>
            <input
              id="editar-ubicacion-lab"
              name="ubicacion"
              type="text"
              className="caja-lab"
              minLength={3}
              value={editarUbicacion}
              onChange={(e) => setEditarUbicacion(e.target.value)}
              required
            />
          </div>

          <div className="campo-lab campo-corto">
            <label className="etiqueta-lab" htmlFor="editar-estado-lab">
              Estado:
            </label>
            <select
              id="editar-estado-lab"
              name="estado"
              className="selector-lab"
              value={editarEstado}
              onChange={(e) => setEditarEstado(e.target.value)}
              required
            >
              <option value="D">Disponible</option>
              <option value="M">Mantenimiento</option>
            </select>
          </div>
        </div>

        <div className="campo-lab">
          <label className="etiqueta-lab" htmlFor="editar-url-foto-lab">
            URL de la fotografía:
          </label>
          <input
            id="editar-url-foto-lab"
            name="urlFoto"
            type="text"
            className="caja-lab"
            value={editarUrlFoto}
            onChange={(e) => setEditarUrlFoto(e.target.value)}
          />
        </div>

        <div className="campo-lab">
          <label className="etiqueta-lab" htmlFor="editar-software-lab">
            Software instalado:
          </label>
          <textarea
            id="editar-software-lab"
            name="softwareInstalado"
            className="area-software"
            value={editarSoftware}
            onChange={(e) => setEditarSoftware(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="boton-secundario-lab boton-derecha-lab"
          disabled={guardando}
        >
          {guardando ? 'Guardando...' : 'Actualizar laboratorio'}
        </button>
      </form>

      {/* 3. Tarjeta Tabla de laboratorios */}
      <section className="tarjeta-tabla-labs">
        <h2 className="titulo-lab">Laboratorios registrados</h2>

        <table className="tabla-labs">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Ubicación</th>
              <th>Aforo</th>
              <th>Software instalado</th>
              <th>Fotografía</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {laboratorios.map((lab) => (
              <tr key={lab.lab_id}>
                <td>{lab.lab_id}</td>
                <td>{lab.lab_nombre}</td>
                <td>{lab.lab_ubicacion}</td>
                <td>{lab.lab_aforo} personas</td>
                <td>{lab.lab_software_instalado || '—'}</td>
                <td>
                  {lab.lab_foto_url ? (
                    <a
                      href={lab.lab_foto_url}
                      target="_blank"
                      rel="noreferrer"
                      className="enlace-foto"
                    >
                      Ver imagen
                    </a>
                  ) : (
                    '—'
                  )}
                </td>
                <td>
                  <span className={obtenerClaseEstado(lab.lab_estado)}>
                    {ETIQUETAS_ESTADO[lab.lab_estado] || lab.lab_estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
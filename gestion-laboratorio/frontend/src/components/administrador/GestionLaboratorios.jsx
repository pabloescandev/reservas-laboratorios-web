import { useCallback, useEffect, useState, useRef } from 'react';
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

  // Devuelve el laboratorio encontrado, o null si falló
  const cargarLaboratorioEnFormulario = useCallback(async (id) => {
    if (!id) return null;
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
      return lab;
    } catch (err) {
      setError(err?.message || 'No se encontró el laboratorio');
      return null;
    }
  }, []);

  useEffect(() => {
    document.title = 'Gestión de laboratorios - Gestión de laboratorios';
    cargarLaboratorios();
  }, [cargarLaboratorios]);

  useEffect(() => {
    if (laboratorioInicialId) {
      cargarLaboratorioEnFormulario(laboratorioInicialId);
    }
  }, [laboratorioInicialId, cargarLaboratorioEnFormulario]);

  async function handleBuscarLaboratorio() {
    const lab = await cargarLaboratorioEnFormulario(idBusqueda);
    if (lab) {
      setMensajeExito(`Laboratorio "${lab.lab_nombre}" encontrado. Ya puedes modificar sus datos.`);
      document.getElementById('editar-nombre-lab')?.focus();
    }
  }

  async function handleActualizarLaboratorio(e) {
    e.preventDefault();
    setError('');
    setMensajeExito('');

    const labIdNum = Number(idBusqueda);
    if (!Number.isInteger(labIdNum) || labIdNum <= 0) {
      setError('Ingresar un id válido del laboratorio a editar');
      return;
    }

    const datosActualizados = {
      nombre: editarNombre.trim(),
      aforo: Number(editarAforo),
      ubicacion: editarUbicacion.trim(),
      estado: editarEstado.trim(),
      fotoUrl: editarUrlFoto.trim() || null,
      softwareInstalado: editarSoftware || null,
    };

    setGuardando(true);

    try {
      const actualizado = await editarLaboratorio(labIdNum, datosActualizados);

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
      setError(err?.message || 'No se pudo actualizar el laboratorio');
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
      nombre: String(raw.nombre || '').trim(),
      ubicacion: String(raw.ubicacion || '').trim(),
      aforo: Number(raw.aforo),
      estado: String(raw.estado || 'D').trim(),
      fotoUrl: String(raw.urlFoto || '').trim() || null,
      softwareInstalado: String(raw.softwareInstalado || '').trim() || null,
    };

    setGuardando(true);

    try {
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

  function obtenerClaseEstado(estado) {
    if (estado === 'D') return 'estado-lab lab-disponible';
    if (estado === 'M') return 'estado-lab lab-mantenimiento';
    return 'estado-lab lab-inactivo';
  }

  return (
    <div className="contenedor-laboratorios">
      <h1 className="solo-lectores">Gestión de laboratorios</h1>

      {/* Regiones siempre presentes, para que el lector anuncie su contenido al cambiar */}
      <div role="alert">
        {error && <p className="mensaje-error">{error}</p>}
      </div>
      <div role="status">
        {mensajeExito && <p className="mensaje-exito">{mensajeExito}</p>}
      </div>

      {/* 1. Tarjeta Registrar nuevo laboratorio */}
      <form
        className="tarjeta-lab"
        onSubmit={handleCrearLaboratorio}
        aria-labelledby="titulo-registrar-lab"
        aria-busy={guardando}
      >
        <h2 id="titulo-registrar-lab" className="titulo-lab">Registrar nuevo laboratorio</h2>
        <p className="ayuda-lab">
          Los campos marcados con <span aria-hidden="true">*</span>
          <span className="solo-lectores">asterisco</span> son obligatorios.
        </p>

        <div className="fila-doble-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="nombre-lab">
              Nombre del laboratorio: <span aria-hidden="true">*</span>
            </label>
            <input
              id="nombre-lab"
              name="nombre"
              type="text"
              className="caja-lab"
              minLength={3}
              required
              autoComplete="off"
              aria-describedby="ayuda-nombre-lab"
            />
            <small id="ayuda-nombre-lab" className="ayuda-lab">
              Mínimo 3 caracteres. Ej. Lab. de Cómputo 1
            </small>
          </div>

          <div className="campo-lab campo-corto">
            <label className="etiqueta-lab" htmlFor="aforo-lab">
              Aforo máximo: <span aria-hidden="true">*</span>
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
              aria-describedby="ayuda-aforo-lab"
            />
            <small id="ayuda-aforo-lab" className="ayuda-lab">Entre 1 y 100 personas.</small>
          </div>
        </div>

        <div className="fila-doble-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="ubicacion-lab">
              Ubicación en el campus: <span aria-hidden="true">*</span>
            </label>
            <input
              id="ubicacion-lab"
              name="ubicacion"
              type="text"
              className="caja-lab"
              minLength={3}
              required
              autoComplete="off"
              aria-describedby="ayuda-ubicacion-lab"
            />
            <small id="ayuda-ubicacion-lab" className="ayuda-lab">
              Mínimo 3 caracteres. Ej. Bloque A, Planta Baja
            </small>
          </div>

          <div className="campo-lab campo-corto">
            <label className="etiqueta-lab" htmlFor="estado-lab">
              Estado: <span aria-hidden="true">*</span>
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
            URL de la fotografía (opcional):
          </label>
          <input
            id="url-foto-lab"
            name="urlFoto"
            type="text"
            className="caja-lab"
            autoComplete="off"
            aria-describedby="ayuda-foto-lab"
          />
          <small id="ayuda-foto-lab" className="ayuda-lab">Ej. /img/labs/ejemplo.jpg</small>
        </div>

        <div className="campo-lab">
          <label className="etiqueta-lab" htmlFor="software-lab">
            Software instalado (opcional):
          </label>
          <textarea
            id="software-lab"
            name="softwareInstalado"
            className="area-software"
            aria-describedby="ayuda-software-lab"
          />
          <small id="ayuda-software-lab" className="ayuda-lab">
            Separa los programas con comas. Ej. Visual Studio Code, Docker, PostgreSQL
          </small>
        </div>

        <button type="submit" className="boton-guardar-lab" disabled={guardando}>
          {guardando ? 'Registrando...' : 'Registrar laboratorio'}
        </button>
      </form>

      {/* 2. Tarjeta Modificar laboratorio */}
      <form
        className="tarjeta-lab"
        onSubmit={handleActualizarLaboratorio}
        aria-labelledby="titulo-modificar-lab"
        aria-busy={guardando}
      >
        <h2 id="titulo-modificar-lab" className="titulo-lab">Modificar laboratorio</h2>
        <p className="ayuda-lab">
          Busca un laboratorio por su ID para cargar sus datos y poder modificarlos.
        </p>

        <div className="fila-busqueda-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="buscar-id-lab">
              ID del laboratorio: <span aria-hidden="true">*</span>
            </label>
            <input
              id="buscar-id-lab"
              name="id"
              type="number"
              min={1}
              className="caja-lab"
              value={idBusqueda}
              onChange={(e) => setIdBusqueda(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleBuscarLaboratorio();
                }
              }}
              required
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
              Nombre del laboratorio: <span aria-hidden="true">*</span>
            </label>
            <input
              id="editar-nombre-lab"
              name="nombre"
              type="text"
              className="caja-lab"
              minLength={3}
              value={editarNombre}
              onChange={(e) => setEditarNombre(e.target.value)}
              autoComplete="off"
              required
            />
          </div>

          <div className="campo-lab campo-corto">
            <label className="etiqueta-lab" htmlFor="editar-aforo-lab">
              Aforo máximo: <span aria-hidden="true">*</span>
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
              aria-describedby="ayuda-editar-aforo-lab"
              required
            />
            <small id="ayuda-editar-aforo-lab" className="ayuda-lab">Entre 1 y 100 personas.</small>
          </div>
        </div>

        <div className="fila-doble-lab">
          <div className="campo-lab">
            <label className="etiqueta-lab" htmlFor="editar-ubicacion-lab">
              Ubicación en el campus: <span aria-hidden="true">*</span>
            </label>
            <input
              id="editar-ubicacion-lab"
              name="ubicacion"
              type="text"
              className="caja-lab"
              minLength={3}
              value={editarUbicacion}
              onChange={(e) => setEditarUbicacion(e.target.value)}
              autoComplete="off"
              required
            />
          </div>

          <div className="campo-lab campo-corto">
            <label className="etiqueta-lab" htmlFor="editar-estado-lab">
              Estado: <span aria-hidden="true">*</span>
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
            URL de la fotografía (opcional):
          </label>
          <input
            id="editar-url-foto-lab"
            name="urlFoto"
            type="text"
            className="caja-lab"
            value={editarUrlFoto}
            onChange={(e) => setEditarUrlFoto(e.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="campo-lab">
          <label className="etiqueta-lab" htmlFor="editar-software-lab">
            Software instalado (opcional):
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
      <section
        className="tarjeta-tabla-labs"
        aria-labelledby="titulo-tabla-labs"
        role="region"
        tabIndex={0}
      >
        <h2 id="titulo-tabla-labs" className="titulo-lab">Laboratorios registrados</h2>

        <table className="tabla-labs">
          <caption className="solo-lectores">
            Laboratorios registrados: {laboratorios.length}, con su ubicación, aforo, software y estado
          </caption>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Nombre</th>
              <th scope="col">Ubicación</th>
              <th scope="col">Aforo</th>
              <th scope="col">Software instalado</th>
              <th scope="col">Fotografía</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {laboratorios.length === 0 && (
              <tr><td colSpan={7}>No hay laboratorios registrados.</td></tr>
            )}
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
                      <span className="solo-lectores">
                        {' '}de {lab.lab_nombre} (se abre en una pestaña nueva)
                      </span>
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
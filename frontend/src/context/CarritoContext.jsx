import { useCallback, useEffect, useMemo, useState } from 'react';

import { CarritoContext } from './contextos';
import { useAuth } from '../hooks/useAuth';
import * as carritoService from '../services/carritoService';
import { mensajeDeError } from '../utils/errores';

// ===================================================================
// Estado del carrito para TODA la aplicación. Aquí está la única lógica
// de negocio del carrito; las páginas solo llaman a estas funciones.
//
// La fuente de verdad es el backend (MySQL): tras cada acción se guarda
// lo que el backend responde. No se usa localStorage.
//
// Cada función de acción devuelve { ok, mensaje } para que la pantalla
// muestre confirmación o error sin repetir try/catch.
// ===================================================================

const SIN_ITEMS = [];
const VACIO = { idUsuario: null, items: SIN_ITEMS, total: 0 };

export function CarritoProvider({ children }) {
  const { usuario } = useAuth();
  const idUsuario = usuario?.id ?? null;

  // Los datos se guardan junto al id del usuario dueño. Si cambia la sesión,
  // los datos del usuario anterior dejan de mostrarse al instante (nadie ve
  // el carrito de otra cuenta, ni siquiera un instante).
  const [datos, setDatos] = useState(VACIO);
  const [fallo, setFallo] = useState(null); // { idUsuario, mensaje } si falló la carga
  const [ocupado, setOcupado] = useState(false); // hay una acción en curso

  const guardar = useCallback(
    (resumen) => {
      setDatos({ idUsuario, items: resumen.items, total: resumen.total });
      setFallo(null);
    },
    [idUsuario],
  );

  // GET /api/carrito
  const recargar = useCallback(async () => {
    if (idUsuario === null) return;
    try {
      guardar(await carritoService.obtenerCarrito());
    } catch (error) {
      setFallo({ idUsuario, mensaje: mensajeDeError(error) });
    }
  }, [idUsuario, guardar]);

  // Al iniciar sesión (o recargar la página con sesión) se consulta el carrito guardado.
  useEffect(() => {
    recargar();
  }, [recargar]);

  // Ejecuta una petición evitando acciones simultáneas y traduciendo el error.
  const ejecutar = useCallback(
    async (peticion) => {
      setOcupado(true);
      try {
        await peticion();
        return { ok: true, mensaje: '' };
      } catch (error) {
        const estado = error.response?.status;
        // 409 (stock) o 404 (producto desaparecido): se refresca para mostrar datos reales.
        if (estado === 409 || estado === 404) await recargar();
        return { ok: false, mensaje: mensajeDeError(error), estado };
      } finally {
        setOcupado(false);
      }
    },
    [recargar],
  );

  // POST: si el producto ya estaba, el backend suma la cantidad (no duplica filas).
  const agregar = useCallback(
    (productoId, cantidad) =>
      ejecutar(async () => guardar(await carritoService.agregarProducto(productoId, cantidad))),
    [ejecutar, guardar],
  );

  // PATCH: fija la cantidad exacta.
  const cambiarCantidad = useCallback(
    (productoId, cantidad) =>
      ejecutar(async () => guardar(await carritoService.cambiarCantidad(productoId, cantidad))),
    [ejecutar, guardar],
  );

  // DELETE de un producto; luego se consulta para traer el total actualizado.
  const quitar = useCallback(
    (productoId) =>
      ejecutar(async () => {
        await carritoService.quitarProducto(productoId);
        guardar(await carritoService.obtenerCarrito());
      }),
    [ejecutar, guardar],
  );

  // DELETE de todo el carrito.
  const vaciar = useCallback(
    () =>
      ejecutar(async () => {
        await carritoService.vaciarCarrito();
        guardar({ items: SIN_ITEMS, total: 0 });
      }),
    [ejecutar, guardar],
  );

  // ---- Valores derivados (lo que la interfaz realmente ve) ----
  const listo = idUsuario !== null && datos.idUsuario === idUsuario;
  const items = listo ? datos.items : SIN_ITEMS;
  const total = listo ? datos.total : 0;
  const error = idUsuario !== null && fallo?.idUsuario === idUsuario ? fallo.mensaje : '';
  const cargando = idUsuario !== null && !listo && !error;
  const cantidadTotal = items.reduce((suma, item) => suma + item.cantidad, 0);

  const cantidadEnCarrito = useCallback(
    (productoId) => items.find((item) => item.productoId === productoId)?.cantidad ?? 0,
    [items],
  );

  const valor = useMemo(
    () => ({
      items, total, cantidadTotal, cargando, ocupado, error,
      cantidadEnCarrito, recargar, agregar, cambiarCantidad, quitar, vaciar,
    }),
    [items, total, cantidadTotal, cargando, ocupado, error,
      cantidadEnCarrito, recargar, agregar, cambiarCantidad, quitar, vaciar],
  );

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

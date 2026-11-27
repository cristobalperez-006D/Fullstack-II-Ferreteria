// Un campo de formulario completo: etiqueta + input + mensaje de error.
// Se usa en Login y Registro para no repetir el mismo bloque 10 veces.
function Campo({ id, etiqueta, error, ...resto }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input
        id={id}
        name={id}
        className={error ? 'invalido' : undefined}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
        {...resto}
      />
      {error && (
        <p id={`${id}-error`} className="mensaje-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default Campo;

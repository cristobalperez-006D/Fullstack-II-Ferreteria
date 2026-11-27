function Seccion({ etiqueta, titulo, children }) {
  return (
    <section className="seccion">
      {etiqueta && <p className="eyebrow">{etiqueta}</p>}
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}

export default Seccion;

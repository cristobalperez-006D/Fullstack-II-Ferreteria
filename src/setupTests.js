import '@testing-library/jest-dom';
// evita el error de "Cannot find module"

// jsdom no implementa scrollTo (lo usa ScrollArriba): lo reemplazamos por una función vacía.
window.scrollTo = () => {};

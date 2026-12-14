package cl.duoc.carrito_service;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class VentaService {
    private final VentaRepository ventas;
    private final ItemRepository items;
    private final ProductoClient productos;
    public VentaService(VentaRepository ventas, ItemRepository items, ProductoClient productos) {
        this.ventas=ventas; this.items=items; this.productos=productos;
    }

    @Transactional
    public Venta confirmar(Long usuario, String token) {
        List<ItemCarrito> carrito = items.findByUsuarioId(usuario);
        if (carrito.isEmpty()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Carrito vacio");
        List<Venta.Detalle> detalle = new java.util.ArrayList<>(carrito.stream().map(i -> {
            CarritoDto.Producto p = productos.obtener(i.getProductoId());
            return new Venta.Detalle(p.id(), p.nombre(), p.precio(), i.getCantidad());
        }).toList());
        Venta venta = ventas.saveAndFlush(new Venta(usuario, detalle));
        items.deleteByUsuarioId(usuario);
        items.flush();
        // Último paso: si falla, se revierten la venta y el vaciado del carrito.
        productos.descontar(carrito.stream().map(i -> Map.<String,Object>of(
            "productoId", i.getProductoId(), "cantidad", i.getCantidad())).toList(), token);
        return venta;
    }

    @Transactional(readOnly=true)
    public List<Venta> listar(Long usuario, boolean admin) {
        return admin ? ventas.findAll() : ventas.findByUsuarioIdOrderByIdDesc(usuario);
    }

    @Transactional(readOnly=true)
    public Venta obtener(Long id, Long usuario, boolean admin) {
        return ventas.findById(id).filter(v -> admin || v.getUsuarioId().equals(usuario))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @Transactional
    public Venta cambiarEstado(Long id, String estado) {
        if (!List.of("CONFIRMADA","ENTREGADA","ANULADA").contains(estado))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Estado invalido");
        Venta v = obtener(id, null, true);
        v.setEstado(estado);
        return v;
    }

    @Transactional
    public void eliminar(Long id) { ventas.delete(obtener(id, null, true)); }
}

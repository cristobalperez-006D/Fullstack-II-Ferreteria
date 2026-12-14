package cl.duoc.productos_service;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

// Solo lo usa carrito-service: exige la clave interna además del JWT.
@RestController
public class StockController {
    private final ProductoRepository productos;
    private final String clave;
    public StockController(ProductoRepository productos, @Value("${app.internal-key}") String clave) {
        this.productos = productos; this.clave = clave;
    }
    public record Linea(Long productoId, int cantidad) {}

    @PostMapping("/api/productos/stock")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void descontar(@RequestHeader("X-Internal-Key") String recibida, @RequestBody List<Linea> lineas) {
        if (!clave.equals(recibida)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        for (Linea l : lineas) {
            if (l.cantidad() <= 0 || productos.descontar(l.productoId(), l.cantidad()) != 1)
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock insuficiente");
        }
    }
}

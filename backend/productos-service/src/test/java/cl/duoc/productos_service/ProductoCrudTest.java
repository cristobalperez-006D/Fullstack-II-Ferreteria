package cl.duoc.productos_service;

import net.datafaker.Faker;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import static org.junit.jupiter.api.Assertions.*;
import java.util.List;

@SpringBootTest
class ProductoCrudTest {
    @Autowired ProductoRepository productos;
    private final Faker faker = new Faker();

    @Test void crearLeerActualizarYEliminar() {
        String nombre = faker.commerce().productName();
        Producto p = new Producto();
        p.actualizar(new ProductosDto.Entrada("Manuales", nombre, "d", "detalle", "x.jpg",
            faker.number().numberBetween(100, 9999), 5, false, true, List.of()));
        Long id = productos.saveAndFlush(p).getId();
        Producto leido = productos.findById(id).orElseThrow();
        assertEquals(nombre, leido.getNombre());
        leido.desactivar();
        assertFalse(productos.saveAndFlush(leido).isActivo());
        productos.deleteById(id);
        assertTrue(productos.findById(id).isEmpty());
    }
}

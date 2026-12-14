package cl.duoc.carrito_service;

import net.datafaker.Faker;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import static org.mockito.Mockito.*;

@SpringBootTest
class VentaServiceTest {
    @Autowired VentaService ventas;
    @Autowired ItemRepository items;
    @MockitoBean ProductoClient productos;
    private final Faker faker = new Faker();

    @Test void confirmarCreaVentaYVaciaElCarrito() {
        Long usuario = faker.number().numberBetween(100L, 999L);
        String nombre = faker.commerce().productName();
        when(productos.obtener(1L)).thenReturn(new CarritoDto.Producto(1L, nombre, "x.jpg", 1000, 10, true));
        items.save(new ItemCarrito(usuario, 1L, 2, nombre, 1000));
        Venta venta = ventas.confirmar(usuario, "token");
        assertEquals(2000, venta.getTotal());
        assertTrue(items.findByUsuarioIdOrderByIdAsc(usuario).isEmpty());
        verify(productos).descontar(anyList(), eq("token"));
    }
}

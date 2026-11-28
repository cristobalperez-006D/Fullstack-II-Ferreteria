package cl.duoc.carrito_service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CarritoServiceApplicationTests {
    @Autowired MockMvc mvc;
    @MockitoBean ProductoClient productos;

    @Test void carritoEsPorUsuarioYRespetaStock() throws Exception {
        when(productos.obtener(2L)).thenReturn(new CarritoDto.Producto(2L,"Taladro", "/img/taladro.jpg",34990,3,true));
        mvc.perform(post("/api/carrito/items").contentType("application/json")
            .content("{\"productoId\":2,\"cantidad\":2}")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/carrito/items").with(jwt().jwt(j->j.subject("20")))
            .contentType("application/json").content("{\"productoId\":2,\"cantidad\":2}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.total").value(69980));
        mvc.perform(get("/api/carrito").with(jwt().jwt(j->j.subject("21"))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(0));
        mvc.perform(post("/api/carrito/items").with(jwt().jwt(j->j.subject("20")))
            .contentType("application/json").content("{\"productoId\":2,\"cantidad\":2}"))
            .andExpect(status().isConflict());
        mvc.perform(delete("/api/carrito/items/2").with(jwt().jwt(j->j.subject("20"))))
            .andExpect(status().isNoContent());
        mvc.perform(get("/api/carrito").with(jwt().jwt(j->j.subject("20"))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(0));
    }
}

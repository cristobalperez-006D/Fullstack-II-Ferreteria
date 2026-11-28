package cl.duoc.productos_service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ProductosServiceApplicationTests {
    @Autowired MockMvc mvc;
    private static final String BODY="""
        {"categoria":"Manuales","nombre":"Martillo","descripcion":"Mango de goma",
         "detalle":"Herramienta", "imagen":"/api/productos/imagenes/martillo.jpg",
         "precio":6990,"stock":2,"destacado":true,"activo":true,"ficha":[["Peso","16 oz"]]}
        """;

    @Test void catalogoPublicoYCrudSoloAdministrador() throws Exception {
        mvc.perform(get("/api/productos")).andExpect(status().isOk());
        mvc.perform(get("/api/productos/admin")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/productos").contentType("application/json").content(BODY))
            .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/productos").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_CLIENTE")))
            .contentType("application/json").content(BODY)).andExpect(status().isForbidden());
        var response=mvc.perform(post("/api/productos").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN")))
            .contentType("application/json").content(BODY))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.ficha[0][0]").value("Peso"))
            .andReturn().getResponse().getContentAsString();
        String id=response.split("\\\"id\\\":")[1].split(",")[0];
        mvc.perform(get("/api/productos/"+id)).andExpect(status().isOk()).andExpect(jsonPath("$.precio").value(6990));
        mvc.perform(put("/api/productos/"+id).with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN")))
            .contentType("application/json").content(BODY.replace("\"precio\":6990","\"precio\":7990")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.precio").value(7990));
        mvc.perform(delete("/api/productos/"+id).with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
            .andExpect(status().isNoContent());
        mvc.perform(get("/api/productos/"+id)).andExpect(status().isNotFound());
        mvc.perform(get("/api/productos/imagenes/martillo.jpg")).andExpect(status().isOk())
            .andExpect(content().contentType("image/jpeg"));
    }
}

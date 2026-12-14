package cl.duoc.usuarios_service;

import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class UsuariosServiceApplicationTests {
    @Autowired MockMvc mvc;
    @Autowired PasswordEncoder passwords;
    @Autowired UsuarioRepository usuarios;

    @Test
    void registroInicioRefreshYPermisos() throws Exception {
        String registro="""
            {"nombre":"Ana","apellido":"Soto","rut":"22222222-2", "correo":"ANA@correo.cl",
             "telefono":"+56912345678","fechaNacimiento":"2000-03-10",
             "clave":"abc12345","claveConfirmar":"abc12345"}
            """;
        mvc.perform(post("/api/auth/registro").contentType("application/json").content(registro))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.correo").value("ana@correo.cl"))
            .andExpect(jsonPath("$.rol").value("CLIENTE"));
        mvc.perform(post("/api/auth/registro").contentType("application/json").content(registro))
            .andExpect(status().isConflict());
        mvc.perform(post("/api/auth/login").contentType("application/json")
            .content("{\"correo\":\"ana@correo.cl\",\"clave\":\"malaclave\"}"))
            .andExpect(status().isUnauthorized());
        var login=mvc.perform(post("/api/auth/login").contentType("application/json")
            .content("{\"correo\":\"ana@correo.cl\",\"clave\":\"abc12345\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.usuario.rol").value("CLIENTE"))
            .andReturn().getResponse();
        String bearer=login.getContentAsString().split("\\\"accessToken\\\":\\\"")[1].split("\\\"")[0];
        String refresh=login.getCookie("yunque_refresh").getValue();
        assertTrue(login.getHeader("Set-Cookie").contains("HttpOnly"));
        mvc.perform(get("/api/usuarios/me").header("Authorization","Bearer "+bearer))
            .andExpect(status().isOk()).andExpect(jsonPath("$.nombre").value("Ana"));
        mvc.perform(get("/api/usuarios").header("Authorization","Bearer "+bearer))
            .andExpect(status().isForbidden());
        var renovacion=mvc.perform(post("/api/auth/refresh").cookie(new Cookie("yunque_refresh",refresh)))
            .andExpect(status().isOk()).andReturn().getResponse();
        assertNotEquals(refresh,renovacion.getCookie("yunque_refresh").getValue());
        mvc.perform(post("/api/auth/refresh").cookie(new Cookie("yunque_refresh",refresh)))
            .andExpect(status().isUnauthorized());
        String nuevaCookie=renovacion.getCookie("yunque_refresh").getValue();
        mvc.perform(post("/api/auth/logout").cookie(new Cookie("yunque_refresh",nuevaCookie)))
            .andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/refresh").cookie(new Cookie("yunque_refresh",nuevaCookie)))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void hashDeLaCuentaDemoEsValido() {
        assertTrue(passwords.matches("AdminYunque2026!",
            "$2b$12$TGf9/0Nd9DrJqRvbbdHgqeDncKLrvNNiVBkd5TX6mk0NE8i0IYYja"));
    }

    @Test
    void cuentaAdministradorPuedeListarUsuarios() throws Exception {
        usuarios.save(new UsuarioEntidad("Administrador","Demo","33333333-3","admin@elyunque.cl",
            "+56911111111",LocalDate.of(1990,1,1),
            "$2b$12$TGf9/0Nd9DrJqRvbbdHgqeDncKLrvNNiVBkd5TX6mk0NE8i0IYYja","ADMIN"));
        var login=mvc.perform(post("/api/auth/login").contentType("application/json")
            .content("{\"correo\":\"admin@elyunque.cl\",\"clave\":\"AdminYunque2026!\"}"))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String access=login.split("\\\"accessToken\\\":\\\"")[1].split("\\\"")[0];
        mvc.perform(get("/api/usuarios").header("Authorization","Bearer "+access))
            .andExpect(status().isOk());
    }
}

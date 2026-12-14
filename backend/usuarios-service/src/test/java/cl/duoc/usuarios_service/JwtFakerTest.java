package cl.duoc.usuarios_service;

import net.datafaker.Faker;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import static org.junit.jupiter.api.Assertions.*;
import java.time.LocalDate;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;

@SpringBootTest
class JwtFakerTest {
    @Autowired AuthService auth;
    @Autowired JwtDecoder decoder;
    private final Faker faker = new Faker();

    @Test void generaYValidaElToken() {
        String correo = faker.letterify("????????") + "@prueba.cl";
        var usuario = auth.registrar(new ApiDtos.Registro(faker.letterify("??????"), faker.letterify("??????"),
            "22222222-2", correo, "+56912345678", LocalDate.of(1990, 1, 1), "Clave1234", "Clave1234"));
        String token = auth.iniciar(new ApiDtos.Login(correo, "Clave1234")).acceso().accessToken();
        assertEquals(String.valueOf(usuario.id()), decoder.decode(token).getSubject());
        assertThrows(JwtException.class, () -> decoder.decode(token + "alterado"));
    }
}

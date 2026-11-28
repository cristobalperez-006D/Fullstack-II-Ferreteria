package cl.duoc.usuarios_service;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.Duration;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService service;
    private final boolean secure;
    public AuthController(AuthService service, @Value("${app.auth.cookie-secure}") boolean secure) {
        this.service=service; this.secure=secure;
    }
    @PostMapping("/registro")
    ResponseEntity<ApiDtos.Usuario> registro(@Valid @RequestBody ApiDtos.Registro body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.registrar(body));
    }
    @PostMapping("/login")
    ResponseEntity<ApiDtos.Acceso> login(@Valid @RequestBody ApiDtos.Login body) {
        AuthService.Sesion sesion=service.iniciar(body);
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,cookie(sesion.refresh(),service.refreshDays()).toString())
            .body(sesion.acceso());
    }
    @PostMapping("/refresh")
    ResponseEntity<ApiDtos.Acceso> refresh(@CookieValue(value="yunque_refresh",required=false) String refresh) {
        AuthService.Sesion sesion=service.renovar(refresh);
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,cookie(sesion.refresh(),service.refreshDays()).toString())
            .body(sesion.acceso());
    }
    @PostMapping("/logout")
    ResponseEntity<Void> logout(@CookieValue(value="yunque_refresh",required=false) String refresh) {
        service.cerrar(refresh);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE,cookie("",0).toString()).build();
    }
    private ResponseCookie cookie(String value,long days) {
        return ResponseCookie.from("yunque_refresh",value).httpOnly(true).secure(secure).sameSite("Strict")
            .path("/api/auth").maxAge(Duration.ofDays(days)).build();
    }
}

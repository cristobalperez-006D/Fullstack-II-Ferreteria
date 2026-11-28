package cl.duoc.carrito_service;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/carrito")
public class CarritoController {
    private final CarritoService servicio;
    public CarritoController(CarritoService servicio){this.servicio=servicio;}
    @GetMapping
    CarritoDto.Resumen ver(@AuthenticationPrincipal Jwt jwt){return servicio.obtener(usuario(jwt));}
    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    CarritoDto.Resumen agregar(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody CarritoDto.Agregar entrada){
        return servicio.agregar(usuario(jwt),entrada);
    }
    @PatchMapping("/items/{productoId}")
    CarritoDto.Resumen cambiar(@AuthenticationPrincipal Jwt jwt,@PathVariable Long productoId,
                               @Valid @RequestBody CarritoDto.Cambiar entrada){
        return servicio.cambiar(usuario(jwt),productoId,entrada);
    }
    @DeleteMapping("/items/{productoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void quitar(@AuthenticationPrincipal Jwt jwt,@PathVariable Long productoId){
        servicio.quitar(usuario(jwt),productoId);
    }
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void vaciar(@AuthenticationPrincipal Jwt jwt){servicio.vaciar(usuario(jwt));}
    private Long usuario(Jwt jwt){return Long.parseLong(jwt.getSubject());}
}

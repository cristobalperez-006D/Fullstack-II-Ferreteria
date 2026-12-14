package cl.duoc.carrito_service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ventas")
public class VentaController {
    private final VentaService servicio;
    public VentaController(VentaService servicio){this.servicio=servicio;}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Venta confirmar(@AuthenticationPrincipal Jwt jwt){return servicio.confirmar(id(jwt), jwt.getTokenValue());}
    @GetMapping
    List<Venta> listar(@AuthenticationPrincipal Jwt jwt){return servicio.listar(id(jwt), admin(jwt));}
    @GetMapping("/{venta}")
    Venta obtener(@AuthenticationPrincipal Jwt jwt,@PathVariable Long venta){return servicio.obtener(venta,id(jwt),admin(jwt));}
    @PutMapping("/{venta}")
    Venta cambiar(@PathVariable Long venta,@RequestParam String estado){return servicio.cambiarEstado(venta,estado);}
    @DeleteMapping("/{venta}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void eliminar(@PathVariable Long venta){servicio.eliminar(venta);}

    private Long id(Jwt jwt){return Long.parseLong(jwt.getSubject());}
    private boolean admin(Jwt jwt){return jwt.getClaimAsStringList("roles").contains("ROLE_ADMIN");}
}

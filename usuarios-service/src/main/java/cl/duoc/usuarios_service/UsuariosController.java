package cl.duoc.usuarios_service;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/usuarios")
public class UsuariosController {
    private final UsuarioRepository usuarios;
    private final RefreshTokenRepository refresh;
    public UsuariosController(UsuarioRepository usuarios,RefreshTokenRepository refresh) {
        this.usuarios=usuarios; this.refresh=refresh;
    }
    @GetMapping("/me")
    ApiDtos.Usuario me(@AuthenticationPrincipal Jwt jwt) {
        return ApiDtos.Usuario.desde(buscar(Long.parseLong(jwt.getSubject())));
    }
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    List<ApiDtos.Usuario> todos() {
        return usuarios.findAll().stream().map(ApiDtos.Usuario::desde).toList();
    }
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    ApiDtos.Usuario uno(@PathVariable Long id) { return ApiDtos.Usuario.desde(buscar(id)); }

    @PatchMapping("/{id}/rol")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    ApiDtos.Usuario cambiarRol(@PathVariable Long id, @Valid @RequestBody ApiDtos.Rol body,
                                @AuthenticationPrincipal Jwt jwt) {
        if (!body.rol().equals("ADMIN") && !body.rol().equals("CLIENTE"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Rol invalido");
        if (id.toString().equals(jwt.getSubject()))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"No puedes cambiar tu propio rol");
        UsuarioEntidad u=buscar(id); u.setRol(body.rol());
        refresh.deleteByUsuarioId(id);
        return ApiDtos.Usuario.desde(u);
    }
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void borrar(@PathVariable Long id,@AuthenticationPrincipal Jwt jwt) {
        if (id.toString().equals(jwt.getSubject()))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"No puedes borrar tu propia cuenta");
        UsuarioEntidad u=buscar(id);
        refresh.deleteByUsuarioId(id);
        usuarios.delete(u);
    }
    private UsuarioEntidad buscar(Long id) {
        return usuarios.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Usuario no encontrado"));
    }
}

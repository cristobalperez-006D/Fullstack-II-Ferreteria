package cl.duoc.usuarios_service;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public final class ApiDtos {
    private ApiDtos() {}

    public record Registro(
        @NotBlank String nombre, @NotBlank String apellido, @NotBlank String rut,
        @NotBlank @Email String correo, @NotBlank String telefono,
        @NotNull LocalDate fechaNacimiento,
        @NotBlank String clave, @NotBlank String claveConfirmar
    ) {}

    public record Login(@NotBlank @Email String correo, @NotBlank String clave) {}
    public record Rol(@NotBlank String rol) {}
    public record Usuario(Long id, String nombre, String apellido, String rut, String correo,
                          String telefono, LocalDate fechaNacimiento, String rol) {
        public static Usuario desde(UsuarioEntidad u) {
            return new Usuario(u.getId(), u.getNombre(), u.getApellido(), u.getRut(), u.getCorreo(),
                u.getTelefono(), u.getFechaNacimiento(), u.getRol());
        }
    }
    public record Acceso(String accessToken, String tokenType, long expiresEnSegundos, Usuario usuario) {}
}

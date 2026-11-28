package cl.duoc.usuarios_service;

import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UsuarioRepository usuarios;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwtEncoder;
    private final String issuer;
    private final int refreshDays;
    private final SecureRandom random = new SecureRandom();

    public AuthService(UsuarioRepository usuarios, RefreshTokenRepository refreshTokens,
                       PasswordEncoder passwords, JwtEncoder jwtEncoder,
                       @Value("${app.jwt.issuer}") String issuer,
                       @Value("${app.auth.refresh-days}") int refreshDays) {
        this.usuarios=usuarios; this.refreshTokens=refreshTokens; this.passwords=passwords;
        this.jwtEncoder=jwtEncoder; this.issuer=issuer; this.refreshDays=refreshDays;
    }

    @Transactional
    public ApiDtos.Usuario registrar(ApiDtos.Registro request) {
        if (!request.nombre().trim().matches("[\\p{L} ]{1,80}") ||
            !request.apellido().trim().matches("[\\p{L} ]{1,80}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nombre y apellido solo admiten letras");
        String rut = request.rut().trim().toUpperCase(Locale.ROOT);
        String correo = request.correo().trim().toLowerCase(Locale.ROOT);
        if (!rutValido(rut)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "RUT invalido");
        if (!request.telefono().matches("\\+56[0-9]{9}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Telefono invalido: +56912345678");
        if (request.fechaNacimiento().isAfter(LocalDate.now()) ||
            Period.between(request.fechaNacimiento(), LocalDate.now()).getYears() < 18)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debes ser mayor de 18 anos");
        if (request.clave().length() < 8 || !request.clave().matches("(?s).*[A-Za-z].*") ||
            !request.clave().matches("(?s).*\\d.*"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Clave: minimo 8 caracteres, letras y numeros");
        if (!request.clave().equals(request.claveConfirmar()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Las claves no coinciden");
        if (usuarios.existsByCorreo(correo) || usuarios.existsByRut(rut))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Correo o RUT ya registrado");
        UsuarioEntidad nuevo = new UsuarioEntidad(request.nombre().trim(),request.apellido().trim(),rut,correo,
            request.telefono(),request.fechaNacimiento(),passwords.encode(request.clave()),"CLIENTE");
        try { return ApiDtos.Usuario.desde(usuarios.saveAndFlush(nuevo)); }
        catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Correo o RUT ya registrado");
        }
    }

    @Transactional
    public Sesion iniciar(ApiDtos.Login request) {
        UsuarioEntidad u = usuarios.findByCorreo(request.correo().trim().toLowerCase(Locale.ROOT))
            .orElseThrow(AuthService::noAutorizado);
        if (!passwords.matches(request.clave(), u.getPasswordHash())) throw noAutorizado();
        return emitir(u);
    }

    @Transactional
    public Sesion renovar(String cookie) {
        if (cookie == null || cookie.isBlank()) throw noAutorizado();
        RefreshToken anterior = refreshTokens.findByTokenHash(hash(cookie)).orElseThrow(AuthService::noAutorizado);
        if (!anterior.getExpiracion().isAfter(Instant.now())) {
            refreshTokens.delete(anterior);
            throw noAutorizado();
        }
        UsuarioEntidad usuario = usuarios.findById(anterior.getUsuarioId()).orElseThrow(AuthService::noAutorizado);
        refreshTokens.delete(anterior);
        return emitir(usuario);
    }

    @Transactional
    public void cerrar(String cookie) {
        if (cookie != null && !cookie.isBlank()) refreshTokens.deleteByTokenHash(hash(cookie));
    }

    public long refreshDays() { return refreshDays; }

    private Sesion emitir(UsuarioEntidad usuario) {
        Instant ahora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer(issuer).subject(String.valueOf(usuario.getId()))
            .issuedAt(ahora).expiresAt(ahora.plusSeconds(900))
            .claim("roles", List.of("ROLE_" + usuario.getRol())).build();
        String access = jwtEncoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
        byte[] bytes = new byte[48]; random.nextBytes(bytes);
        String refresh = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        refreshTokens.save(new RefreshToken(usuario.getId(),hash(refresh),ahora.plusSeconds(86400L * refreshDays)));
        return new Sesion(new ApiDtos.Acceso(access,"Bearer",900,ApiDtos.Usuario.desde(usuario)), refresh);
    }

    private static String hash(String s) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
            .digest(s.getBytes(java.nio.charset.StandardCharsets.UTF_8))); }
        catch (java.security.NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    static ResponseStatusException noAutorizado() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Credenciales invalidas");
    }
    static boolean rutValido(String rut) {
        if (!rut.matches("[0-9]{7,8}-[0-9K]")) return false;
        String[] partes = rut.split("-");
        int suma=0,multiplicador=2;
        for (int i=partes[0].length()-1;i>=0;i--) {
            suma += (partes[0].charAt(i)-'0')*multiplicador;
            multiplicador=multiplicador==7?2:multiplicador+1;
        }
        int resto=11-(suma%11);
        String dv=resto==11?"0":resto==10?"K":String.valueOf(resto);
        return dv.equals(partes[1]);
    }
    public record Sesion(ApiDtos.Acceso acceso, String refresh) {}
}

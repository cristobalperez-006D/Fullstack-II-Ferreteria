package cl.duoc.usuarios_service;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "refresh_tokens")
public class RefreshToken {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name="usuario_id", nullable=false) private Long usuarioId;
    @Column(name="token_hash", nullable=false, unique=true, length=64) private String tokenHash;
    @Column(name="expiracion", nullable=false) private Instant expiracion;
    protected RefreshToken() {}
    public RefreshToken(Long usuarioId, String tokenHash, Instant expiracion) {
        this.usuarioId=usuarioId; this.tokenHash=tokenHash; this.expiracion=expiracion;
    }
    public Long getUsuarioId() { return usuarioId; }
    public Instant getExpiracion() { return expiracion; }
}

package cl.duoc.carrito_service;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name="ventas")
public class Venta {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="usuario_id",nullable=false) private Long usuarioId;
    @Column(nullable=false) private Instant fecha = Instant.now();
    @Column(nullable=false) private long total;
    @Column(nullable=false,length=20) private String estado = "CONFIRMADA";
    @ElementCollection(fetch=FetchType.EAGER)
    @CollectionTable(name="venta_detalles",joinColumns=@JoinColumn(name="venta_id"))
    @OrderColumn(name="orden")
    private List<Detalle> detalle = new ArrayList<>();
    protected Venta() {}
    Venta(Long usuarioId, List<Detalle> detalle) {
        this.usuarioId=usuarioId; this.detalle=detalle;
        this.total=detalle.stream().mapToLong(d -> (long)d.precio()*d.cantidad()).sum();
    }
    public Long getId(){return id;}
    public Long getUsuarioId(){return usuarioId;}
    public Instant getFecha(){return fecha;}
    public long getTotal(){return total;}
    public String getEstado(){return estado;}
    void setEstado(String estado){this.estado=estado;}
    public List<Detalle> getDetalle(){return detalle;}

    @Embeddable
    public record Detalle(@Column(name="producto_id") Long productoId, String nombre, int precio, int cantidad) {}
}

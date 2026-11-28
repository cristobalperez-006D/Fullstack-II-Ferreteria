package cl.duoc.carrito_service;

import jakarta.persistence.*;

@Entity
@Table(name="carrito_items",uniqueConstraints=@UniqueConstraint(columnNames={"usuario_id","producto_id"}))
public class ItemCarrito {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="usuario_id",nullable=false) private Long usuarioId;
    @Column(name="producto_id",nullable=false) private Long productoId;
    @Column(nullable=false) private int cantidad;
    @Column(name="nombre_snapshot",nullable=false,length=180) private String nombreSnapshot;
    @Column(name="precio_snapshot",nullable=false) private int precioSnapshot;
    protected ItemCarrito() {}
    ItemCarrito(Long usuarioId,Long productoId,int cantidad,String nombre,int precio) {
        this.usuarioId=usuarioId;this.productoId=productoId;this.cantidad=cantidad;
        this.nombreSnapshot=nombre;this.precioSnapshot=precio;
    }
    public Long getProductoId(){return productoId;}
    public int getCantidad(){return cantidad;}
    public String getNombreSnapshot(){return nombreSnapshot;}
    public int getPrecioSnapshot(){return precioSnapshot;}
    public void actualizar(int cantidad,String nombre,int precio){
        this.cantidad=cantidad;this.nombreSnapshot=nombre;this.precioSnapshot=precio;
    }
}

package cl.duoc.productos_service;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name="productos")
public class Producto {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,length=80) private String categoria;
    @Column(nullable=false,length=180) private String nombre;
    @Column(nullable=false,length=500) private String descripcion;
    @Column(nullable=false,columnDefinition="TEXT") private String detalle;
    @Column(nullable=false,length=500) private String imagen;
    @Column(nullable=false) private int precio;
    @Column(nullable=false) private int stock;
    @Column(nullable=false) private boolean destacado;
    @Column(nullable=false) private boolean activo=true;
    @ElementCollection(fetch=FetchType.EAGER)
    @CollectionTable(name="producto_fichas",joinColumns=@JoinColumn(name="producto_id"))
    @OrderColumn(name="orden")
    private List<Especificacion> ficha=new ArrayList<>();
    protected Producto() {}
    public Long getId(){return id;}
    public String getCategoria(){return categoria;}
    public String getNombre(){return nombre;}
    public String getDescripcion(){return descripcion;}
    public String getDetalle(){return detalle;}
    public String getImagen(){return imagen;}
    public int getPrecio(){return precio;}
    public int getStock(){return stock;}
    public boolean isDestacado(){return destacado;}
    public boolean isActivo(){return activo;}
    public List<Especificacion> getFicha(){return ficha;}
    public void desactivar(){activo=false;}
    public void actualizar(ProductosDto.Entrada e){
        categoria=e.categoria().trim(); nombre=e.nombre().trim(); descripcion=e.descripcion().trim();
        detalle=e.detalle().trim(); imagen=e.imagen().trim(); precio=e.precio(); stock=e.stock();
        destacado=e.destacado(); activo=e.activo()==null || e.activo();
        ficha.clear();
        if(e.ficha()!=null) for(List<String> par:e.ficha()) {
            if(par==null || par.size()!=2 || par.get(0)==null || par.get(0).isBlank() || par.get(1)==null || par.get(1).isBlank())
                throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,
                    "Cada atributo de ficha necesita nombre y valor");
            ficha.add(new Especificacion(par.get(0).trim(),par.get(1).trim()));
        }
    }
    @Embeddable
    public static class Especificacion {
        @Column(name="nombre",nullable=false,length=80) private String nombre;
        @Column(name="valor",nullable=false,length=250) private String valor;
        protected Especificacion() {}
        Especificacion(String nombre,String valor){this.nombre=nombre;this.valor=valor;}
        public String getNombre(){return nombre;}
        public String getValor(){return valor;}
    }
}

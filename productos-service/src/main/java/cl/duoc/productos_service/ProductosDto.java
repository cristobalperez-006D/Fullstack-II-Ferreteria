package cl.duoc.productos_service;

import java.util.List;
import jakarta.validation.constraints.*;

public final class ProductosDto {
    private ProductosDto() {}
    public record Entrada(@NotBlank String categoria,@NotBlank String nombre,@NotBlank String descripcion,
                          @NotBlank String detalle,@NotBlank String imagen,@Positive int precio,
                          @PositiveOrZero int stock,boolean destacado,Boolean activo,List<List<String>> ficha) {}
    public record Salida(Long id,String categoria,String imagen,String nombre,String descripcion,String detalle,
                         int precio,int stock,boolean destacado,boolean activo,List<List<String>> ficha) {
        static Salida desde(Producto p) {
            return new Salida(p.getId(),p.getCategoria(),p.getImagen(),p.getNombre(),p.getDescripcion(),
                p.getDetalle(),p.getPrecio(),p.getStock(),p.isDestacado(),p.isActivo(),
                p.getFicha().stream().map(f -> List.of(f.getNombre(),f.getValor())).toList());
        }
    }
}

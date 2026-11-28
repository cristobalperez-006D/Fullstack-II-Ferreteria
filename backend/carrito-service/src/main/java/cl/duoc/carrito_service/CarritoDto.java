package cl.duoc.carrito_service;

import java.util.List;
import jakarta.validation.constraints.*;

public final class CarritoDto {
    private CarritoDto() {}
    public record Agregar(@NotNull @Positive Long productoId,@Positive int cantidad) {}
    public record Cambiar(@Positive int cantidad) {}
    public record Linea(Long productoId,String nombre,String imagen,int precioUnitario,int cantidad,
                        long subtotal,boolean disponible,int stock) {}
    public record Resumen(List<Linea> items,long total) {}
    // Campos extra del JSON de productos se ignoran; solo necesitamos estos para el carrito.
    public record Producto(Long id,String nombre,String imagen,int precio,int stock,boolean activo) {}
}

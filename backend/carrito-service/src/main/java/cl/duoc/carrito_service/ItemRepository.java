package cl.duoc.carrito_service;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemRepository extends JpaRepository<ItemCarrito,Long> {
    List<ItemCarrito> findByUsuarioIdOrderByIdAsc(Long usuarioId);
    Optional<ItemCarrito> findByUsuarioIdAndProductoId(Long usuarioId,Long productoId);
    void deleteByUsuarioIdAndProductoId(Long usuarioId,Long productoId);
    void deleteByUsuarioId(Long usuarioId);
    // Bloquea el carrito para que un doble clic no genere dos ventas.
    @org.springframework.data.jpa.repository.Query(
            value = "select * from carrito_items where usuario_id = :usuarioId for update",
            nativeQuery = true)
    List<ItemCarrito> findByUsuarioId(@org.springframework.data.repository.query.Param("usuarioId") Long usuarioId);
}

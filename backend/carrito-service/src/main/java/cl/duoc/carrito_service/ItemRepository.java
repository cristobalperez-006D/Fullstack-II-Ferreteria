package cl.duoc.carrito_service;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemRepository extends JpaRepository<ItemCarrito,Long> {
    List<ItemCarrito> findByUsuarioIdOrderByIdAsc(Long usuarioId);
    Optional<ItemCarrito> findByUsuarioIdAndProductoId(Long usuarioId,Long productoId);
    void deleteByUsuarioIdAndProductoId(Long usuarioId,Long productoId);
    void deleteByUsuarioId(Long usuarioId);
}

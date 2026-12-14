package cl.duoc.productos_service;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepository extends JpaRepository<Producto,Long> {
    List<Producto> findByActivoTrueOrderByIdAsc();
    List<Producto> findByActivoTrueAndDestacadoTrueOrderByIdAsc();

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("update Producto p set p.stock = p.stock - :cantidad where p.id = :id and p.activo = true and p.stock >= :cantidad")
    int descontar(Long id, int cantidad);
}

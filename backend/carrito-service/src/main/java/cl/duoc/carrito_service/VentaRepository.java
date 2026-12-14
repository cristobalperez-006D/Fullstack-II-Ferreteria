package cl.duoc.carrito_service;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VentaRepository extends JpaRepository<Venta,Long> {
    List<Venta> findByUsuarioIdOrderByIdDesc(Long usuarioId);
}

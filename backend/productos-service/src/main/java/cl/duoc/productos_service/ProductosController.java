package cl.duoc.productos_service;

import java.io.IOException;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/productos")
public class ProductosController {
    private final ProductoRepository productos;
    public ProductosController(ProductoRepository productos){this.productos=productos;}

    @GetMapping
    @Transactional(readOnly=true)
    List<ProductosDto.Salida> listar(@RequestParam(required=false,defaultValue="false") boolean destacado) {
        return (destacado?productos.findByActivoTrueAndDestacadoTrueOrderByIdAsc():productos.findByActivoTrueOrderByIdAsc())
            .stream().map(ProductosDto.Salida::desde).toList();
    }
    @GetMapping("/admin")
    @Transactional(readOnly=true)
    List<ProductosDto.Salida> listarAdmin() {
        return productos.findAll().stream().map(ProductosDto.Salida::desde).toList();
    }
    @GetMapping("/{id}")
    @Transactional(readOnly=true)
    ProductosDto.Salida detalle(@PathVariable Long id) {
        Producto p=buscar(id);
        if(!p.isActivo()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Producto no disponible");
        return ProductosDto.Salida.desde(p);
    }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    ProductosDto.Salida crear(@Valid @RequestBody ProductosDto.Entrada body) {
        Producto p=new Producto(); p.actualizar(body);
        return ProductosDto.Salida.desde(productos.saveAndFlush(p));
    }
    @PutMapping("/{id}")
    @Transactional
    ProductosDto.Salida actualizar(@PathVariable Long id,@Valid @RequestBody ProductosDto.Entrada body) {
        Producto p=buscar(id); p.actualizar(body);
        return ProductosDto.Salida.desde(p);
    }
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void borrar(@PathVariable Long id) { buscar(id).desactivar(); }

    @GetMapping(value="/imagenes/{archivo:.+}",produces=MediaType.IMAGE_JPEG_VALUE)
    ResponseEntity<byte[]> imagen(@PathVariable String archivo) throws IOException {
        if(!archivo.matches("[a-z]+\\.jpg")) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        ClassPathResource recurso=new ClassPathResource("imagenes/"+archivo);
        if(!recurso.exists()) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG)
            .cacheControl(CacheControl.maxAge(java.time.Duration.ofHours(24)))
            .body(recurso.getInputStream().readAllBytes());
    }
    private Producto buscar(Long id){
        return productos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Producto no encontrado"));
    }
}

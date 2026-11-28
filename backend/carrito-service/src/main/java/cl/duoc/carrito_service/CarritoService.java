package cl.duoc.carrito_service;

import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CarritoService {
    private final ItemRepository items;
    private final ProductoClient productos;
    public CarritoService(ItemRepository items,ProductoClient productos){this.items=items;this.productos=productos;}

    @Transactional(readOnly=true)
    public CarritoDto.Resumen obtener(Long usuario) {
        List<CarritoDto.Linea> lineas=new ArrayList<>();
        long total=0;
        for(ItemCarrito i:items.findByUsuarioIdOrderByIdAsc(usuario)) {
            try {
                CarritoDto.Producto p=productos.obtener(i.getProductoId());
                boolean disponible=p.activo() && p.stock()>=i.getCantidad();
                long subtotal=disponible?(long)p.precio()*i.getCantidad():0;
                lineas.add(new CarritoDto.Linea(i.getProductoId(),p.nombre(),p.imagen(),p.precio(),
                    i.getCantidad(),subtotal,disponible,p.stock()));
                total+=subtotal;
            } catch(ResponseStatusException e) {
                if(e.getStatusCode()!=HttpStatus.NOT_FOUND) throw e;
                lineas.add(new CarritoDto.Linea(i.getProductoId(),i.getNombreSnapshot(),null,
                    i.getPrecioSnapshot(),i.getCantidad(),0,false,0));
            }
        }
        return new CarritoDto.Resumen(lineas,total);
    }

    @Transactional
    public CarritoDto.Resumen agregar(Long usuario,CarritoDto.Agregar req) {
        CarritoDto.Producto p=productos.obtener(req.productoId());
        ItemCarrito item=items.findByUsuarioIdAndProductoId(usuario,req.productoId()).orElse(null);
        long nueva=(long)req.cantidad()+(item==null?0:item.getCantidad());
        validarStock(nueva,p);
        if(item==null) items.save(new ItemCarrito(usuario,p.id(),(int)nueva,p.nombre(),p.precio()));
        else item.actualizar((int)nueva,p.nombre(),p.precio());
        items.flush();
        return obtener(usuario);
    }
    @Transactional
    public CarritoDto.Resumen cambiar(Long usuario,Long productoId,CarritoDto.Cambiar req) {
        ItemCarrito item=items.findByUsuarioIdAndProductoId(usuario,productoId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Producto no esta en el carrito"));
        CarritoDto.Producto p=productos.obtener(productoId);
        validarStock(req.cantidad(),p);
        item.actualizar(req.cantidad(),p.nombre(),p.precio());
        return obtener(usuario);
    }
    @Transactional
    public void quitar(Long usuario,Long productoId){items.deleteByUsuarioIdAndProductoId(usuario,productoId);}
    @Transactional
    public void vaciar(Long usuario){items.deleteByUsuarioId(usuario);}

    private void validarStock(long cantidad,CarritoDto.Producto p){
        if(!p.activo() || cantidad<=0 || cantidad>p.stock())
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Stock insuficiente");
    }
}

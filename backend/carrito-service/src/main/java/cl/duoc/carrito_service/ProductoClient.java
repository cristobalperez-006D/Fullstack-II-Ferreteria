package cl.duoc.carrito_service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class ProductoClient {
    private final RestClient client;
    public ProductoClient(RestClient.Builder builder,@Value("${app.productos-url}") String url){
        this.client=builder.baseUrl(url).build();
    }
    @Value("${app.internal-key}") private String clave;

    public void descontar(java.util.List<java.util.Map<String,Object>> lineas, String token) {
        try {

            client.post().uri("/api/productos/stock").header("Authorization","Bearer "+token)
                .header("X-Internal-Key",clave).body(lineas).retrieve().toBodilessEntity();
        } catch(HttpClientErrorException.Conflict e){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Stock insuficiente");
        } catch(RestClientException e){
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"No se pudo descontar el stock");
        }
    }
    public CarritoDto.Producto obtener(Long id) {
        try {
            CarritoDto.Producto p=client.get().uri("/api/productos/{id}",id).retrieve().body(CarritoDto.Producto.class);
            if(p==null) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Respuesta vacia de productos");
            return p;
        } catch(HttpClientErrorException.NotFound e){
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Producto no disponible");
        } catch(RestClientException e){
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Servicio de productos no disponible");
        }
    }
}

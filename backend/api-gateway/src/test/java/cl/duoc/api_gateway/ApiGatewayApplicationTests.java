package cl.duoc.api_gateway;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ApiGatewayApplicationTests {
    private static HttpServer productos;
    @DynamicPropertySource
    static void destinoDePrueba(DynamicPropertyRegistry properties) throws Exception {
        productos = HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        productos.createContext("/api/productos", exchange -> {
            byte[] body="[{\"id\":2,\"nombre\":\"Taladro\"}]".getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type","application/json");
            exchange.sendResponseHeaders(200,body.length);
            try(var out=exchange.getResponseBody()){out.write(body);}
        });
        productos.start();
        properties.add("PRODUCTOS_URL",()->"http://127.0.0.1:"+productos.getAddress().getPort());
    }
    @AfterAll static void parar(){if(productos!=null) productos.stop(0);}
    @Autowired MockMvc mvc;
    @Test void gatewayReenviaCatalogo() throws Exception {
        mvc.perform(get("/api/productos")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].nombre").value("Taladro"));
    }
    @Test void preflightPermiteFrontendYCredenciales() throws Exception {
        mvc.perform(options("/api/productos").header("Origin","http://localhost:5173")
                .header("Access-Control-Request-Method","GET"))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin","http://localhost:5173"))
            .andExpect(header().string("Access-Control-Allow-Credentials","true"));
    }
}

package streamflix.controlador;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

/**
 * Entrega las páginas HTML, CSS, JS, imágenes y portadas de la carpeta web.
 * Todo sale del propio servidor: no depende de servicios externos.
 */
public class ArchivoControlador implements HttpHandler {

    private static final Path RAIZ = streamflix.util.Carpeta.ruta("1-codigo", "web");
    private static final Map<String, String> TIPOS = Map.of(
            "html", "text/html; charset=utf-8", "css", "text/css; charset=utf-8",
            "js", "text/javascript; charset=utf-8", "jpg", "image/jpeg", "png", "image/png",
            "svg", "image/svg+xml", "ico", "image/x-icon", "json", "application/json");

    @Override
    public void handle(HttpExchange ex) throws IOException {
        try {
            String ruta = ex.getRequestURI().getPath();
            if (ruta.equals("/")) ruta = "/entrada.html";
            Path archivo = RAIZ.resolve(ruta.substring(1)).normalize();
            if (!archivo.startsWith(RAIZ) || !Files.isRegularFile(archivo)) {
                byte[] b = paginaNoEncontrada(ruta).getBytes(StandardCharsets.UTF_8);
                ex.getResponseHeaders().set("Content-Type", "text/html; charset=utf-8");
                ex.sendResponseHeaders(404, b.length);
                try (OutputStream o = ex.getResponseBody()) { o.write(b); }
                return;
            }
            String nombre = archivo.getFileName().toString();
            String ext = nombre.substring(nombre.lastIndexOf('.') + 1).toLowerCase();
            byte[] b = Files.readAllBytes(archivo);
            ex.getResponseHeaders().set("Content-Type", TIPOS.getOrDefault(ext, "application/octet-stream"));
            ex.getResponseHeaders().set("Cache-Control", ext.equals("jpg") || ext.equals("png") ? "max-age=86400" : "no-cache");
            ex.sendResponseHeaders(200, b.length);
            try (OutputStream o = ex.getResponseBody()) { o.write(b); }
        } finally {
            ex.close();
        }
    }

    private String paginaNoEncontrada(String ruta) {
        return "<!doctype html><meta charset=utf-8><title>No encontrada</title>"
                + "<body style='font-family:sans-serif;background:#0a0a0a;color:#f2f2f2;text-align:center;padding:60px'>"
                + "<h1>Esta página no existe</h1><p>Se pidió: " + ruta.replace("<", "&lt;") + "</p>"
                + "<p><a style='color:#f5a524' href='/inicio.html'>Volver al inicio</a></p></body>";
    }
}

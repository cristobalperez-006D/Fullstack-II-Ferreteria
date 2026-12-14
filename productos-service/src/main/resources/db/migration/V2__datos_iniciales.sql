INSERT IGNORE INTO productos (id,categoria,nombre,descripcion,detalle,imagen,precio,stock,destacado,activo) VALUES
 (1,'Manuales','Martillo de Carpintero 16oz','Mango de fibra de vidrio, cabeza forjada.','Martillo de carpintero con cabeza de acero forjado y mango de fibra de vidrio que absorbe el impacto. Incluye uña curva para extraer clavos.','/api/productos/imagenes/martillo.jpg',6990,25,b'0',b'1'),
 (2,'Eléctricas','Taladro Percutor 650W','Mandril de 13mm y maletín incluido.','Función percutor, mandril de 13mm de ajuste manual, incluye maletín plástico y 3 brocas.','/api/productos/imagenes/taladro.jpg',34990,12,b'1',b'1'),
 (3,'Pinturas','Pintura Látex Interior 1 Galón','Lavable, bajo olor, rinde hasta 40 m2.','Pintura látex para interiores de acabado mate, lavable y de bajo olor. Ideal para muros y cielos.','/api/productos/imagenes/pintura.jpg',18990,40,b'0',b'1'),
 (4,'Fijaciones','Set Tornillos Autoperforantes','100 unidades, cabeza Phillips.','Set de 100 tornillos autoperforantes con cabeza Phillips, para fijar planchas metálicas y volcanita.','/api/productos/imagenes/tornillos.jpg',4490,80,b'0',b'1'),
 (5,'Escaleras','Escalera Tijera Aluminio','6 peldaños, hasta 120 kg.','Escalera tijera de aluminio con 6 peldaños antideslizantes y tope de seguridad. Se pliega para guardarla.','/api/productos/imagenes/escalera.jpg',42990,8,b'1',b'1'),
 (6,'Seguridad','Guantes de Seguridad Anticorte','Nivel de corte 5, palma antideslizante.','Guantes de seguridad con protección anticorte nivel 5 y palma recubierta antideslizante, para trabajar con herramientas.','/api/productos/imagenes/guantes.jpg',5990,60,b'1',b'1');
INSERT IGNORE INTO producto_fichas (producto_id,orden,nombre,valor) VALUES
 (1,0,'Peso de la cabeza','16 oz (454 g)'),(1,1,'Material del mango','Fibra de vidrio con grip de goma'),(1,2,'Garantía','6 meses'),
 (2,0,'Potencia','650 W'),(2,1,'Mandril','13 mm, ajuste manual'),(2,2,'Incluye','Maletín plástico y 3 brocas'),(2,3,'Garantía','12 meses'),
 (3,0,'Contenido','1 galón (3,78 L)'),(3,1,'Rendimiento','Hasta 40 m² por mano'),(3,2,'Secado','2 horas al tacto'),
 (4,0,'Cantidad','100 unidades'),(4,1,'Cabeza','Phillips'),(4,2,'Acabado','Zincado'),
 (5,0,'Peldaños','6'),(5,1,'Carga máxima','120 kg'),(5,2,'Material','Aluminio'),
 (6,0,'Nivel de corte','5'),(6,1,'Palma','Recubierta, antideslizante'),(6,2,'Tallas','M, L y XL');

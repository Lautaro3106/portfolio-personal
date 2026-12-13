# LP · Portfolio V2

La portada presenta a Lautaro y permite evaluar su trabajo, abrir cada caso y contactarlo. De Kimi Antonelli, GRIDO1 y Lando Norris tomamos el ritmo entre gráfica de pista y fotografía de producto. El ángulo y la silueta del LP original guían los cortes.

## Paleta y recorrido

| Tramo | Color | Composición |
| --- | --- | --- |
| Inicio | Negro #050505 y Volt #D4FF00 | Nombre a la izquierda y monograma con volumen |
| Sobre mí | Hielo #E1E5E7 y negro | Título un 25 % menor, plano técnico LP, presentación, formación UTN y especialidades enlazadas |
| Mauti | Negro y plata #DCE2EB | Reflejo de chapa detrás de la interfaz |
| Cipolat | Grafito #202125 y rojo #FF493E | Diagonales de pista y orden invertido en escritorio |
| Automatización | Azul #031931 y esmeralda #39EDAB | Retícula de datos y captura |
| Stack | Grafito y Volt | Índice técnico con dos modos de consulta |
| Contacto | Volt y negro | Hablemos abre el correo. Una escala técnica acompaña los contornos, el CV y los enlaces destacados |
| Pie | Negro y Volt | Ubicación, copyright y regreso al inicio |

## Composición

Unbounded da forma al nombre y a los títulos. Inter sostiene la lectura y los controles. El cuerpo se alinea a la izquierda. Cada proyecto extiende su paleta al fondo de la escena para diferenciar los casos sin perder el margen común.

```
Escritorio                       Móvil
Nombre          LP               LP
Rol y acciones                   Nombre y acciones
Sobre mí        Presentación     Sobre mí y plano LP
Plano LP        Perfil y áreas   Perfil, áreas y formación UTN
Captura         Mauti            Captura y caso
Cipolat         Captura          Captura y caso
Captura         Automatización   Captura y caso
Stack           Índice           Stack e índice
Hablemos                    ↗    Hablemos ↗
Ubicación · ©               ↑    Ubicación · © ↑
```

## Transiciones y roadmap

1. **Movimiento actual.** Inicio y perfil se fijan bajo la cabecera al terminar su lectura. La capa interior retrocede hasta el 90 % y se oscurece hasta el 55 %. En móvil conserva el tamaño. Una máscara diagonal abre el hielo y una banda de celdas da paso a Proyectos. El mismo campo de curvas recorre las dos superficies. El movimiento reducido devuelve las secciones al flujo normal.
2. **Continuidad.** La diagonal de Cipolat cruza las capas de Mauti. Una máscara angular cambia el rojo por el azul de Automatización. Un frente de puntos y trazos conecta el esmeralda con el Volt del Stack. El Volt se expande sobre el grafito y se repliega sobre el pie. En móvil cada caso conserva su lugar en la columna y la máscara sigue su entrada en pantalla.
3. **Cierre implementado.** El Volt se abre desde Stack. El título, la escala técnica y los enlaces se revelan con el scroll. Dos planos se repliegan sobre el pie negro. El puntero atrae los iconos sin desplazar las áreas de clic. Con movimiento reducido, el contenido queda visible y estático.
4. **Casos individuales implementados.** Las tres rutas comparten una apertura con interfaces en profundidad, un bloque editorial, un esquema de tecnologías por función y una galería ampliable. La plata, las diagonales rojas y los trazos esmeralda anticipan cada caso en la navegación circular. El ticker y el resorte de portada coordinan las máscaras con el desplazamiento nativo. Con movimiento reducido se muestra la composición completa.
5. **Carga y movimiento.** El Hero muestra `public/brand/lp-rest.webp`, exportado del lienzo WebGL en reposo a 850 × 1000. Regenerarlo si cambian la cámara, el material o la geometría. El primer movimiento de puntero, toque o desplazamiento activa Three.js cuando el Hero está visible y el movimiento está habilitado. Las capturas y el mapa se preparan al acercarse a la pantalla. Las posiciones estables se recalculan al cambiar el tamaño del contenido.
6. **SEO.** Se mantiene la generación de HTML por ruta con metadatos y contenido alternativo. Evaluar prerenderizado con hidratación si la indexación del contenido completo en JavaScript presenta problemas.
7. **Próxima revisión.** Medir el coste de la primera interacción WebGL en dispositivos reales y validar el cierre en pantallas táctiles con altura reducida.

### Desplazamiento

El ticker compartido se activa a demanda. Cada resorte integra pasos de 1 ms hasta 64 ms por cuadro, con tensión 190 y fricción 26. Las máscaras combinan el avance directo con la respuesta del resorte para mantener la posición al invertir el sentido. El lienzo limita su frecuencia durante el movimiento.

Se mantiene el desplazamiento nativo para conservar el comportamiento del teclado, las anclas y el gesto táctil. Lenis agregaría interpolación de rueda antes del resorte visual. Su incorporación queda pendiente de que una prueba con rueda física justifique esa segunda interpolación.

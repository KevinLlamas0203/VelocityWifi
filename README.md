# Velocity Wifi — sitio web

Sitio estático (HTML, CSS y JavaScript sin dependencias) de Velocity Wifi: internet inalámbrico y fibra óptica.

## Estructura

```
.
├── index.html                  Página principal (planes, cobertura, instalación, solicitud, FAQ…)
├── pagos.html                  Métodos de pago
├── *.html                      Páginas legales y regulatorias (cada una muestra su PDF)
├── favicon.ico                 Ícono por defecto del navegador
├── site.webmanifest            Manifiesto web (nombre, colores, íconos)
├── docs/                       Documentos PDF (avisos, códigos, título de concesión…)
└── assets/
    ├── css/site.css            Hoja de estilos única
    ├── js/site.js              Interacciones: menú, buscador de cobertura, asistente de plan,
    │                           formulario de solicitud por WhatsApp y animaciones
    ├── img/                    Imágenes optimizadas (.webp) que usa el sitio
    │   └── originales/         Archivos fuente en alta resolución (no se cargan en el sitio)
    └── favicon/                Íconos para pestañas, Android e iOS
```

## Notas

- Las URLs de las páginas `.html` no cambian; los PDF ahora viven en `docs/` con nombres sin espacios ni acentos.
- Los formularios no usan servidor: arman un mensaje y lo abren en WhatsApp.
- Las animaciones respetan la preferencia del sistema "reducir movimiento".

## Créditos

- Íconos: [Phosphor Icons](https://phosphoricons.com) — licencia MIT, © Phosphor Icons.
- Tipografía: [Archivo](https://fonts.google.com/specimen/Archivo) — SIL Open Font License.

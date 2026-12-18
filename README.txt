NESAS — Negocios Estructurales S.A.S. (Sitio Web Completo)
=========================================================

CÓMO ABRIR Y EJECUTAR:
1. Descomprime la carpeta PaginaWebNesas-v3.
2. Haz doble clic en el archivo index.html.
   Se abrirá directamente en tu navegador (Chrome, Edge, Firefox) sin instalar nada.

ESTRUCTURA DE ARCHIVOS:
- index.html             : Estructura completa (Hero, Cifras, Flip Cards, Servicios, Línea de tiempo, FAQ, Contacto y Marca de agua NESAS 2026).
- css/styles.css         : Estilos en modo claro (grisáceo con morado y lila) y modo oscuro (negros/azules mate y metalizados con rosado fuerte).
- js/main.js             : Interactividad (tema claro/oscuro, contadores, giro 3D táctil, tabs y modal de servicios, acordeón FAQ, copiar correo, mapa y validación en tiempo real).
- img/logo-nesas.svg     : Logo para modo claro (listo para reemplazar por tu archivo PNG/JPG oficial).
- img/logo-nesas-dark.svg: Logo para modo oscuro.

PERSONALIZACIÓN RÁPIDA:
1. Logo oficial de NESAS:
   Guarda tu imagen oficial en img/logo-nesas.png y cambia src="img/logo-nesas.svg" y src="img/logo-nesas-dark.svg" en index.html por src="img/logo-nesas.png".
2. Número de WhatsApp:
   En index.html busca "573000000000" y reemplázalo por el número real con indicativo de Colombia (57).
3. Correo institucional:
   Si cambia, edita data-email y el texto dentro del botón #copyEmailBtn en index.html.
4. Contadores animados:
   En la sección #quienes-somos puedes ajustar los atributos data-target, data-prefix y data-suffix con tus cifras oficiales.
5. Envío real del formulario:
   Actualmente el formulario muestra una confirmación en el navegador. Para recibir los mensajes en el correo del administrador sin Node.js, puedes conectarlo a un servicio gratuito como Formspree o Web3Forms.

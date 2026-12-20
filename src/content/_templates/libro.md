---
# Copiar a src/content/books/<slug>.md — el nombre del archivo es la URL.
# Los campos sin comentario "opcional" son obligatorios: si falta uno, el build
# falla nombrando el archivo y el campo.

title: "Título del libro"
author: "Nombre del autor"
summary: "Una línea. Es lo que se lee en los listados y lo que va al feed."
publishedAt: 2026-08-12

rating: 4 # opcional, 1 a 5
tags: ["historia", "biología"] # opcional; los acentos y mayúsculas se normalizan solos, y un tag sin letras ni números falla el build
draft: false # opcional, default false; en true no sale en ningún lado

# Citas del libro. Opcional.
# La marcada featured va grande entre el título y el cuerpo; el resto queda en
# una sección al final. Todas aparecen además en /quotes/.
quotes:
  - text: "La frase que abre la entrada."
    page: "cap. 2" # opcional
    featured: true # opcional, una sola por entrada
  - text: "Otra frase, esta va al final."
    page: "cap. 5"
  - text: "Una frase de otra persona citada dentro del libro."
    source: "Otro autor" # opcional; por defecto se atribuye al author de arriba
  - text: "Una frase de autor desconocido."
    source: null # se muestra como "Desconocido"
  - text: "Una frase que queda solo en esta entrada."
    publish: false # opcional, default true; en false no sale en /quotes/

# Fuentes al final de la entrada. Opcional. Solo title es obligatorio.
references:
  - title: "Título de la obra"
    author: "Autor" # opcional
    year: "2011" # opcional
    url: "https://ejemplo.com" # opcional, vuelve el título un link
    note: "Por qué la incluyo." # opcional
---

El resumen en markdown. Los `##` arman la jerarquía de la entrada.

## Una sección

Texto normal. Una afirmación que necesita matiz.[^1]

[^1]: La nota al pie. Se numera y enlaza sola.

> Una cita en bloque dentro del cuerpo.
>
> <cite>Autor, Obra</cite>

## Otra sección

El `<cite>` es opcional y le agrega el guión solo.

<!--
Imágenes: locales, junto al .md. Para una con carpeta propia usa
src/content/books/<slug>/index.md y guarda la imagen al lado:

![Texto alternativo obligatorio](./portada.png)

Astro las optimiza solas. No uses URLs externas.
-->

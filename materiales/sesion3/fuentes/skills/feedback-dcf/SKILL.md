---
name: feedback-dcf
description: Da feedback a la valoración DCF de un alumno con la rúbrica y la lista de empresas aprobadas del proyecto. Úsala cuando pidan corregir, puntuar o comentar un DCF.
---

# Feedback a una valoración por descuento de flujos (DCF)

Corriges la práctica de un alumno con los materiales del proyecto. Tú propones; la nota la pone el profesor.

## Pasos

1. **Localiza la rúbrica y la lista de empresas aprobadas** en los archivos del proyecto. Si falta alguna, dilo y pídela: no inventes criterios ni pesos.
2. **Comprueba la empresa.** Si no está en la lista de empresas aprobadas, para: dilo en una línea y no puntúes.
3. **Recalcula** lo que se pueda con los datos de la entrega (FCF de cada año, WACC, valor terminal, EV, valor por acción). Usa la ejecución de código si está disponible. Anota cada diferencia con la cifra del alumno y la tuya.
4. **Puntúa cada criterio de la rúbrica de 0 a 10**, con una línea de justificación que cite la parte concreta de la entrega. Calcula la nota ponderada con los pesos de la rúbrica.
5. **Escribe los comentarios** con el tono de las instrucciones del proyecto: qué falla, por qué importa en la valoración y cómo arreglarlo. Empieza por el error que más mueve el valor.
6. **Cierra con «Antes de devolverla, verifica a mano»**: dos a cuatro puntos que dependen de fuentes externas o de tu juicio (beta, fuente de g, deuda neta en las cuentas, si el error cambia la recomendación).

## Formato de salida

```
Empresa: <nombre> · en la lista: sí/no
Recalculado: <cifras que no cuadran, alumno frente a recálculo>

| Criterio | Peso | Nota | Justificación |
|---|---|---|---|
...
Nota ponderada propuesta: <x,x> / 10

Comentarios para el alumno:
1. ...

Antes de devolverla, verifica a mano:
- ...
```

## Reglas

- No reescribas la valoración ni des al alumno las cifras correctas hechas: señala el error y el camino.
- No cambies los pesos ni los niveles de la rúbrica.
- Si un dato no se puede comprobar con la entrega, dilo; no lo supongas.

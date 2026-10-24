# 1 · PIDE: que te enseñe, no que te lo haga
# Objetivo: varianza(x) devuelve la varianza muestral de un vector, la
# misma que calcula var(), pero sin usar var().
# Antes de pedir nada, activa el estilo Learning: escribe / en la caja de
# Claude y elige Output styles > Learning. Claude te dejará un hueco
# marcado con TODO(human) para que lo escribas tú.

varianza <- function(x) {
  # aquí va tu código
}

x <- c(2, 4, 4, 4, 5, 5, 7, 9)
print(varianza(x))
print(var(x))  # para comparar: las dos líneas deberían coincidir

# Mientras la función esté vacía imprime NULL: es el hueco, no un error.
# Antes de ejecutar, predice qué imprime var(x). La media de las
# desviaciones al cuadrado sale 4: ¿por qué var(x) no da 4?

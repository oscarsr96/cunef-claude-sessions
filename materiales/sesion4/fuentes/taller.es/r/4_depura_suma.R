# 4 · TEST: reprodúcelo antes de tocarlo
# suma(x) debería devolver la suma de los elementos de x.
# No da ningún error, pero no devuelve lo que debe: búscalo con método.

suma <- function(x) {
  total <- 0
  for (i in 0:length(x)) {
    total <- total + x[i]
  }
  total
}

print(suma(c(3, 5, 2)))  # esperado: 10

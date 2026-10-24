# 5 · VERIFICA: seguro no es correcto
# Spec: media(x) se usará con las notas de un acta, que trae números
# del 0 al 10 y NA para quien no se presentó.
# No preguntes "¿está bien?": haz que se rebata.

media <- function(x) {
  total <- 0
  for (i in 1:length(x)) {
    total <- total + x[i]
  }
  total / length(x)
}

print(media(c(4, 6)))  # 5

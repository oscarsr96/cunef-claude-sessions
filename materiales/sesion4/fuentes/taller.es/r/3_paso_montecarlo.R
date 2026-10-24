# 3 · PASO: de la spec al programa, un paso cada vez
# Spec: estimar pi con el método de Montecarlo.
#   - Lanza n puntos al azar en el cuadrado de lado 1 (x e y entre 0 y 1).
#   - Cuenta los que caen dentro del cuarto de círculo: x^2 + y^2 <= 1.
#   - Estimación: pi es aproximadamente 4 * (puntos dentro) / n.
#   - Semilla fija: set.seed(42), para que salga siempre lo mismo.
#   - Gráfico: guarda montecarlo.png con los puntos de dentro y los de
#     fuera en dos colores, con los gráficos base de R (png() y plot()),
#     sin instalar paquetes. Sin abrir ventanas.
#   - Caso límite: con n = 0 no puede dividir entre cero.
# Pasos:
#   1) generar los puntos e imprimir los tres primeros;
#   2) estimar pi con n = 1000 y con n = 100000;
#   3) el gráfico.

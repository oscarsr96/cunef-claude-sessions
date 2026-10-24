# 3 · STEP: from spec to program, one step at a time
# Spec: estimate pi with the Monte Carlo method.
#   - Throw n random points into the unit square (x and y between 0 and 1).
#   - Count the ones inside the quarter circle: x^2 + y^2 <= 1.
#   - Estimate: pi is roughly 4 * (points inside) / n.
#   - Fixed seed: set.seed(42), so it always gives the same result.
#   - Chart: save montecarlo.png with the points inside and outside in
#     two colours, using base R graphics (png() and plot()), with no
#     packages to install. Don't open any window.
#   - Edge case: with n = 0 it must not divide by zero.
# Steps:
#   1) generate the points and print the first three;
#   2) estimate pi with n = 1000 and with n = 100000;
#   3) the chart.

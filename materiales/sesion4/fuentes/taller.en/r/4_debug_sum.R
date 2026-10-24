# 4 · TEST: reproduce it before you touch it
# total_of(x) should return the sum of the elements of x.
# It gives no error at all, but it doesn't return what it should: hunt it
# down with method.

total_of <- function(x) {
  total <- 0
  for (i in 0:length(x)) {
    total <- total + x[i]
  }
  total
}

print(total_of(c(3, 5, 2)))  # expected: 10

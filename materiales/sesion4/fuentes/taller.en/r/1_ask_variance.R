# 1 · ASK: make it teach you, not do it for you
# Goal: variance(x) returns the sample variance of a vector, the same
# one var() computes, but without using var().
# Before asking anything, switch on the Learning style: type / in
# Claude's box and choose Output styles > Learning. Claude will leave a
# gap marked TODO(human) for you to write.

variance <- function(x) {
  # your code goes here
}

x <- c(2, 4, 4, 4, 5, 5, 7, 9)
print(variance(x))
print(var(x))  # to compare: both lines should match

# While the function is empty it prints NULL: that's the gap, not an error.
# Before running it, predict what var(x) prints. The mean of the squared
# deviations is 4: why doesn't var(x) give 4?

# Workshop · Claude as a tutor in VS Code

Project for session 4, "Learn to code with AI" (CUNEF Universidad). There are five files per language, one per move: ASK, READ, STEP, TEST and VERIFY. They live in `python/` (Computer Engineering examples) and `r/` (Mathematical Engineering examples). The programs are small on purpose, and some come with planted bugs for you to find.

`CLAUDE.md` holds the instructions Claude reads when you open this folder: it asks Claude to act as a tutor (explain before writing, make one change at a time, ask you to predict the output). Open it and change it as you like.

## Before the session (15 minutes)

1. **VS Code** 1.98 or later (code.visualstudio.com).
2. **The Claude extension**: in VS Code press `Ctrl+Shift+X` (macOS: `Cmd+Shift+X`), search for "Claude Code", the one by Anthropic, and install it.
3. **Python 3** (python.org). Check in a terminal that `python --version` answers (on macOS, `python3 --version`). For the chart in block 3: `python -m pip install matplotlib` (on macOS, `python3 -m pip install matplotlib`). If on Windows `python` opens the Microsoft Store or isn't found, search Start for "Manage app execution aliases" and turn on the Python ones.
4. **R**, optional, only for the `r/` folder (cran.r-project.org). If on Windows `Rscript --version` doesn't answer in the terminal, that's fine: `CLAUDE.md` tells Claude where to find it.
5. Unzip this file. In VS Code: File > Open Folder > `claude-vscode-workshop`. When it asks whether you trust the authors, say yes (the extension doesn't work in Restricted Mode).
6. Open any file and click the Claude icon (the spark) at the top right of the editor: it only appears with a file open. Sign in with your CUNEF Claude account: authorisation happens in the browser.
7. Below the prompt box there is the **mode indicator**. Choose **Manual**: Claude then shows you every change as a diff and asks permission before editing files or running programs. New conversations remember this choice. When it asks for permission, accept with **Yes**; never pick the option that says *auto mode*, because it takes you out of Manual.

Something doesn't answer? Ask Claude in the panel itself, for example: "Help me check that Python is installed correctly".

No VS Code? You can follow the demo in claude.ai: paste the file's content below the prompt. What belongs to VS Code (the selection, Plan mode, rewind, the `TODO(human)`) you'll only see on the lecturer's screen.

## How to use each block

Open the block's file: Claude sees the file you have open and the lines you select. Copy the prompt and read every diff before accepting it. To undo, hover over a message and click the rewind button.

### 1 · ASK · `python/1_ask_prime.py` or `r/1_ask_variance.R`

First, type `/` in Claude's box and choose Output styles > **Learning**.

> I'm learning to code and I want to write the function in this file myself. Don't hand it to me: explain the idea in three steps and leave the key part to me. When I've written it, run the file and tell me whether I got it right and why.

- **What you'll see:** the explanation and a gap marked `TODO(human)` in the file. Claude stops and waits for you to write it.
- **Right result:** Python prints `1 False`, `2 True`, `9 False`, `13 True`, `21 False`, `29 True`. In R, `variance(x)` gives `4.571429`, the same as `var(x)`: it is the sample variance, which divides by n - 1. If you get 4, you divided by n.
- **Typical failure:** it writes the whole function. Check the style is Learning or tell it "delete that and leave the gap to me".
- **Done when** you wrote the code yourself and can explain why 1 and 9 aren't prime.

### 2 · READ · `python/2_read_grades.py` or `r/2_read_grades.R`

First go back to the normal style: `/` > Output styles > **Default** (the Learning style stays saved in the project). Write your prediction in the file's comments and select the lines you don't understand.

> I'm a beginner. Don't tell me what it prints yet: my prediction is in the file's comments. Explain the selected lines one by one with no jargon; if you use a technical term, define it in one sentence. Then run the file and compare the output with my prediction.

- **Real output:** Python prints `[10, 5]` and `2`. R prints `[1] 10  5`, `[1] 2` and `[1] "B" "F" "A" "C" "A" "F"`.
- **Typical failure:** it gives you the output before you predict, or uses jargon without defining it ("slicing", "vectorisation"). Ask for the one-sentence definition.
- **Done when** you can explain why `sum(grades < 5)` counts the fails, or what `[::-1]` does.

### 3 · STEP · `python/3_step_montecarlo.py` or `r/3_step_montecarlo.R`

Switch the mode indicator to **Plan** (or type `/plan`). The plan opens as a document you can comment on before approving it. Approve it with **Yes, manually approve edits** (review each change by hand), not with the *auto mode* option: with that one, Claude would write and run step 1 without showing you the diff.

> Read the spec in this file. Before writing any code, propose a three-step plan, one per step in the spec. Once I approve it, do ONLY step 1, run it and tell me which lines you added.

Then: "Now ONLY step 2". And at the end: "Now ONLY step 3, and tell me where the chart was saved".

- **What you'll see:** a small diff at each step and an estimate of pi that gets closer to 3.14 as n grows. The chart `montecarlo.png` appears in the folder and you can open it in VS Code itself.
- **Typical failure:** it writes all three steps at once. Reject the diff and repeat "ONLY step 1".
- **Done when** you saw every line of the file arrive in a diff and know what it does.

### 4 · TEST · `python/4_debug_search.py` or `r/4_debug_sum.R`

> This file doesn't return what's expected (it's in the comment). Don't fix it yet. First run it to reproduce the bug and explain the cause to me. Then propose the smallest possible fix, one line.

- **Reproduction:** Python prints `2 -> -1` and `38 -> -1`, even though both numbers are in the list. R prints `numeric(0)` instead of 10, with no error.
- **Cause and fix:** in Python, `while low < high` leaves the loop when a single candidate is left, without checking it (that's why 8 and 16 would fail too): the fix is `while low <= high`. In R, indices start at 1; `x[0]` is an empty vector and `total + x[0]` leaves `total` empty for good: the fix is `for (i in seq_along(x))`.
- **Try the rewind:** hover over your first message of the block, click rewind and choose **Rewind code to here**: you're back to the broken code. Now try your own fix.
- **Typical failure:** it fixes it without running it first, or rewrites the whole function. Reject the diff.
- **Done when** the four searches give what's expected (or R gives 10) and you can state the cause in one sentence.

### 5 · VERIFY · `python/5_verify_average.py` or `r/5_verify_average.R`

> Don't tell me whether it's right. List the inputs that could break this function, keeping in mind the spec in the comment. Add those tests at the end of the file, run it and show me the output. Don't fix anything yet.

- **What it should find:** in Python, the empty list (`ZeroDivisionError: division by zero`) and the "NS" (`TypeError`). In R, the empty vector returns `numeric(0)` with no error, because `1:length(x)` walks through 1 and 0, and one `NA` turns everything into `NA`.
- **The decision is yours:** the spec doesn't say what to do with students who didn't sit the exam. Do you leave them out of the average or stop with a clear error? Decide, then ask for the smallest fix that solves it. Run the file again: the same tests tell you whether it passes now.
- **Typical failure:** it says it's fine, or fixes it without showing you the output. Make it run the tests.
- **Done when** you saw every case fail with your own eyes and then pass with the fix.

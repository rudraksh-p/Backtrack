# BackTrack

**Find the gap. Fix the foundation. Move forward.**

BackTrack does not just solve the maths problem you are stuck on. It finds the missing earlier skill that made you get stuck, helps you repair it, and brings you back to solve that same problem yourself.

It is free, needs no login and no AI key, and works offline after the first visit. It runs in English and Hindi.

It follows the CBSE 2026-27 syllabus (2027 exams) for Classes 6 to 12, and two first-year KIIT courses: Calculus and Differential Equations (MA11009) and Linear Algebra and Fourier Analysis, LAFA (MA11011).

## Why it matters

- In rural India, 45.8% of Class 8 children could do the ASER basic arithmetic task (division) in 2024. In 2018 it was 44.1%. ([Ministry of Education summary of ASER 2024](https://dsel.education.gov.in/sites/default/files/update/PIB2099725.pdf))
- Almost 90% of rural 14 to 16 year olds have a smartphone at home. (same source)

Many students carry an old gap into a new chapter, and the phone to help them is already in the house.

## What happens in one journey

1. **Your problem.** Type `x/3 + 1/2 = 5/6` or `eigenvalues of [[4,1],[2,3]]`, or pick a chapter or a weak skill.
2. **Find the gap.** A few short checks. Each answer decides the next question. The app shows its reasoning.
3. **Fix it.** A short lesson: an interactive picture, a worked example, a common mistake, practice together.
4. **Check.** Three right answers with at most one wrong. If it does not work, a different explanation, then one level deeper.
5. **Back to your problem.** On your own first. Hints only when you ask.
6. **A new one.** A similar problem, to see that the skill travels.

## Run it

Double-click `index.html`. That is all. Nothing to install.

To test installing and offline use, serve the folder:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Put it online for free (GitHub Pages)

1. Create a GitHub repository and upload everything in this folder.
2. Open Settings, then Pages. Choose "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Open the link GitHub shows after a minute or two. On a phone, use the browser menu and choose "Add to Home screen".

When you change any file later, also change `VERSION` in `sw.js`. Otherwise phones keep the old copy.

## How the code is organised

| File | What it does |
|---|---|
| `js/math.js` | Exact fractions, reading typed maths, checking answers |
| `js/graph.js` | The knowledge map: 81 skills and what each one stands on |
| `js/syllabus.js` | CBSE and KIIT chapters, and the skills ready for each |
| `js/items.js`, `items-school.js`, `items-college.js` | Question makers and the list of known mistakes |
| `js/problems.js`, `problems-more.js` | Reads the student's own problem and picks the topic |
| `js/engine.js` | **The diagnostic engine.** Start here to understand BackTrack |
| `js/lessons.js`, `lessons-more.js` | Lesson text in English and Hindi |
| `js/widgets.js`, `widgets-more.js` | Interactive pictures |
| `js/sim.js` | Pretend students for testing and demos |
| `js/store.js` | Saves progress on the device |
| `js/ui.js`, `js/app.js` | Screens and buttons |

To add a skill: one entry in `graph.js`, one question maker, one lesson, and its name under a chapter in `syllabus.js`. The engine needs no change.

## Test it

```
node tests/run.js                 # maths, problem reader, engine
python3 tests/verify_sympy.py     # re-solves the questions with SymPy (pip install sympy)
python3 tests/browser.py          # plays full journeys in Chrome (pip install playwright)
python3 tests/buttons.py          # presses the less common buttons
```

Results when this version was built:

| Check | Result |
|---|---|
| Logic checks | 275,643 passed, 0 failed |
| Questions re-solved with SymPy | 24,163 from all 81 skills, with 0 mismatches |
| Seven pretend students, 20 runs each | planted gaps found every time |
| Browser journeys | 14 of 14 completed |

Pretend students with one planted gap each, 4,450 per row, on 22 topics from Class 7 to college:

| Slips and guesses | Exact gap found | One step away on the map | Average questions |
|---|---|---|---|
| 0% and 0% | 100% | 0% | 8.2 |
| 5% and 5% | 81% | 9% | 8.3 |
| 10% and 10% | 64% | 15% | 8.3 |
| 15% and 20% | 42% | 22% | 8.1 |

The gap is harder to find when the topic is deep: a college topic can stand on more than 35 earlier skills.

**These are computer simulations, not real students.** They follow the same map the engine uses, so real accuracy may be lower. BackTrack has not been tested with learners yet. The plan for that is in `docs/DESIGN.md`.

## What works now, and what does not

**Works now**
- 81 linked skills with lessons, from multiplication facts to Fourier series
- Typed problems: equations, pairs of equations, quadratics, fractions, exponents, percentages, logs, mean and median, AP and GP, distance, limits, derivatives (with product, quotient and chain rules), common integrals, determinants, eigenvalues of 2 × 2 matrices, rank, simple differential equations, Laplace transforms, partial derivatives
- Tracing back through many levels, with reasons shown
- Return to the original problem, hints, transfer problem
- Progress map, before and after, revision after 2, 7, 21 and 60 days
- English and Hindi, light and dark, offline use, a report to copy for a teacher

**Chapters with skills ready**

| Syllabus | Ready | Not in this version yet |
|---|---|---|
| Class 6 | 3 of 10 | Patterns in Mathematics; Lines and Angles; Number Play; Data Handling and Presentation; Perimeter and Area; Playing with Constructions; Symmetry |
| Class 7 | 9 of 15 | Large Numbers Around Us; A Peek Beyond the Point; Number Play; Geometric Twins; Decimals: Multiplication and Division; Constructions and Tilings |
| Class 8 | 8 of 14 | A Story of Numbers; Quadrilaterals; Number Play; Exploring Some Geometric Themes; Algebra Play; Area |
| Class 9 | 9 of 15 | Number System; Euclid’s Geometry; Triangles: Congruence; Quadrilaterals; Circles; Surface Area and Volume |
| Class 10 | 13 of 15 | Circles; Surface Areas and Volumes |
| Class 11 | 9 of 14 | Linear Inequalities; Binomial Theorem; Conic Sections; Introduction to 3D Geometry; Statistics |
| Class 12 | 9 of 13 | Relations and Functions; Inverse Trigonometric Functions; Three-dimensional Geometry; Linear Programming |
| College: Calculus and Differential Equations | 10 of 13 | Euler–Cauchy equations; Power series method; Unit step function, convolution |
| College: Linear Algebra and Fourier Analysis (LAFA) | 9 of 14 | Gauss–Jacobi and Gauss–Seidel methods; Linear transformations; Quadratic and Hermitian forms; Numerical differentiation; Fourier integral and transform |

A chapter counts as ready when its key ideas are there. **It does not mean every topic in the chapter is covered.**

**Not yet**
- The chapters in the last column above
- Word problems, photos of problems, proofs and constructions
- Answers with square roots, such as x² − 2 = 0 or sin 45°
- A class view for teachers
- AI-written explanations. The app uses no AI while running.

**Needs a human check before a pilot**
- The Hindi text, by a fluent speaker
- The chapter lists, class labels and skill links, by a maths teacher. The lists for Classes 6 to 9 came partly from websites that are not CBSE or NCERT
- The slip and guess values in `engine.js`. They are sensible starting values, not measured from data.

## Syllabus sources

- [CBSE Mathematics, Classes 11 and 12, 2026-27](https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Maths_SecP2_2026-27.pdf)
- [CBSE Mathematics, Class 10, 2026-27](https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Maths_SecP1X_2026-27.pdf)
- [KIIT B.Tech syllabus, September 2026](https://cse.kiit.ac.in/wp-content/uploads/2026/09/Syllabus_BTech_IT_24_09_2026.pdf)

## Privacy

No name, number, email or login. Progress stays in the browser on that device, and "Delete my data" removes it.

## Credits

Built by Rudraksh Paitandi with help from Claude (Anthropic) for code and content.
Fonts: Rajdhani and Hind by Indian Type Foundry, SIL Open Font License (see `fonts/`).

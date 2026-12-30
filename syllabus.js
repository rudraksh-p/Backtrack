/* ============================================================================
   syllabus.js  -  The full chapter list, and which BackTrack skills sit in it.

   Sources (read in December 2026)
     Class 6-8    NCERT Ganita Prakash, 2026-27 reprint
     Class 9      CBSE Mathematics 2026-27 with NCERT Ganita Manjari
     Class 10     CBSE Mathematics (041), Secondary, 2026-27
     Class 11-12  CBSE Mathematics (041), 2026-27
     College      KIIT School of Computer Engineering syllabus, 24 Sept 2026:
                  MA11009 Calculus and Differential Equations
                  MA11011 Linear Algebra and Fourier Analysis (LAFA)

   A chapter with skills is PARTLY covered: its key ideas, not every topic.
   A chapter with [] is not in this version, and the app says so.
   Marks are the theory marks CBSE gives the whole unit.
   ========================================================================== */
(function (BT) {
  'use strict';
  const T = (en, hi) => ({ en, hi: hi || en });
  const C = (en, hi, skills) => ({ name: T(en, hi), skills: skills || [] });
  const N = (en, skills) => ({ name: T(en), skills: skills || [] });        // book titles stay as printed
  const U = (name, marks, ch) => ({ name, marks, ch });

  const SYL = [
    { id: '6', name: T('Class 6', 'कक्षा 6'), book: 'NCERT Ganita Prakash', units: [U(null, 0, [
      N('1. Patterns in Mathematics'), N('2. Lines and Angles'), N('3. Number Play'), N('4. Data Handling and Presentation'), N('5. Prime Time', ['lcm']),
      N('6. Perimeter and Area'), N('7. Fractions', ['frac_equiv', 'frac_add']), N('8. Playing with Constructions'), N('9. Symmetry'), N('10. The Other Side of Zero', ['int_add'])])] },
    { id: '7', name: T('Class 7', 'कक्षा 7'), book: 'NCERT Ganita Prakash, Parts I and II', units: [U(null, 0, [
      N('1. Large Numbers Around Us'), N('2. Arithmetic Expressions', ['order_ops']), N('3. A Peek Beyond the Point'), N('4. Expressions using Letter-Numbers', ['substitute', 'like_terms']),
      N('5. Parallel and Intersecting Lines', ['angles']), N('6. Number Play'), N('7. A Tale of Three Intersecting Lines', ['angles']), N('8. Working with Fractions', ['frac_mul']),
      N('9. Geometric Twins'), N('10. Integers: Multiplication and Division', ['int_mul']), N('11. Finding Common Ground', ['lcm']), N('12. Decimals: Multiplication and Division'),
      N('13. Connecting the Dots', ['mean_data']), N('14. Constructions and Tilings'), N('15. Finding the Unknown', ['eq_onestep', 'eq_twostep', 'eq_multi', 'eq_frac'])])] },
    { id: '8', name: T('Class 8', 'कक्षा 8'), book: 'NCERT Ganita Prakash, Parts I and II', units: [U(null, 0, [
      N('1. A Square and A Cube', ['exp_basic']), N('2. Power Play', ['exp_basic', 'exp_laws', 'exp_neg']), N('3. A Story of Numbers'), N('4. Quadrilaterals'), N('5. Number Play'),
      N('6. We Distribute, Yet Things Multiply', ['distribute']), N('7. Proportional Reasoning-1', ['ratio']), N('8. Fractions in Disguise', ['percent']), N('9. The Baudhayana-Pythagoras Theorem', ['pythag']),
      N('10. Proportional Reasoning-2', ['ratio']), N('11. Exploring Some Geometric Themes'), N('12. Tales by Dots and Lines', ['mean_data']), N('13. Algebra Play'), N('14. Area')])] },
    { id: '9', name: T('Class 9', 'कक्षा 9'), book: 'CBSE 2026-27, NCERT Ganita Manjari', units: [
      U(T('Number System', 'संख्या पद्धति'), 7, [C('Number System', 'संख्या पद्धति')]),
      U(T('Algebra', 'बीजगणित'), 20, [C('Introduction to Polynomials', 'बहुपदों का परिचय', ['slope', 'line_eq']), C('Sequences and Progressions', 'अनुक्रम और श्रेढ़ी', ['progressions']), C('Exploring Algebraic Identities', 'बीजीय सर्वसमिकाएँ', ['distribute', 'factorise', 'alg_simplify']), C('Linear Equations in Two Variables', 'दो चरों वाले रैखिक समीकरण', ['lin_pair'])]),
      U(T('Coordinate Geometry', 'निर्देशांक ज्यामिति'), 4, [C('Coordinate Geometry', 'निर्देशांक ज्यामिति', ['graph_read', 'coord_dist'])]),
      U(T('Geometry', 'ज्यामिति'), 25, [C('Euclid’s Geometry', 'यूक्लिड की ज्यामिति'), C('Lines and Angles', 'रेखाएँ और कोण', ['angles']), C('Triangles: Congruence', 'त्रिभुज: सर्वांगसमता'), C('Quadrilaterals', 'चतुर्भुज'), C('Circles', 'वृत्त')]),
      U(T('Mensuration', 'क्षेत्रमिति'), 14, [C('Area and Perimeter', 'क्षेत्रफल और परिमाप', ['circle_area']), C('Surface Area and Volume', 'पृष्ठीय क्षेत्रफल और आयतन')]),
      U(T('Statistics and Probability', 'सांख्यिकी और प्रायिकता'), 10, [C('Statistics', 'सांख्यिकी', ['mean_data']), C('Introduction to Probability', 'प्रायिकता का परिचय', ['prob_basic'])])] },
    { id: '10', name: T('Class 10', 'कक्षा 10'), book: 'CBSE 2026-27', units: [
      U(T('Number Systems', 'संख्या पद्धति'), 6, [C('Real Numbers', 'वास्तविक संख्याएँ', ['lcm'])]),
      U(T('Algebra', 'बीजगणित'), 20, [C('Polynomials', 'बहुपद', ['factorise', 'quad_eq']), C('Pair of Linear Equations in Two Variables', 'दो चरों वाले रैखिक समीकरण युग्म', ['lin_pair']), C('Quadratic Equations', 'द्विघात समीकरण', ['quad_eq', 'quad_formula']), C('Arithmetic Progressions', 'समांतर श्रेढ़ी', ['progressions'])]),
      U(T('Coordinate Geometry', 'निर्देशांक ज्यामिति'), 6, [C('Coordinate Geometry', 'निर्देशांक ज्यामिति', ['coord_dist'])]),
      U(T('Geometry', 'ज्यामिति'), 15, [C('Triangles', 'त्रिभुज', ['similar']), C('Circles', 'वृत्त')]),
      U(T('Trigonometry', 'त्रिकोणमिति'), 12, [C('Introduction to Trigonometry', 'त्रिकोणमिति का परिचय', ['trig_ratio']), C('Trigonometric Identities', 'त्रिकोणमितीय सर्वसमिकाएँ', ['trig_identity']), C('Heights and Distances', 'ऊँचाई और दूरी', ['trig_ratio'])]),
      U(T('Mensuration', 'क्षेत्रमिति'), 10, [C('Areas Related to Circles', 'वृत्त से संबंधित क्षेत्रफल', ['circle_area']), C('Surface Areas and Volumes', 'पृष्ठीय क्षेत्रफल और आयतन')]),
      U(T('Statistics and Probability', 'सांख्यिकी और प्रायिकता'), 11, [C('Statistics', 'सांख्यिकी', ['mean_data']), C('Probability', 'प्रायिकता', ['prob_basic'])])] },
    { id: '11', name: T('Class 11', 'कक्षा 11'), book: 'CBSE 2026-27, code 041', units: [
      U(T('Sets and Functions', 'समुच्चय और फलन'), 23, [C('Sets', 'समुच्चय', ['sets']), C('Relations and Functions', 'संबंध और फलन', ['functions', 'logs']), C('Trigonometric Functions', 'त्रिकोणमितीय फलन', ['unit_circle'])]),
      U(T('Algebra', 'बीजगणित'), 25, [C('Complex Numbers and Quadratic Equations', 'सम्मिश्र संख्याएँ और द्विघात समीकरण', ['complex', 'quad_formula']), C('Linear Inequalities', 'रैखिक असमिकाएँ'), C('Permutations and Combinations', 'क्रमचय और संचय', ['perm_comb']), C('Binomial Theorem', 'द्विपद प्रमेय'), C('Sequences and Series', 'अनुक्रम और श्रेणी', ['progressions'])]),
      U(T('Coordinate Geometry', 'निर्देशांक ज्यामिति'), 12, [C('Straight Lines', 'सरल रेखाएँ', ['slope', 'line_eq']), C('Conic Sections', 'शंकु परिच्छेद'), C('Introduction to 3D Geometry', 'त्रिविमीय ज्यामिति का परिचय')]),
      U(T('Calculus', 'कलन'), 8, [C('Limits and Derivatives', 'सीमा और अवकलज', ['limits', 'deriv_idea', 'power_rule', 'deriv_poly', 'deriv_trans', 'product_rule'])]),
      U(T('Statistics and Probability', 'सांख्यिकी और प्रायिकता'), 12, [C('Statistics', 'सांख्यिकी'), C('Probability', 'प्रायिकता', ['prob_basic'])])] },
    { id: '12', name: T('Class 12', 'कक्षा 12'), book: 'CBSE 2026-27, code 041', units: [
      U(T('Relations and Functions', 'संबंध और फलन'), 8, [C('Relations and Functions', 'संबंध और फलन'), C('Inverse Trigonometric Functions', 'प्रतिलोम त्रिकोणमितीय फलन')]),
      U(T('Algebra', 'बीजगणित'), 10, [C('Matrices', 'आव्यूह', ['matrix_ops']), C('Determinants', 'सारणिक', ['determinant', 'mat_inverse'])]),
      U(T('Calculus', 'कलन'), 35, [C('Continuity and Differentiability', 'सांतत्य और अवकलनीयता', ['chain_rule', 'deriv_trans']), C('Applications of Derivatives', 'अवकलज के अनुप्रयोग', ['deriv_app']), C('Integrals', 'समाकलन', ['integ_basic', 'integ_sub', 'integ_parts', 'partial_frac', 'integ_def']), C('Applications of Integrals', 'समाकलनों के अनुप्रयोग', ['integ_def']), C('Differential Equations', 'अवकल समीकरण', ['de_sep', 'de_linear'])]),
      U(T('Vectors and 3D Geometry', 'सदिश और त्रिविमीय ज्यामिति'), 14, [C('Vectors', 'सदिश', ['vectors']), C('Three-dimensional Geometry', 'त्रिविमीय ज्यामिति')]),
      U(T('Linear Programming', 'रैखिक प्रोग्रामन'), 5, [C('Linear Programming', 'रैखिक प्रोग्रामन')]),
      U(T('Probability', 'प्रायिकता'), 8, [C('Probability', 'प्रायिकता', ['cond_prob'])])] },
    { id: 'cde', name: T('College: Calculus and Differential Equations', 'कॉलेज: कलन और अवकल समीकरण'), short: T('Calculus and DE', 'कलन और अवकल समीकरण'), book: 'KIIT MA11009', units: [
      U(T('Unit I: Calculus', 'इकाई I: कलन'), 0, [C('Functions of several variables', 'कई चरों के फलन', ['partial']), C('Taylor series', 'टेलर श्रेणी', ['taylor']), C('Maxima, minima and Lagrange’s multipliers', 'उच्चिष्ठ, निम्निष्ठ और लैग्रांज गुणक', ['deriv_app', 'extrema2'])]),
      U(T('Unit II: First-order ODEs', 'इकाई II: प्रथम कोटि के समीकरण'), 0, [C('Separable equations and modelling', 'चर पृथक्करण और मॉडलिंग', ['de_sep']), C('Exact equations and integrating factors', 'यथार्थ समीकरण और समाकलन गुणक', ['de_exact']), C('Linear and Bernoulli equations', 'रैखिक और बर्नूली समीकरण', ['de_linear'])]),
      U(T('Unit III: Second-order linear ODEs', 'इकाई III: द्वितीय कोटि के रैखिक समीकरण'), 0, [C('Constant coefficients', 'अचर गुणांक', ['de_second']), C('Euler–Cauchy equations', 'ऑयलर–कॉशी समीकरण'), C('Undetermined coefficients and variation of parameters', 'अनिर्धारित गुणांक और प्राचल विचरण', ['de_particular']), C('Power series method', 'घात श्रेणी विधि')]),
      U(T('Unit IV: Laplace transform', 'इकाई IV: लाप्लास रूपांतर'), 0, [C('Transforms and first shifting theorem', 'रूपांतर और पहला स्थानांतरण प्रमेय', ['laplace']), C('Inverse transforms', 'व्युत्क्रम रूपांतर', ['laplace_inv', 'partial_frac']), C('Unit step function, convolution', 'इकाई सोपान फलन, संवलन')])] },
    { id: 'lafa', name: T('College: Linear Algebra and Fourier Analysis (LAFA)', 'कॉलेज: रैखिक बीजगणित और फूरिये विश्लेषण (LAFA)'), short: T('LAFA', 'LAFA'), book: 'KIIT MA11011', units: [
      U(T('Unit I: Vector spaces and linear systems', 'इकाई I: सदिश समष्टि और रैखिक निकाय'), 0, [C('Linear systems, rank and consistency', 'रैखिक निकाय, कोटि और संगतता', ['row_reduce', 'mat_inverse']), C('Vector spaces, basis and dimension', 'सदिश समष्टि, आधार और विमा', ['lin_indep']), C('Gauss–Jacobi and Gauss–Seidel methods', 'गाउस–जैकोबी और गाउस–साइडल विधि'), C('Linear transformations', 'रैखिक रूपांतरण')]),
      U(T('Unit II: Eigenvalues and eigenvectors', 'इकाई II: आइगेनमान और आइगेनसदिश'), 0, [C('Eigenvalues and eigenvectors', 'आइगेनमान और आइगेनसदिश', ['eigen', 'eigvec']), C('Diagonalisation', 'विकर्णीकरण', ['eigvec']), C('Quadratic and Hermitian forms', 'द्विघाती और हर्मिटी रूप')]),
      U(T('Unit III: Numerical methods', 'इकाई III: संख्यात्मक विधियाँ'), 0, [C('Solving nonlinear equations', 'अरैखिक समीकरणों का हल', ['newton']), C('Interpolation', 'अंतर्वेशन', ['interp']), C('Numerical integration', 'संख्यात्मक समाकलन', ['num_integ']), C('Euler and Runge–Kutta methods', 'ऑयलर और रुंगे–कुट्टा विधियाँ', ['euler_step']), C('Numerical differentiation', 'संख्यात्मक अवकलन')]),
      U(T('Unit IV: Fourier series and transform', 'इकाई IV: फूरिये श्रेणी और रूपांतर'), 0, [C('Fourier series, even and odd functions', 'फूरिये श्रेणी, सम और विषम फलन', ['fourier']), C('Fourier integral and transform', 'फूरिये समाकल और रूपांतर')])] }
  ];

  const chapters = c => c.units.reduce((a, u) => a.concat(u.ch), []);
  const covered = c => chapters(c).filter(x => x.skills.length).length;
  // The chapter where a skill is mainly taught, e.g. "Power Play".
  function home(skill) {
    const cls = BT.graph.SKILLS[skill].cls;
    for (const s of SYL) { if (cls === 13 ? isNaN(s.id) : +s.id === cls) { const c = chapters(s).find(x => x.skills.includes(skill)); if (c) return { cls: s, ch: c }; } }
    return null;
  }
  BT.syllabus = { SYL, chapters, covered, home };
})(globalThis.BT = globalThis.BT || {});

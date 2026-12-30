/* ============================================================================
   graph.js  -  The knowledge map: which skill stands on which.

   To add a topic: add one entry to SKILLS here, a question maker in items.js
   and a lesson in lessons.js. Nothing else needs to change.

   needs: [ [skillId, reason in English, reason in Hindi], ... ]
          written in the order we would check them.
   cls:   the class where CBSE 2026-27 books mainly teach it (see syllabus.js).
          4 means primary school. 13 means first-year college.
   ========================================================================== */
(function (BT) {
  'use strict';
  const T = (en, hi) => ({ en, hi });

  const AREAS = {
    arith: T('Fractions and arithmetic', 'भिन्न और अंकगणित'),
    alg:   T('Algebra and equations', 'बीजगणित और समीकरण'),
    exp:   T('Exponents and simplifying', 'घातांक और सरलीकरण'),
    fun:   T('Functions and graphs', 'फलन और ग्राफ़'),
    geo:   T('Geometry and trigonometry', 'ज्यामिति और त्रिकोणमिति'),
    data:  T('Sets, counting and chance', 'समुच्चय, गणना और प्रायिकता'),
    der:   T('Differentiation', 'अवकलन'),
    int:   T('Integration and differential equations', 'समाकलन और अवकल समीकरण'),
    lin:   T('Matrices, vectors and linear algebra', 'आव्यूह, सदिश और रैखिक बीजगणित'),
    num:   T('Numerical methods and Fourier series', 'संख्यात्मक विधियाँ और फूरिये श्रेणी')
  };

  const S = {};
  function skill(id, area, cls, name, needs) { S[id] = { id, area, cls, name, needs: needs.map(n => ({ id: n[0], why: T(n[1], n[2]) })) }; }

  /* ----- Fractions and arithmetic ----- */
  skill('mult', 'arith', 4, T('Multiplication facts', 'पहाड़े'), []);
  skill('int_add', 'arith', 6, T('Adding and subtracting integers', 'पूर्णांकों का जोड़-घटाव'), []);
  skill('int_mul', 'arith', 7, T('Multiplying with signs', 'चिह्नों के साथ गुणा'), [
    ['mult', 'The size of the answer comes from your tables; only the sign is new.', 'उत्तर का मान पहाड़ों से आता है; नया सिर्फ़ चिह्न है।']]);
  skill('lcm', 'arith', 6, T('Common multiples (LCM)', 'लघुत्तम समापवर्त्य (LCM)'), [
    ['mult', 'Multiples are just the numbers in a table.', 'गुणज यानी पहाड़े में आने वाली संख्याएँ।']]);
  skill('order_ops', 'arith', 7, T('Order of operations', 'संक्रियाओं का क्रम (BODMAS)'), [
    ['mult', 'Every step inside a long calculation is a small table fact.', 'लंबी गणना का हर चरण एक छोटा पहाड़ा ही है।'],
    ['int_add', 'Results along the way can go below zero.', 'बीच के उत्तर शून्य से नीचे भी जा सकते हैं।']]);
  skill('frac_equiv', 'arith', 6, T('Equivalent fractions', 'तुल्य भिन्न'), [
    ['mult', 'You multiply the top and bottom by the same number.', 'अंश और हर को एक ही संख्या से गुणा करना होता है।']]);
  skill('frac_add', 'arith', 6, T('Adding and subtracting unlike fractions', 'असमान हर वाली भिन्नों का जोड़-घटाव'), [
    ['lcm', 'Both fractions need the same denominator, and the LCM gives you one.', 'दोनों भिन्नों का हर एक जैसा होना चाहिए, और वह LCM से मिलता है।'],
    ['frac_equiv', 'You must rewrite each fraction without changing its value.', 'हर भिन्न को उसका मान बदले बिना दोबारा लिखना होता है।']]);
  skill('frac_mul', 'arith', 7, T('Multiplying and dividing fractions', 'भिन्नों का गुणा और भाग'), [
    ['mult', 'Tops multiply tops and bottoms multiply bottoms.', 'अंश से अंश और हर से हर का गुणा होता है।'],
    ['frac_equiv', 'You need it to write the answer in its simplest form.', 'उत्तर को सरलतम रूप में लिखने के लिए यह चाहिए।']]);

  /* ----- Algebra and equations ----- */
  skill('like_terms', 'alg', 7, T('Combining like terms', 'समान पदों को जोड़ना'), [
    ['int_add', 'The numbers in front of the letters are added as integers.', 'अक्षरों के आगे की संख्याएँ पूर्णांकों की तरह जुड़ती हैं।']]);
  skill('distribute', 'alg', 8, T('Opening brackets', 'कोष्ठक खोलना'), [
    ['int_mul', 'A minus sign outside changes every sign inside.', 'बाहर का ऋण चिह्न अंदर के हर चिह्न को बदल देता है।'],
    ['like_terms', 'After opening the brackets you collect matching terms.', 'कोष्ठक खोलने के बाद समान पद जोड़ने होते हैं।']]);
  skill('eq_onestep', 'alg', 7, T('One-step equations', 'एक चरण वाले समीकरण'), [
    ['int_add', 'You undo adding by subtracting, sometimes past zero.', 'जोड़ को घटाकर हटाते हैं, कभी-कभी शून्य के पार भी।'],
    ['mult', 'You undo multiplying by dividing, which is a table fact backwards.', 'गुणा को भाग से हटाते हैं, यानी पहाड़ा उल्टा पढ़ना।']]);
  skill('eq_twostep', 'alg', 7, T('Two-step equations', 'दो चरण वाले समीकरण'), [
    ['eq_onestep', 'A two-step equation is two one-step equations in a row.', 'दो चरण का समीकरण यानी एक के बाद एक, एक चरण वाले दो समीकरण।']]);
  skill('eq_multi', 'alg', 7, T('Equations with brackets or x on both sides', 'कोष्ठक या दोनों ओर x वाले समीकरण'), [
    ['eq_twostep', 'After tidying, a two-step equation is left.', 'सरल करने के बाद दो चरण का समीकरण ही बचता है।'],
    ['distribute', 'Brackets have to be opened first.', 'पहले कोष्ठक खोलने पड़ते हैं।'],
    ['like_terms', 'The x terms from both sides must be collected.', 'दोनों ओर के x वाले पद इकट्ठे करने होते हैं।']]);
  skill('eq_frac', 'alg', 7, T('Linear equations with fractions', 'भिन्न वाले रैखिक समीकरण'), [
    ['eq_twostep', 'The steps are the same as in any equation: undo, then undo again.', 'चरण वही हैं जो हर समीकरण में होते हैं: एक-एक करके हटाना।'],
    ['frac_add', 'To move a fraction across, you add or subtract unlike fractions.', 'भिन्न को दूसरी ओर ले जाने के लिए असमान भिन्नों को जोड़ना या घटाना पड़ता है।'],
    ['frac_mul', 'At the end you multiply or divide by a fraction to free x.', 'अंत में x को अकेला करने के लिए भिन्न से गुणा या भाग करते हैं।']]);
  skill('factorise', 'alg', 9, T('Factorising quadratics', 'द्विघात का गुणनखंडन'), [
    ['distribute', 'Factorising is opening brackets, run backwards.', 'गुणनखंडन यानी कोष्ठक खोलने की उल्टी प्रक्रिया।'],
    ['int_mul', 'You look for two numbers by their product, signs included.', 'गुणनफल से दो संख्याएँ ढूँढनी होती हैं, चिह्नों के साथ।'],
    ['int_add', 'The same two numbers must also give the right sum.', 'उन्हीं दो संख्याओं का योग भी सही होना चाहिए।']]);
  skill('quad_eq', 'alg', 10, T('Quadratic equations by factorising', 'गुणनखंडन से द्विघात समीकरण'), [
    ['factorise', 'The quadratic must first be split into two brackets.', 'पहले द्विघात को दो कोष्ठकों में तोड़ना होता है।'],
    ['eq_onestep', 'Each bracket then gives a one-step equation.', 'फिर हर कोष्ठक से एक चरण का समीकरण मिलता है।']]);

  /* ----- Exponents and simplifying ----- */
  skill('exp_basic', 'exp', 8, T('What a power means', 'घात का अर्थ'), [
    ['mult', 'A power is repeated multiplication.', 'घात यानी बार-बार गुणा।']]);
  skill('exp_laws', 'exp', 8, T('Laws of exponents', 'घातांक के नियम'), [
    ['exp_basic', 'Every law comes from counting how many times a number is multiplied.', 'हर नियम यह गिनने से बनता है कि संख्या कितनी बार गुणा हुई।'],
    ['int_add', 'Powers are added and subtracted.', 'घातांक जोड़े और घटाए जाते हैं।']]);
  skill('exp_neg', 'exp', 8, T('Zero and negative powers', 'शून्य और ऋण घातांक'), [
    ['exp_laws', 'Negative powers appear when you divide by a bigger power.', 'बड़ी घात से भाग देने पर ऋण घातांक आते हैं।'],
    ['frac_mul', 'A negative power is a fraction: one over the number.', 'ऋण घात एक भिन्न है: 1 बटा वह संख्या।']]);
  skill('alg_simplify', 'exp', 9, T('Simplifying algebraic fractions', 'बीजीय भिन्नों का सरलीकरण'), [
    ['factorise', 'You can only cancel factors, so you factorise first.', 'केवल गुणनखंड ही कटते हैं, इसलिए पहले गुणनखंड करते हैं।'],
    ['frac_equiv', 'Cancelling is dividing the top and bottom by the same thing.', 'काटना यानी अंश और हर को एक ही चीज़ से भाग देना।'],
    ['exp_laws', 'Powers of x cancel by subtracting.', 'x की घातें घटाकर कटती हैं।']]);

  /* ----- Functions and graphs ----- */
  skill('substitute', 'fun', 7, T('Putting a number in place of x', 'x की जगह संख्या रखना'), [
    ['order_ops', 'After replacing x you must calculate in the right order.', 'x की जगह संख्या रखने के बाद सही क्रम में गणना करनी होती है।'],
    ['int_mul', 'x is often negative, and signs decide the answer.', 'x अक्सर ऋणात्मक होता है और चिह्न से उत्तर बदल जाता है।'],
    ['exp_basic', 'You need to know what $x^2$ asks you to do.', '$x^2$ क्या करने को कह रहा है, यह जानना ज़रूरी है।']]);
  skill('functions', 'fun', 11, T('Functions, f(x)', 'फलन, f(x)'), [
    ['substitute', 'f(3) simply means: put 3 in place of x.', 'f(3) का मतलब है: x की जगह 3 रखो।'],
    ['distribute', 'f(x + 1) puts a whole bracket in place of x.', 'f(x + 1) में x की जगह पूरा कोष्ठक आता है।']]);
  skill('graph_read', 'fun', 9, T('Reading points on a graph', 'ग्राफ़ पर बिंदु पढ़ना'), [
    ['int_add', 'The axes are two number lines, with negatives.', 'अक्ष असल में दो संख्या रेखाएँ हैं, ऋण संख्याओं सहित।']]);
  skill('slope', 'fun', 9, T('Slope of a line', 'रेखा का ढाल (slope)'), [
    ['graph_read', 'You need two points before you can measure steepness.', 'ढाल नापने से पहले दो बिंदु पढ़ने होते हैं।'],
    ['int_add', 'Rise and run are differences, often with negatives.', 'चढ़ाव और दूरी अंतर हैं, अक्सर ऋण संख्याओं के साथ।'],
    ['frac_equiv', 'Slope is a fraction, rise over run, in simplest form.', 'ढाल एक भिन्न है: चढ़ाव बटा दूरी, सरलतम रूप में।']]);

  /* ----- Introductory differentiation ----- */
  skill('limits', 'der', 11, T('Limits', 'सीमा (limit)'), [
    ['functions', 'A limit asks what f(x) is heading towards.', 'सीमा पूछती है कि f(x) किस मान की ओर जा रहा है।'],
    ['alg_simplify', 'When you get 0/0, simplifying shows the real value.', '0/0 आने पर सरल करने से असली मान दिखता है।']]);
  skill('deriv_idea', 'der', 11, T('Derivative as slope of a curve', 'अवकलज यानी वक्र का ढाल'), [
    ['slope', 'The derivative is the slope of the line touching the curve.', 'अवकलज उस रेखा का ढाल है जो वक्र को छूती है।'],
    ['graph_read', 'You read the curve and the touching line from a graph.', 'वक्र और स्पर्श रेखा को ग्राफ़ से पढ़ना होता है।'],
    ['limits', 'The slope at one point is a limit of slopes between two points.', 'एक बिंदु पर ढाल, दो बिंदुओं के बीच के ढालों की सीमा है।']]);
  skill('power_rule', 'der', 11, T('Power rule', 'घात नियम (power rule)'), [
    ['deriv_idea', 'The rule is a shortcut for finding a slope.', 'यह नियम ढाल निकालने का छोटा रास्ता है।'],
    ['exp_laws', 'The rule brings the power down and lowers it by one.', 'नियम में घात नीचे आती है और एक कम हो जाती है।'],
    ['int_mul', 'The old power multiplies the number in front.', 'पुरानी घात आगे की संख्या से गुणा होती है।']]);
  skill('deriv_poly', 'der', 11, T('Differentiating expressions', 'व्यंजकों का अवकलन'), [
    ['power_rule', 'You use the power rule on every term.', 'हर पद पर घात नियम लगता है।'],
    ['exp_neg', 'Terms like $1/x^2$ must be written as $x^{-2}$ first.', '$1/x^2$ जैसे पद पहले $x^{-2}$ के रूप में लिखने पड़ते हैं।'],
    ['like_terms', 'The results are added and tidied up.', 'मिले हुए पदों को जोड़कर सरल करते हैं।']]);

  /* =====  Added for the CBSE 2026-27 syllabus and first-year college.
     Class 13 means first-year college.                                 ===== */
  skill('percent', 'arith', 8, T('Percentages', 'प्रतिशत'), [
    ['frac_mul', 'A percentage of something is a fraction times it.', 'किसी का प्रतिशत यानी भिन्न गुणा वह संख्या।'],
    ['frac_equiv', '20% is $20/100$, which is $1/5$.', '20% यानी $20/100$, जो $1/5$ है।']]);
  skill('ratio', 'arith', 8, T('Ratio and proportion', 'अनुपात और समानुपात'), [
    ['frac_equiv', 'Equal ratios work exactly like equal fractions.', 'बराबर अनुपात ठीक तुल्य भिन्नों की तरह चलते हैं।'],
    ['mult', 'You scale both sides by the same table fact.', 'दोनों को एक ही पहाड़े से बढ़ाते हैं।']]);

  /* ----- Geometry and trigonometry ----- */
  skill('angles', 'geo', 7, T('Angles in lines and triangles', 'रेखाओं और त्रिभुजों के कोण'), [
    ['eq_twostep', 'An unknown angle is found with a small equation.', 'अज्ञात कोण एक छोटे समीकरण से मिलता है।'],
    ['int_add', 'You add the known angles and take them from 180.', 'ज्ञात कोण जोड़कर 180 में से घटाते हैं।']]);
  skill('pythag', 'geo', 8, T('Baudhayana–Pythagoras theorem', 'बौधायन–पाइथागोरस प्रमेय'), [
    ['exp_basic', 'The rule is about squares of the sides.', 'नियम भुजाओं के वर्गों का है।'],
    ['eq_onestep', 'To find a short side you undo an addition.', 'छोटी भुजा के लिए जोड़ को हटाना पड़ता है।']]);
  skill('coord_dist', 'geo', 9, T('Distance and midpoint', 'दूरी और मध्यबिंदु'), [
    ['pythag', 'The distance is the hypotenuse of a right triangle.', 'दूरी एक समकोण त्रिभुज का कर्ण है।'],
    ['graph_read', 'You start from the coordinates of two points.', 'शुरुआत दो बिंदुओं के निर्देशांकों से होती है।'],
    ['int_add', 'Gaps between coordinates often involve negatives.', 'निर्देशांकों के अंतर में अक्सर ऋण संख्याएँ आती हैं।']]);
  skill('circle_area', 'geo', 9, T('Circles: area, sector and arc', 'वृत्त: क्षेत्रफल, त्रिज्यखंड और चाप'), [
    ['frac_mul', 'A sector is a fraction of the whole circle.', 'त्रिज्यखंड पूरे वृत्त का एक भाग है।'],
    ['exp_basic', 'Area uses the square of the radius.', 'क्षेत्रफल में त्रिज्या का वर्ग आता है।']]);
  skill('similar', 'geo', 10, T('Similar triangles', 'समरूप त्रिभुज'), [
    ['ratio', 'Matching sides are in the same ratio.', 'संगत भुजाओं का अनुपात समान होता है।'],
    ['eq_onestep', 'The missing side comes from a one-step equation.', 'छूटी भुजा एक चरण के समीकरण से मिलती है।']]);
  skill('trig_ratio', 'geo', 10, T('Trigonometric ratios', 'त्रिकोणमितीय अनुपात'), [
    ['similar', 'sin, cos and tan stay the same because the triangles are similar.', 'sin, cos, tan इसलिए नहीं बदलते क्योंकि त्रिभुज समरूप हैं।'],
    ['pythag', 'It gives you the third side when only two are known.', 'दो भुजाएँ पता हों तो तीसरी इसी से मिलती है।'],
    ['frac_equiv', 'Each ratio is a fraction in simplest form.', 'हर अनुपात सरलतम रूप में एक भिन्न है।']]);
  skill('trig_identity', 'geo', 10, T('Trigonometric identities and values', 'त्रिकोणमितीय सर्वसमिकाएँ और मान'), [
    ['trig_ratio', 'The identities link sin, cos and tan of one angle.', 'सर्वसमिकाएँ एक ही कोण के sin, cos, tan को जोड़ती हैं।'],
    ['pythag', '$sin^2 + cos^2 = 1$ is Pythagoras on a triangle with hypotenuse 1.', '$sin^2 + cos^2 = 1$ कर्ण 1 वाले त्रिभुज पर पाइथागोरस ही है।'],
    ['frac_add', 'Standard values are fractions that you add and subtract.', 'मानक मान भिन्न हैं, जिन्हें जोड़ना-घटाना होता है।']]);
  skill('unit_circle', 'geo', 11, T('Radians and the unit circle', 'रेडियन और इकाई वृत्त'), [
    ['trig_identity', 'Values in the first quarter are reused in all four.', 'पहले चतुर्थांश के मान चारों में काम आते हैं।'],
    ['graph_read', 'cos and sin are the x and y of a point on the circle.', 'cos और sin वृत्त के एक बिंदु के x और y हैं।'],
    ['frac_mul', 'Changing degrees to radians is multiplying by a fraction.', 'डिग्री से रेडियन बनाना भिन्न से गुणा है।']]);

  /* ----- More algebra ----- */
  skill('lin_pair', 'alg', 9, T('Pairs of linear equations', 'दो चरों वाले रैखिक समीकरण युग्म'), [
    ['eq_multi', 'After removing one letter, a one-letter equation is left.', 'एक अक्षर हटाने के बाद एक अक्षर वाला समीकरण बचता है।'],
    ['like_terms', 'Adding the equations means adding like terms.', 'समीकरण जोड़ना यानी समान पद जोड़ना।'],
    ['distribute', 'You often multiply a whole equation first.', 'अक्सर पहले पूरे समीकरण को गुणा करते हैं।']]);
  skill('progressions', 'alg', 9, T('Arithmetic and geometric progressions', 'समांतर और गुणोत्तर श्रेढ़ी'), [
    ['substitute', 'The nth term is a formula into which you put n.', 'nवाँ पद एक सूत्र है जिसमें n रखते हैं।'],
    ['exp_basic', 'A GP uses a power of the ratio.', 'GP में अनुपात की घात आती है।']]);
  skill('quad_formula', 'alg', 10, T('Quadratic formula and discriminant', 'द्विघात सूत्र और विविक्तकर'), [
    ['substitute', 'You put a, b and c into a long formula, signs included.', 'a, b, c को चिह्नों सहित एक लंबे सूत्र में रखते हैं।'],
    ['quad_eq', 'It answers the same question when factorising is hard.', 'गुणनखंड कठिन हो तो यही सवाल सूत्र से हल होता है।']]);
  skill('sets', 'data', 11, T('Sets: union and intersection', 'समुच्चय: सम्मिलन और सर्वनिष्ठ'), [
    ['eq_onestep', 'The counting rule becomes a one-step equation.', 'गिनती का नियम एक चरण का समीकरण बन जाता है।']]);
  skill('logs', 'exp', 11, T('Logarithms', 'लघुगणक'), [
    ['exp_laws', 'A log is a power, so its rules are the laws of exponents.', 'लघुगणक एक घात है, इसलिए उसके नियम घातांक के नियम ही हैं।'],
    ['eq_onestep', 'Equating powers leaves a small equation.', 'घातें बराबर करने पर छोटा समीकरण बचता है।']]);
  skill('complex', 'alg', 11, T('Complex numbers', 'सम्मिश्र संख्याएँ'), [
    ['distribute', 'You multiply them exactly like two brackets.', 'इनका गुणा ठीक दो कोष्ठकों की तरह होता है।'],
    ['pythag', 'The modulus is a distance on the plane.', 'मापांक तल पर एक दूरी है।']]);
  skill('line_eq', 'fun', 9, T('Equation of a line', 'रेखा का समीकरण'), [
    ['slope', 'y = mx + c starts with the slope m.', 'y = mx + c की शुरुआत ढाल m से होती है।'],
    ['substitute', 'You put a point in to find c.', 'c के लिए एक बिंदु का मान रखते हैं।'],
    ['eq_onestep', 'Finding c is a one-step equation.', 'c निकालना एक चरण का समीकरण है।']]);

  /* ----- Data and chance ----- */
  skill('mean_data', 'data', 7, T('Mean and median', 'माध्य और माध्यिका'), [
    ['order_ops', 'You add everything first and divide last.', 'पहले सब जोड़ते हैं, आख़िर में भाग देते हैं।']]);
  skill('prob_basic', 'data', 9, T('Probability', 'प्रायिकता'), [
    ['frac_equiv', 'A probability is a fraction in simplest form.', 'प्रायिकता सरलतम रूप में एक भिन्न है।'],
    ['frac_add', '"Not happening" is 1 minus a fraction.', '"न होना" यानी 1 घटा भिन्न।']]);
  skill('perm_comb', 'data', 11, T('Permutations and combinations', 'क्रमचय और संचय'), [
    ['mult', 'Choices at each step multiply.', 'हर कदम के विकल्प गुणा होते हैं।'],
    ['order_ops', 'Factorials have to be cancelled in the right order.', 'क्रमगुणित सही क्रम में काटने होते हैं।']]);
  skill('cond_prob', 'data', 12, T('Conditional probability and Bayes', 'सप्रतिबंध प्रायिकता और बेज़'), [
    ['prob_basic', 'It is ordinary probability inside a smaller whole.', 'यह छोटे "पूरे" के अंदर साधारण प्रायिकता है।'],
    ['frac_mul', 'You multiply and divide probabilities.', 'प्रायिकताओं का गुणा और भाग करते हैं।']]);

  /* ----- More differentiation ----- */
  skill('deriv_trans', 'der', 11, T('Derivatives of sin, cos, eˣ and ln x', 'sin, cos, eˣ और ln x के अवकलज'), [
    ['deriv_idea', 'Each rule describes the slope of that curve.', 'हर नियम उस वक्र का ढाल बताता है।'],
    ['unit_circle', 'sin and cos turn into each other as the angle moves.', 'कोण बदलने पर sin और cos एक-दूसरे में बदलते हैं।'],
    ['logs', 'ln x is the log to base e.', 'ln x, आधार e का लघुगणक है।']]);
  skill('product_rule', 'der', 11, T('Product and quotient rules', 'गुणनफल और भागफल नियम'), [
    ['deriv_trans', 'The factors are often $e^x$, sin x or cos x.', 'गुणनखंड अक्सर $e^x$, sin x या cos x होते हैं।'],
    ['deriv_poly', 'The other factor is usually a power of x.', 'दूसरा गुणनखंड आमतौर पर x की घात होता है।'],
    ['distribute', 'The result is tidied by opening brackets.', 'नतीजा कोष्ठक खोलकर सरल होता है।']]);
  skill('chain_rule', 'der', 12, T('Chain rule', 'शृंखला नियम'), [
    ['functions', 'You must see one function inside another.', 'एक फलन के अंदर दूसरा फलन पहचानना होता है।'],
    ['power_rule', 'The outside is often a power.', 'बाहर वाला अक्सर एक घात होता है।'],
    ['deriv_trans', 'Or the outside is sin, cos, e or ln.', 'या बाहर sin, cos, e या ln होता है।']]);
  skill('deriv_app', 'der', 12, T('Maxima and minima', 'उच्चिष्ठ और निम्निष्ठ'), [
    ['deriv_poly', 'You need the derivative first.', 'पहले अवकलज चाहिए।'],
    ['quad_eq', 'Then you find where it is 0.', 'फिर देखते हैं वह कहाँ 0 है।'],
    ['substitute', 'Putting x back gives the largest or smallest value.', 'x वापस रखने पर सबसे बड़ा या छोटा मान मिलता है।']]);

  /* ----- Matrices ----- */
  skill('matrix_ops', 'lin', 12, T('Matrix operations', 'आव्यूह की संक्रियाएँ'), [
    ['int_mul', 'Each entry is a sum of signed products.', 'हर संख्या चिह्न वाले गुणनफलों का योग है।'],
    ['int_add', 'Those products are then added.', 'फिर वे गुणनफल जोड़े जाते हैं।']]);
  skill('determinant', 'lin', 12, T('Determinants', 'सारणिक'), [
    ['int_mul', 'ad − bc is two signed products.', 'ad − bc चिह्न वाले दो गुणनफल हैं।'],
    ['int_add', 'Subtracting a negative product is the usual trap.', 'ऋण गुणनफल को घटाना ही आम जाल है।']]);
  skill('mat_inverse', 'lin', 12, T('Inverse of a matrix and solving systems', 'आव्यूह का प्रतिलोम और निकाय का हल'), [
    ['determinant', 'The inverse divides by the determinant.', 'प्रतिलोम में सारणिक से भाग होता है।'],
    ['matrix_ops', 'The solution is the inverse times the right side.', 'हल यानी प्रतिलोम गुणा दायाँ पक्ष।'],
    ['frac_mul', 'Entries of the inverse are fractions.', 'प्रतिलोम की संख्याएँ भिन्न होती हैं।']]);
  skill('vectors', 'lin', 12, T('Vectors and the dot product', 'सदिश और अदिश गुणनफल'), [
    ['coord_dist', 'The length of a vector is a distance.', 'सदिश का परिमाण एक दूरी है।'],
    ['int_mul', 'The dot product adds signed products.', 'अदिश गुणनफल चिह्न वाले गुणनफलों का योग है।']]);

  /* ----- Integration ----- */
  skill('integ_basic', 'int', 12, T('Basic integration', 'साधारण समाकलन'), [
    ['power_rule', 'Integration undoes the power rule.', 'समाकलन घात नियम को उल्टा करता है।'],
    ['deriv_trans', '∫ cos x is found by asking what differentiates to cos x.', '∫ cos x के लिए पूछो: किसका अवकलज cos x है?'],
    ['frac_mul', 'You divide by the new power.', 'नई घात से भाग देते हैं।'],
    ['exp_neg', '$1/x^2$ must be written as $x^{-2}$.', '$1/x^2$ को $x^{-2}$ लिखना होता है।']]);
  skill('integ_def', 'int', 12, T('Definite integrals and area', 'निश्चित समाकल और क्षेत्रफल'), [
    ['integ_basic', 'You need the integral before putting in the limits.', 'सीमाएँ रखने से पहले समाकल चाहिए।'],
    ['substitute', 'Then you put in two numbers and subtract.', 'फिर दो संख्याएँ रखकर घटाते हैं।'],
    ['frac_add', 'The two values are often unlike fractions.', 'दोनों मान अक्सर असमान भिन्न होते हैं।']]);
  skill('integ_sub', 'int', 12, T('Integration by substitution', 'प्रतिस्थापन से समाकलन'), [
    ['chain_rule', 'Substitution is the chain rule in reverse.', 'प्रतिस्थापन, शृंखला नियम का उल्टा है।'],
    ['integ_basic', 'After substituting, a basic integral is left.', 'प्रतिस्थापन के बाद साधारण समाकल बचता है।']]);
  skill('integ_parts', 'int', 12, T('Integration by parts', 'खंडशः समाकलन'), [
    ['product_rule', 'It comes from the product rule.', 'यह गुणनफल नियम से निकला है।'],
    ['integ_basic', 'The second integral has to be an easy one.', 'दूसरा समाकल आसान होना चाहिए।']]);
  skill('partial_frac', 'int', 12, T('Partial fractions', 'आंशिक भिन्न'), [
    ['alg_simplify', 'You are splitting one algebraic fraction into two.', 'एक बीजीय भिन्न को दो में तोड़ते हैं।'],
    ['eq_onestep', 'A good choice of x leaves a one-step equation.', 'सही x रखने पर एक चरण का समीकरण बचता है।'],
    ['substitute', 'You put a chosen x into both sides.', 'चुना हुआ x दोनों ओर रखते हैं।']]);
  skill('de_sep', 'int', 12, T('Separable differential equations', 'चर पृथक्करणीय अवकल समीकरण'), [
    ['integ_basic', 'Both sides are integrated.', 'दोनों ओर समाकलन होता है।'],
    ['logs', '∫ dy/y gives ln y, which you must undo.', '∫ dy/y से ln y मिलता है, जिसे हटाना होता है।'],
    ['chain_rule', 'You check the answer by differentiating it.', 'उत्तर को अवकलन करके जाँचते हैं।']]);
  skill('de_linear', 'int', 12, T('Linear first-order equations', 'प्रथम कोटि के रैखिक अवकल समीकरण'), [
    ['de_sep', 'The starting value is used in the same way.', 'शुरुआती मान का उपयोग वैसे ही होता है।'],
    ['product_rule', 'The integrating factor turns the left side into one product.', 'समाकलन गुणक बाएँ पक्ष को एक गुणनफल का अवकलज बना देता है।'],
    ['integ_sub', 'You integrate exponentials like $e^{3x}$.', '$e^{3x}$ जैसे पदों का समाकलन करना होता है।']]);

  /* ----- College: Calculus and Differential Equations (KIIT MA11009) ----- */
  skill('partial', 'der', 13, T('Partial derivatives', 'आंशिक अवकलज'), [
    ['deriv_poly', 'It is ordinary differentiation with the other letter held still.', 'यह साधारण अवकलन है, बस दूसरा अक्षर स्थिर रहता है।'],
    ['like_terms', 'You must see which terms contain which letter.', 'देखना होता है कि किस पद में कौन-सा अक्षर है।']]);
  skill('extrema2', 'der', 13, T('Maxima and minima in two variables, Lagrange', 'दो चरों में उच्चिष्ठ-निम्निष्ठ, लैग्रांज'), [
    ['partial', 'Both partial derivatives must be 0.', 'दोनों आंशिक अवकलज 0 होने चाहिए।'],
    ['lin_pair', 'That gives two equations in two unknowns.', 'इससे दो अज्ञात वाले दो समीकरण मिलते हैं।'],
    ['deriv_app', 'It extends the one-variable method.', 'यह एक चर वाली विधि का विस्तार है।']]);
  skill('taylor', 'der', 13, T('Taylor series', 'टेलर श्रेणी'), [
    ['chain_rule', 'You differentiate things like $e^{2x}$ again and again.', '$e^{2x}$ जैसे फलनों का बार-बार अवकलन करते हैं।'],
    ['deriv_trans', 'The common series are for $e^x$, sin and cos.', 'सामान्य श्रेणियाँ $e^x$, sin और cos की हैं।'],
    ['perm_comb', 'Every coefficient has a factorial below.', 'हर गुणांक के नीचे क्रमगुणित होता है।']]);
  skill('de_exact', 'int', 13, T('Exact differential equations', 'यथार्थ अवकल समीकरण'), [
    ['partial', 'The test compares two partial derivatives.', 'जाँच में दो आंशिक अवकलजों की तुलना होती है।'],
    ['integ_basic', 'The solution comes from integrating one part.', 'हल एक भाग के समाकलन से मिलता है।']]);
  skill('de_second', 'int', 13, T('Second-order linear equations', 'द्वितीय कोटि के रैखिक समीकरण'), [
    ['quad_eq', 'The auxiliary equation is a quadratic.', 'सहायक समीकरण एक द्विघात है।'],
    ['chain_rule', 'You differentiate $e^{mx}$ to use the starting values.', 'शुरुआती मान लगाने के लिए $e^{mx}$ का अवकलन करते हैं।'],
    ['complex', 'Imaginary roots give sine and cosine.', 'काल्पनिक मूलों से sin और cos मिलते हैं।'],
    ['lin_pair', 'Two starting values give a pair of equations.', 'दो शुरुआती मानों से समीकरण युग्म मिलता है।']]);
  skill('de_particular', 'int', 13, T('Undetermined coefficients', 'अनिर्धारित गुणांक विधि'), [
    ['de_second', 'You add this to the solution with right side 0.', 'इसे दाएँ पक्ष 0 वाले हल में जोड़ते हैं।'],
    ['like_terms', 'You match the same kind of term on both sides.', 'दोनों ओर एक जैसे पद मिलाते हैं।']]);
  skill('laplace', 'int', 13, T('Laplace transform', 'लाप्लास रूपांतर'), [
    ['integ_def', 'The transform is a definite integral.', 'रूपांतर एक निश्चित समाकल है।'],
    ['integ_parts', 'That is how the rule for $t^n$ is found.', '$t^n$ का नियम इसी से मिलता है।'],
    ['exp_neg', 'Answers are powers of s in the denominator.', 'उत्तर में s की घातें हर में होती हैं।']]);
  skill('laplace_inv', 'int', 13, T('Inverse Laplace transform', 'व्युत्क्रम लाप्लास रूपांतर'), [
    ['laplace', 'You read the same table backwards.', 'वही तालिका उल्टी पढ़ते हैं।'],
    ['partial_frac', 'Products in the denominator must be split first.', 'हर के गुणनफल को पहले तोड़ना होता है।']]);

  /* ----- College: Linear Algebra and Fourier Analysis (KIIT MA11011) ----- */
  skill('row_reduce', 'lin', 13, T('Rank and consistency', 'कोटि और संगतता'), [
    ['matrix_ops', 'You work on whole rows of a matrix.', 'आव्यूह की पूरी पंक्तियों पर काम करते हैं।'],
    ['lin_pair', 'Row reduction is elimination in tidy form.', 'पंक्ति संक्रिया, विलोपन विधि का व्यवस्थित रूप है।']]);
  skill('lin_indep', 'lin', 13, T('Linear independence, basis and dimension', 'रैखिक स्वतंत्रता, आधार और विमा'), [
    ['row_reduce', 'The rank counts how many vectors are really new.', 'कोटि गिनती है कि कितने सदिश सच में नए हैं।'],
    ['determinant', 'A zero determinant means the vectors are dependent.', 'सारणिक शून्य यानी सदिश आश्रित हैं।'],
    ['vectors', 'The objects here are vectors.', 'यहाँ बात सदिशों की है।']]);
  skill('eigen', 'lin', 13, T('Eigenvalues', 'आइगेनमान'), [
    ['determinant', 'You set a determinant equal to 0.', 'एक सारणिक को 0 के बराबर रखते हैं।'],
    ['quad_eq', 'For a 2 × 2 matrix that is a quadratic.', '2 × 2 आव्यूह में वह द्विघात बनता है।']]);
  skill('eigvec', 'lin', 13, T('Eigenvectors and diagonalisation', 'आइगेनसदिश और विकर्णीकरण'), [
    ['eigen', 'Each eigenvalue has its own direction.', 'हर आइगेनमान की अपनी दिशा होती है।'],
    ['matrix_ops', 'You multiply the matrix by an unknown vector.', 'आव्यूह को अज्ञात सदिश से गुणा करते हैं।'],
    ['eq_twostep', 'One row gives a two-step equation.', 'एक पंक्ति से दो चरण का समीकरण मिलता है।']]);
  skill('newton', 'num', 13, T('Finding roots: bisection and Newton–Raphson', 'मूल निकालना: द्विभाजन और न्यूटन–रैफ़्सन'), [
    ['deriv_poly', 'Newton’s method needs the slope at a point.', 'न्यूटन विधि में बिंदु पर ढाल चाहिए।'],
    ['substitute', 'You keep putting numbers into f.', 'f में बार-बार संख्याएँ रखते हैं।'],
    ['frac_add', 'The next guess is a number minus a fraction.', 'अगला अनुमान संख्या घटा भिन्न होता है।']]);
  skill('interp', 'num', 13, T('Interpolation', 'अंतर्वेशन'), [
    ['line_eq', 'With two points it is just a line.', 'दो बिंदुओं पर यह बस एक रेखा है।'],
    ['frac_add', 'Divided differences are fractions.', 'विभाजित अंतर भिन्न होते हैं।']]);
  skill('num_integ', 'num', 13, T('Trapezoidal and Simpson’s rules', 'समलंब और सिम्पसन नियम'), [
    ['integ_def', 'Both rules estimate a definite integral.', 'दोनों नियम निश्चित समाकल का अनुमान देते हैं।'],
    ['order_ops', 'Weights are multiplied first, then everything is added.', 'पहले भार गुणा होते हैं, फिर सब जुड़ता है।']]);
  skill('euler_step', 'num', 13, T('Euler and Runge–Kutta methods', 'ऑयलर और रुंगे–कुट्टा विधियाँ'), [
    ['de_sep', 'They follow the solution of dy/dx = f(x, y).', 'ये dy/dx = f(x, y) के हल का पीछा करती हैं।'],
    ['substitute', 'You put x and y into f at each step.', 'हर कदम पर f में x और y रखते हैं।'],
    ['frac_add', 'Each step adds a small fraction.', 'हर कदम एक छोटी भिन्न जोड़ता है।']]);
  skill('fourier', 'num', 13, T('Fourier series', 'फूरिये श्रेणी'), [
    ['integ_parts', 'Coefficients of x sin nx need integration by parts.', 'x sin nx के गुणांक के लिए खंडशः समाकलन चाहिए।'],
    ['integ_def', 'Every coefficient is a definite integral.', 'हर गुणांक एक निश्चित समाकल है।'],
    ['unit_circle', 'You use values like cos nπ.', 'cos nπ जैसे मान काम आते हैं।'],
    ['functions', 'Even and odd functions cut the work in half.', 'सम और विषम फलन काम आधा कर देते हैं।']]);

  const list = Object.keys(S);

  // All skills underneath one skill (its whole foundation), including itself.
  function below(id, seen) {
    seen = seen || {};
    if (!seen[id]) { seen[id] = 1; S[id].needs.forEach(n => below(n.id, seen)); }
    return Object.keys(seen);
  }
  // How many layers of foundation a skill stands on. 0 = ground level.
  const memo = {};
  const depth = id => (memo[id] !== undefined ? memo[id] : (memo[id] = S[id].needs.length ? 1 + Math.max(...S[id].needs.map(n => depth(n.id))) : 0));
  // One path down from a skill to one of its foundations: [top, ..., bottom].
  // Prefers going through the ids in `via` so the story matches what we saw.
  function path(from, to, via) {
    if (from === to) return [from];
    let best = null, bestScore = -1e9;
    S[from].needs.forEach(n => {
      const p = path(n.id, to, via);
      if (!p) return;
      const score = p.filter(x => via && via.includes(x)).length * 10 - p.length;
      if (score > bestScore) { bestScore = score; best = p; }
    });
    return best ? [from].concat(best) : null;
  }
  const why = (parent, child) => { const n = S[parent].needs.find(x => x.id === child); return n ? n.why : null; };

  BT.graph = { AREAS, SKILLS: S, list, below, depth, path, why };
})(globalThis.BT = globalThis.BT || {});

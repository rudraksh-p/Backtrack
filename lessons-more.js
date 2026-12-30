/* ============================================================================
   lessons-more.js  -  Lessons for the CBSE 2026-27 and college skills.
   Same parts as lessons.js: idea, real, alt, nudge, picture, tryIt.
   The Hindi text should be reviewed by a fluent speaker before a pilot.
   ========================================================================== */
(function (BT) {
  'use strict';
  const L = BT.lessons, T = (en, hi) => ({ en, hi });
  const add = (id, w, idea, real, alt, nudge, tryIt) => { L[id] = { w, idea: T(...idea), real: T(...real), alt: T(...alt), nudge: T(...nudge), tryIt: T(...tryIt) }; };
  // A picture made of cards that open one at a time.
  const cards = (...c) => ({ k: 'cards', c: c.map(x => ({ m: x[0], en: x[1], hi: x[2] })) });
  const OPEN = ['Open the cards one by one. Guess the next line before you open it.', 'कार्ड एक-एक करके खोलो। खोलने से पहले अगली पंक्ति का अंदाज़ा लगाओ।'];

  /* ---------- Arithmetic, geometry, data ---------- */
  add('percent', { k: 'percent', p: 30, n: 200 },
    ['Percent means "out of 100". So 30% of 200 is $30/100 * 200 = 60$. For an increase, add this to the old amount.', 'प्रतिशत यानी "100 में से"। 200 का 30% यानी $30/100 * 200 = 60$। बढ़ोतरी हो तो इसे पुरानी राशि में जोड़ो।'],
    ['A shop gives 20% off on ₹500. You save ₹100 and pay ₹400.', 'दुकान ₹500 पर 20% छूट देती है। ₹100 बचते हैं और ₹400 देने होते हैं।'],
    ['Find 10% first by dividing by 10. Then build up: 30% is three times that, and 5% is half of it.', 'पहले 10 से भाग देकर 10% निकालो। फिर जोड़ते जाओ: 30% उसका तीन गुना, 5% उसका आधा।'],
    ['Write the percentage as a fraction over 100.', 'प्रतिशत को 100 के हर वाली भिन्न में लिखो।'],
    ['Change the percentage and the amount.', 'प्रतिशत और राशि बदलो।']);
  add('ratio', { k: 'ratio', a: 2, b: 3 },
    ['A ratio compares two amounts by multiplying. 2 : 3 and 4 : 6 are the same ratio, because both sides doubled.', 'अनुपात गुणा से तुलना करता है। 2 : 3 और 4 : 6 एक ही अनुपात हैं, क्योंकि दोनों दोगुने हुए।'],
    ['Idli batter needs rice and dal as 3 : 1. For 6 cups of rice you need 2 cups of dal.', 'इडली के घोल में चावल और दाल 3 : 1 होते हैं। 6 कप चावल के लिए 2 कप दाल चाहिए।'],
    ['To share in 2 : 3, imagine 5 equal boxes. Two boxes go to the first person and three to the second.', '2 : 3 में बाँटने के लिए 5 बराबर डिब्बे सोचो। दो डिब्बे पहले को, तीन दूसरे को।'],
    ['By what number was the first part multiplied?', 'पहला भाग किस संख्या से गुणा हुआ?'],
    ['Scale the mix up. Does the pattern change?', 'मिश्रण को बढ़ाओ। क्या पैटर्न बदलता है?']);
  add('angles', { k: 'tri', a: 60, b: 50 },
    ['The angles on a straight line add to 180°. So do the three angles of any triangle.', 'सीधी रेखा पर कोणों का योग 180° होता है। किसी भी त्रिभुज के तीनों कोणों का भी।'],
    ['A carpenter cutting a roof frame measures two angles and gets the third for free.', 'छत का ढाँचा काटने वाला बढ़ई दो कोण नापता है, तीसरा अपने आप मिल जाता है।'],
    ['Tear off the three corners of a paper triangle and put them side by side. They form a straight line.', 'काग़ज़ के त्रिभुज के तीनों कोने फाड़कर साथ रखो। वे सीधी रेखा बनाते हैं।'],
    ['What do the angles add up to? Write that as an equation.', 'कोणों का योग कितना है? उसे समीकरण में लिखो।'],
    ['Change two angles and watch the third.', 'दो कोण बदलो और तीसरे को देखो।']);
  add('pythag', { k: 'pyth', a: 3, b: 4 },
    ['In a right triangle, the squares on the two short sides add up to the square on the longest side: $a^2 + b^2 = c^2$.', 'समकोण त्रिभुज में दोनों छोटी भुजाओं के वर्ग मिलकर सबसे लंबी भुजा के वर्ग के बराबर होते हैं: $a^2 + b^2 = c^2$।'],
    ['A ladder’s foot is 3 m from the wall and it reaches 4 m up. The ladder is 5 m long. Baudhayana’s Sulbasutra states this rule.', 'सीढ़ी का पैर दीवार से 3 मी दूर है और वह 4 मी ऊपर पहुँचती है। सीढ़ी 5 मी लंबी है। बौधायन के शुल्बसूत्र में यह नियम है।'],
    ['Is the missing side the longest one? Then add the squares. Is it a short one? Then subtract. Take the root at the end.', 'छूटी भुजा सबसे लंबी है? तो वर्ग जोड़ो। छोटी है? तो घटाओ। अंत में वर्गमूल लो।'],
    ['Which side is opposite the right angle? That one stands alone.', 'समकोण के सामने कौन-सी भुजा है? वही अकेली रहती है।'],
    ['Change the short sides. When is c a whole number?', 'छोटी भुजाएँ बदलो। c पूर्ण संख्या कब बनती है?']);
  add('coord_dist', { k: 'dist', x: 3, y: 4 },
    ['Draw a right triangle between the two points. Its short sides are the change in x and the change in y. The distance is the hypotenuse.', 'दोनों बिंदुओं के बीच समकोण त्रिभुज बनाओ। छोटी भुजाएँ x और y के बदलाव हैं। दूरी कर्ण है।'],
    ['Walking 3 blocks east and 4 north is 7 blocks. A crow flies only 5.', '3 गली पूरब और 4 उत्तर चलना 7 गली है। कौआ सिर्फ़ 5 उड़ता है।'],
    ['For the midpoint, take the average of the x-values and the average of the y-values. The middle is simply halfway in both directions.', 'मध्यबिंदु के लिए x-मानों का औसत और y-मानों का औसत लो। बीच यानी दोनों दिशाओं में आधा।'],
    ['How far apart are the x-values? And the y-values?', 'x-मान कितने दूर हैं? और y-मान?'],
    ['Move the second point. Watch the triangle.', 'दूसरा बिंदु खिसकाओ। त्रिभुज को देखो।']);
  add('circle_area', { k: 'sector', t: 90 },
    ['Area of a circle is $π r^2$ and its edge is $2π r$. A sector with angle θ is the fraction $θ/360$ of the whole circle.', 'वृत्त का क्षेत्रफल $π r^2$ और परिधि $2π r$ है। θ कोण वाला त्रिज्यखंड पूरे वृत्त का $θ/360$ भाग है।'],
    ['A quarter of a pizza has a 90° corner: $90/360 = 1/4$ of the area.', 'पिज़्ज़ा के चौथाई टुकड़े का कोना 90° है: क्षेत्रफल का $90/360 = 1/4$।'],
    ['Area is measured in square units, so it needs r². Edge length is in plain units, so it has only r.', 'क्षेत्रफल वर्ग इकाई में होता है, इसलिए r² चाहिए। परिधि साधारण इकाई में, इसलिए केवल r।'],
    ['Is the question about the surface or the edge?', 'सवाल सतह का है या किनारे का?'],
    ['Open the sector. What fraction of the circle is it?', 'त्रिज्यखंड को खोलो। वह वृत्त का कौन-सा भाग है?']);
  add('similar', { k: 'righttri', o: 3, d: 4 },
    ['Similar triangles have the same shape but different size. Every side is multiplied by the same number.', 'समरूप त्रिभुजों का आकार समान, माप अलग होता है। हर भुजा एक ही संख्या से गुणा होती है।'],
    ['To find a tree’s height, compare its shadow with the shadow of a stick you can measure.', 'पेड़ की ऊँचाई जानने के लिए उसकी छाया की तुलना नापी जा सकने वाली लकड़ी की छाया से करो।'],
    ['Zoom a photo to twice the size. All lengths double, and all angles stay the same.', 'फ़ोटो को दोगुना बड़ा करो। सारी लंबाइयाँ दोगुनी, सारे कोण वही।'],
    ['Find one pair of matching sides where you know both. What is the scale?', 'संगत भुजाओं का एक जोड़ा ढूँढो जिसमें दोनों पता हों। गुणक क्या है?'],
    ['Make the triangle bigger. Which numbers do not change?', 'त्रिभुज को बड़ा करो। कौन-सी संख्याएँ नहीं बदलतीं?']);
  add('trig_ratio', { k: 'righttri', o: 3, d: 4 },
    ['sin is opposite over hypotenuse. cos is adjacent over hypotenuse. tan is opposite over adjacent. They depend only on the angle, not on the size.', 'sin = सामने बटा कर्ण। cos = पास बटा कर्ण। tan = सामने बटा पास। ये केवल कोण पर निर्भर हैं, माप पर नहीं।'],
    ['A surveyor stands 50 m from a tower and measures the angle to its top. tan gives the height without climbing.', 'सर्वेक्षक मीनार से 50 मी दूर खड़े होकर शिखर का कोण नापता है। tan से बिना चढ़े ऊँचाई मिल जाती है।'],
    ['Stand at the angle. The side you face is opposite. The side you touch that is not the longest is adjacent.', 'कोण पर खड़े हो। जो भुजा सामने दिखे वह सामने वाली। जो छूती है और सबसे लंबी नहीं, वह पास वाली।'],
    ['Label the three sides from the angle you are using.', 'जिस कोण से काम कर रहे हो वहाँ से तीनों भुजाओं के नाम लिखो।'],
    ['Change the size, then the shape. When do sin and cos change?', 'पहले माप बदलो, फिर आकार। sin और cos कब बदलते हैं?']);
  add('trig_identity', { k: 'circle', t: 30 },
    ['On a triangle with hypotenuse 1, the short sides are sin and cos. So $sin^2 θ + cos^2 θ = 1$ always. Learn the values at 30°, 45° and 60°.', 'कर्ण 1 वाले त्रिभुज में छोटी भुजाएँ sin और cos हैं। इसलिए $sin^2 θ + cos^2 θ = 1$ हमेशा। 30°, 45°, 60° के मान याद रखो।'],
    ['Phone sensors use this identity to turn a tilt into an angle.', 'फ़ोन के सेंसर झुकाव से कोण निकालने में इसी का उपयोग करते हैं।'],
    ['Remember sin at 0°, 30°, 45°, 60°, 90° as $sqrt(0)/2, sqrt(1)/2, sqrt(2)/2, sqrt(3)/2, sqrt(4)/2$. cos is the same list backwards.', '0°, 30°, 45°, 60°, 90° पर sin: $sqrt(0)/2, sqrt(1)/2, sqrt(2)/2, sqrt(3)/2, sqrt(4)/2$। cos वही सूची उल्टी है।'],
    ['Write down the standard values first, then calculate.', 'पहले मानक मान लिखो, फिर गणना करो।'],
    ['Turn the angle. The two squares always fill the bar.', 'कोण घुमाओ। दोनों वर्ग हमेशा पूरी पट्टी भरते हैं।']);
  add('unit_circle', { k: 'circle', t: 120 },
    ['Walk around a circle of radius 1. After angle θ you are at (cos θ, sin θ). Left of the centre cos is negative. Below it sin is negative. Half a turn is π radians.', 'त्रिज्या 1 के वृत्त पर चलो। कोण θ के बाद तुम (cos θ, sin θ) पर हो। केंद्र के बाईं ओर cos ऋण, नीचे sin ऋण। आधा चक्कर π रेडियन है।'],
    ['A giant wheel: your height above the centre goes up and down exactly like sin.', 'बड़ा झूला: केंद्र से तुम्हारी ऊँचाई ठीक sin की तरह ऊपर-नीचे होती है।'],
    ['Find how far the angle is from the x-axis (180° or 360°). Use that small angle, then fix the sign from the quarter you are in.', 'देखो कोण x-अक्ष (180° या 360°) से कितना दूर है। उस छोटे कोण का मान लो, फिर चतुर्थांश से चिह्न लगाओ।'],
    ['Which quarter is the angle in? Is that function positive there?', 'कोण किस चतुर्थांश में है? वहाँ वह फलन धन है या ऋण?'],
    ['Go past 90° and watch the signs.', '90° से आगे जाओ और चिह्न देखो।']);
  add('mean_data', { k: 'level', v: [3, 9, 6] },
    ['The mean is what everyone gets if the total is shared equally. The median is the middle value once the numbers are in order.', 'माध्य यानी कुल को बराबर बाँटने पर सबको कितना मिले। माध्यिका यानी क्रम में लगाने पर बीच का मान।'],
    ['Runs of 10, 20 and 60 have mean 30 but median 20. One big score pulls the mean up.', '10, 20 और 60 रनों का माध्य 30 है, पर माध्यिका 20। एक बड़ा स्कोर माध्य को ऊपर खींचता है।'],
    ['Think of glasses of water. Pour from the full ones to the empty ones until all are level. That level is the mean.', 'पानी के गिलास सोचो। भरे से खाली में डालो जब तक सब बराबर न हो जाएँ। वही स्तर माध्य है।'],
    ['Mean: add, then divide. Median: sort first.', 'माध्य: जोड़ो, फिर भाग दो। माध्यिका: पहले क्रम में लगाओ।'],
    ['Change the bars. The line shows the mean.', 'पट्टियाँ बदलो। रेखा माध्य दिखाती है।']);
  add('prob_basic', { k: 'chance', a: 3, b: 5 },
    ['Probability is the number of outcomes you want over the number of all equally likely outcomes. It lies between 0 and 1.', 'प्रायिकता यानी चाहे गए परिणाम बटा सभी समान संभावना वाले परिणाम। यह 0 और 1 के बीच होती है।'],
    ['If 3 of 10 seats are windows and you get any seat, your chance of a window is $3/10$.', '10 में से 3 सीटें खिड़की की हैं और कोई भी मिल सकती है, तो खिड़की की संभावना $3/10$ है।'],
    ['Imagine doing it 100 times. A probability of $1/4$ means it should happen about 25 times.', 'सोचो 100 बार किया। $1/4$ प्रायिकता यानी लगभग 25 बार होगा।'],
    ['Count all the outcomes first.', 'पहले सभी परिणाम गिनो।'],
    ['Change the balls in the bag. What is the bottom number?', 'थैले की गेंदें बदलो। हर में कौन-सी संख्या आती है?']);
  add('sets', { k: 'venn', a: 5, i: 3, b: 4 },
    ['A ∪ B is everyone in A or B or both. If you add n(A) and n(B), the common members are counted twice. So $n(A ∪ B) = n(A) + n(B) - n(A ∩ B)$.', 'A ∪ B यानी जो A में, B में या दोनों में हैं। n(A) और n(B) जोड़ने पर साझा सदस्य दो बार गिने जाते हैं। इसलिए $n(A ∪ B) = n(A) + n(B) - n(A ∩ B)$।'],
    ['Two WhatsApp groups with 30 and 25 people and 10 in both reach 45 different people.', '30 और 25 लोगों के दो WhatsApp ग्रुप, जिनमें 10 साझा हैं, 45 अलग लोगों तक पहुँचते हैं।'],
    ['Fill the middle of the circles first. Then fill what is left on each side. Add the three parts.', 'पहले वृत्तों का बीच भरो। फिर दोनों ओर जो बचा वह भरो। तीनों भाग जोड़ो।'],
    ['Draw two circles and fill the overlap first.', 'दो वृत्त बनाओ और पहले साझा भाग भरो।'],
    ['Change the three parts.', 'तीनों भाग बदलो।']);
  add('perm_comb', { k: 'slots', n: 5, r: 3 },
    ['Order matters: multiply the choices, $5 * 4 * 3$. Order does not matter: divide by r!, because each group was counted that many times.', 'क्रम मायने रखता है: विकल्प गुणा करो, $5 * 4 * 3$। क्रम मायने नहीं रखता: r! से भाग दो, क्योंकि हर समूह उतनी बार गिना गया।'],
    ['Captain and vice-captain is a permutation. A pair to carry the kit is a combination.', 'कप्तान और उप-कप्तान चुनना क्रमचय है। सामान उठाने को दो लोग चुनना संचय है।'],
    ['Write out a small case. From A, B, C choose 2: AB, BA, AC, CA, BC, CB is 6 with order, but only 3 pairs.', 'छोटा उदाहरण लिखो। A, B, C में से 2: क्रम के साथ AB, BA, AC, CA, BC, CB यानी 6, पर जोड़े केवल 3।'],
    ['If two people swap places, is it a different answer?', 'दो लोग जगह बदल लें तो क्या उत्तर अलग होगा?'],
    ['Change n and r. Compare the two counts.', 'n और r बदलो। दोनों गिनतियों की तुलना करो।']);
  add('cond_prob', { k: 'given', a: 4, i: 2, b: 5, n: 12 },
    ['Once you know B happened, forget everything outside B. The new probability of A is the part of B that is also A: ${P(A ∩ B)}/{P(B)}$.', 'B हो चुका है, यह पता चलते ही B के बाहर का सब भूल जाओ। A की नई प्रायिकता यानी B का वह भाग जो A भी है: ${P(A ∩ B)}/{P(B)}$।'],
    ['The chance of rain today changes when you see dark clouds. New information shrinks the possibilities.', 'काले बादल देखकर आज बारिश की संभावना बदल जाती है। नई जानकारी संभावनाएँ घटा देती है।'],
    ['Use counts instead of fractions. Imagine 100 people, put them in a table, and look only at the row you were told about.', 'भिन्नों की जगह गिनती लो। 100 लोग सोचो, तालिका बनाओ और केवल बताई गई पंक्ति देखो।'],
    ['What do you already know? That is your new "whole".', 'पहले से क्या पता है? वही नया "पूरा" है।'],
    ['The bright boxes are what is left once B is known.', 'B पता चलने पर जो बचता है वही चमकीले डिब्बे हैं।']);

  /* ---------- Algebra ---------- */
  add('lin_pair', { k: 'twolines', c1: 5, c2: 1 },
    ['One equation in x and y is a line. Two equations are two lines, and the answer is the point where they meet. Add or subtract the equations to remove one letter.', 'x और y का एक समीकरण एक रेखा है। दो समीकरण यानी दो रेखाएँ, और उत्तर वह बिंदु है जहाँ वे मिलती हैं। एक अक्षर हटाने के लिए समीकरण जोड़ो या घटाओ।'],
    ['2 teas and 1 samosa cost ₹30. 1 tea and 1 samosa cost ₹20. Subtract: one tea is ₹10.', '2 चाय और 1 समोसा ₹30। 1 चाय और 1 समोसा ₹20। घटाओ: एक चाय ₹10।'],
    ['Substitution also works. From $x + y = 5$, write $y = 5 - x$ and put that into the other equation.', 'प्रतिस्थापन से भी होता है। $x + y = 5$ से $y = 5 - x$ लिखो और दूसरे समीकरण में रखो।'],
    ['Which letter is easier to remove? Make its numbers match.', 'कौन-सा अक्षर हटाना आसान है? उसकी संख्याएँ बराबर करो।'],
    ['Slide the lines. The crossing point solves both.', 'रेखाएँ खिसकाओ। कटान बिंदु दोनों को हल करता है।']);
  add('progressions', { k: 'seq', a: 2, d: 3 },
    ['In an AP you add the same number each time, so term n is $a + (n - 1)d$. In a GP you multiply by the same number, so term n is $a r^{n - 1}$.', 'AP में हर बार एक ही संख्या जोड़ते हैं, इसलिए nवाँ पद $a + (n - 1)d$। GP में एक ही संख्या से गुणा करते हैं, इसलिए nवाँ पद $a r^{n - 1}$।'],
    ['Saving ₹50 more every month is an AP. Money at compound interest is a GP.', 'हर महीने ₹50 ज़्यादा बचाना AP है। चक्रवृद्धि ब्याज वाला पैसा GP है।'],
    ['Count fence gaps, not posts. To reach post 10 from post 1 you cross only 9 gaps. That is where n − 1 comes from.', 'खंभे नहीं, बीच की जगह गिनो। पहले से दसवें खंभे तक केवल 9 जगह पार होती हैं। n − 1 यहीं से आता है।'],
    ['Is a number being added or multiplied each time? How many steps?', 'हर बार संख्या जुड़ रही है या गुणा हो रही है? कितने कदम?'],
    ['Switch between adding and multiplying.', 'जोड़ और गुणा के बीच बदलकर देखो।']);
  add('quad_formula', { k: 'disc', b: 2, c: -3 },
    ['For $ax^2 + bx + c = 0$: $x = {-b ± sqrt(b^2 - 4ac)}/{2a}$. The part under the root is the discriminant. Positive gives two answers, zero gives one, negative gives no real answer.', '$ax^2 + bx + c = 0$ के लिए: $x = {-b ± sqrt(b^2 - 4ac)}/{2a}$। मूल के नीचे का भाग विविक्तकर है। धन हो तो दो उत्तर, शून्य हो तो एक, ऋण हो तो कोई वास्तविक उत्तर नहीं।'],
    ['It tells an engineer whether a thrown ball will reach a certain height twice, once, or never.', 'यह बताता है कि फेंकी गई गेंद किसी ऊँचाई पर दो बार, एक बार या कभी नहीं पहुँचेगी।'],
    ['Write a, b and c on a separate line with their signs. Put each into brackets in the formula. Most mistakes here are lost signs.', 'a, b, c को चिह्नों सहित अलग पंक्ति में लिखो। सूत्र में हर एक को कोष्ठक में रखो। यहाँ ज़्यादातर गलतियाँ चिह्न की होती हैं।'],
    ['List a, b and c with their signs before you start.', 'शुरू करने से पहले a, b, c चिह्नों के साथ लिखो।'],
    ['Change b and c. When does the curve miss the axis?', 'b और c बदलो। वक्र अक्ष को कब नहीं छूता?']);
  add('logs', { k: 'log', b: 2, n: 3 },
    ['$log_2 8$ asks: "2 to which power is 8?" The answer is 3. Since logs are powers, $log a + log b = log(ab)$.', '$log_2 8$ पूछता है: "2 की कौन-सी घात 8 है?" उत्तर 3। लघुगणक घात हैं, इसलिए $log a + log b = log(ab)$।'],
    ['The Richter scale is a log scale. One step up means ten times the shaking.', 'रिक्टर पैमाना लघुगणक पैमाना है। एक अंक ऊपर यानी दस गुना कंपन।'],
    ['Turn every log question into a power question. $log_5 x = 2$ is the same as $5^2 = x$.', 'हर लघुगणक के सवाल को घात का सवाल बनाओ। $log_5 x = 2$ यानी $5^2 = x$।'],
    ['Rewrite the log as a power with the same base.', 'लघुगणक को उसी आधार की घात के रूप में लिखो।'],
    ['Move the power. The log is just the power, read off.', 'घात बदलो। लघुगणक बस वही घात है।']);
  add('complex', { k: 'argand', a: 3, b: 2 },
    ['i is a number with $i^2 = -1$. Work with a + bi like any bracket, then replace $i^2$ by −1. The modulus is the distance from 0.', 'i ऐसी संख्या है जिसमें $i^2 = -1$। a + bi के साथ कोष्ठक की तरह काम करो, फिर $i^2$ की जगह −1 रखो। मापांक 0 से दूरी है।'],
    ['Engineers use complex numbers for alternating current, where size and timing travel together.', 'प्रत्यावर्ती धारा में इंजीनियर सम्मिश्र संख्याएँ लेते हैं, जहाँ मान और समय साथ चलते हैं।'],
    ['Multiplying by i turns a point a quarter circle. Do it twice and you have turned half a circle, which is multiplying by −1.', 'i से गुणा बिंदु को चौथाई चक्कर घुमाता है। दो बार करो तो आधा चक्कर, यानी −1 से गुणा।'],
    ['Expand as usual. Where do you see $i^2$?', 'सामान्य तरीके से फैलाओ। $i^2$ कहाँ दिखता है?'],
    ['Move the point, then press the button to multiply by i.', 'बिंदु खिसकाओ, फिर i से गुणा करने का बटन दबाओ।']);
  add('line_eq', { k: 'mxc', m: 2, c: 1 },
    ['Every line that is not vertical is $y = mx + c$. m is the slope and c is the height where it crosses the y-axis. Put a known point in to find c.', 'हर रेखा जो खड़ी नहीं है $y = mx + c$ है। m ढाल और c वह ऊँचाई जहाँ वह y-अक्ष काटती है। c के लिए ज्ञात बिंदु रखो।'],
    ['A taxi with ₹50 to start and ₹12 per km follows $y = 12x + 50$.', '₹50 शुरू और ₹12 प्रति किमी वाली टैक्सी $y = 12x + 50$ पर चलती है।'],
    ['Walk back along the line from the point to x = 0. If the slope is 2 and you go back 3 steps, you drop 6. That is c.', 'बिंदु से रेखा पर x = 0 तक वापस चलो। ढाल 2 हो और 3 कदम पीछे जाओ तो 6 नीचे आओगे। वही c है।'],
    ['Do you have the slope? If not, find it from two points.', 'ढाल पता है? नहीं तो दो बिंदुओं से निकालो।'],
    ['Change m and c. Which one tilts and which one lifts?', 'm और c बदलो। कौन झुकाता है और कौन उठाता है?']);
  add('partial_frac', cards(['5/{(x + 1)(x + 6)} = A/{x + 1} + B/{x + 6}', 'We want one hard fraction as two easy ones.', 'एक कठिन भिन्न को दो आसान भिन्नों में लिखना है।'], ['5 = A(x + 6) + B(x + 1)', 'Multiply both sides by the whole denominator.', 'दोनों ओर पूरे हर से गुणा करो।'], ['x = -1 : 5 = 5A', 'Choose x = −1. The B part vanishes.', 'x = −1 रखो। B वाला भाग हट जाता है।'], ['A = 1 , B = -1', 'Then x = −6 gives B.', 'फिर x = −6 से B मिलता है।']),
    ['A fraction with a product below can be split into simpler fractions. Clear the denominators, then choose x so that one unknown disappears.', 'जिस भिन्न के हर में गुणनफल हो उसे आसान भिन्नों में तोड़ सकते हैं। हर हटाओ, फिर x ऐसा रखो कि एक अज्ञात हट जाए।'],
    ['Like breaking a ₹100 note into two ₹50 notes, so that it is easier to use.', 'जैसे ₹100 के नोट को दो ₹50 के नोटों में तोड़ना, ताकि काम आसान हो।'],
    ['Quick way: to get A, cover its bracket with your finger. Put the x that makes that bracket 0 into what is left.', 'जल्दी का तरीका: A के लिए उसके कोष्ठक को उँगली से ढको। जो बचा उसमें वह x रखो जो उस कोष्ठक को 0 करे।'],
    ['Which x makes the other bracket 0?', 'कौन-सा x दूसरे कोष्ठक को 0 करता है?'], OPEN);

  /* ---------- Differentiation ---------- */
  add('deriv_trans', { k: 'touch', f: 'sin' },
    ['Four results to remember: sin x → cos x, cos x → −sin x, $e^x → e^x$, ln x → 1/x. A number in front stays in front.', 'चार परिणाम याद रखो: sin x → cos x, cos x → −sin x, $e^x → e^x$, ln x → 1/x। आगे की संख्या वैसी ही रहती है।'],
    ['A swing moves fastest at the bottom and stops for a moment at the top. Position is like sin, speed is like cos.', 'झूला सबसे नीचे सबसे तेज़ होता है और ऊपर पल भर रुकता है। स्थिति sin जैसी, गति cos जैसी।'],
    ['Look at the graph of sin. At 0 it climbs with slope 1, and cos 0 = 1. At the top it is flat, and cos 90° = 0. The slope is cos everywhere.', 'sin का ग्राफ़ देखो। 0 पर ढाल 1 है, और cos 0 = 1। चोटी पर सपाट है, और cos 90° = 0। हर जगह ढाल cos है।'],
    ['Take the terms one by one. Which one brings a minus sign?', 'पदों को एक-एक करके लो। ऋण चिह्न किससे आता है?'],
    ['Move along the curve. Compare the slope with cos x.', 'वक्र पर चलो। ढाल की तुलना cos x से करो।']);
  add('product_rule', { k: 'grow', u: 5, v: 3 },
    ["For a product, each factor takes its turn: $(uv)' = u'v + uv'$. For a quotient: $(u/v)' = {u'v - uv'}/{v^2}$.", "गुणनफल में हर गुणनखंड की बारी आती है: $(uv)' = u'v + uv'$। भागफल में: $(u/v)' = {u'v - uv'}/{v^2}$।"],
    ['A field’s length and width both grow. The new area is one strip along each side.', 'खेत की लंबाई और चौड़ाई दोनों बढ़ती हैं। नया क्षेत्रफल हर ओर की एक-एक पट्टी है।'],
    ['Say it aloud: "first changes, second waits, plus first waits, second changes".', 'बोलकर याद करो: "पहला बदले, दूसरा रुके, जोड़ो, पहला रुके, दूसरा बदले"।'],
    ['Name the two factors u and v. Find both derivatives first.', 'दोनों गुणनखंडों को u और v कहो। पहले दोनों के अवकलज निकालो।'],
    ['Grow each side. The two strips are the two terms.', 'दोनों भुजाएँ बढ़ाओ। दोनों पट्टियाँ ही दो पद हैं।']);
  add('chain_rule', cards(['y = sin(3x)', 'Two functions: 3x is inside, sin is outside.', 'दो फलन: अंदर 3x, बाहर sin।'], ['cos(3x)', 'Differentiate the outside. Leave the inside alone.', 'बाहर का अवकलन करो। अंदर वाले को मत छुओ।'], ['cos(3x) * 3', 'Multiply by the derivative of the inside.', 'अंदर वाले के अवकलज से गुणा करो।'], ['3 cos(3x)', 'Tidy up.', 'सरल करो।']),
    ['When one function sits inside another, differentiate the outside first and then multiply by the derivative of the inside.', 'जब एक फलन दूसरे के अंदर हो, तो पहले बाहर का अवकलन करो, फिर अंदर के अवकलज से गुणा करो।'],
    ['Gears: if the first turns twice as fast as the second, and the second three times as fast as the third, the first turns 6 times as fast.', 'गियर: पहला दूसरे से दोगुना और दूसरा तीसरे से तीन गुना तेज़ घूमे, तो पहला 6 गुना तेज़ घूमता है।'],
    ['Peel an onion from the outside. Each layer gives one factor. Multiply all the factors.', 'प्याज़ को बाहर से छीलो। हर परत से एक गुणनखंड मिलता है। सबको गुणा करो।'],
    ['What is inside? Write its derivative at the side.', 'अंदर क्या है? उसका अवकलज किनारे लिख लो।'], OPEN);
  add('deriv_app', { k: 'touch', f: 'hill' },
    ['At the top of a hill or the bottom of a valley the curve is flat, so the derivative is 0. Solve that for x. Put x back to get the value.', 'पहाड़ी की चोटी या घाटी के तल पर वक्र सपाट होता है, इसलिए अवकलज 0। उससे x निकालो। मान के लिए x वापस रखो।'],
    ['A shopkeeper finds the price that gives the most profit: too low earns little, too high loses customers.', 'दुकानदार वह दाम ढूँढता है जिस पर सबसे ज़्यादा लाभ हो: कम दाम से कमाई कम, ज़्यादा दाम से ग्राहक कम।'],
    ['Check the sign on both sides. If the slope goes + then −, it is a top. If it goes − then +, it is a bottom.', 'दोनों ओर चिह्न देखो। ढाल + से − हो तो चोटी। − से + हो तो तल।'],
    ['Differentiate and set the result equal to 0.', 'अवकलन करो और नतीजे को 0 के बराबर रखो।'],
    ['Move until the touching line is flat.', 'तब तक चलो जब तक स्पर्श रेखा सपाट न हो जाए।']);
  add('partial', { k: 'slice' },
    ['When f depends on x and y, ∂f/∂x asks how f changes if only x moves. Treat y as a plain number and differentiate as usual.', 'जब f, x और y दोनों पर निर्भर हो, तो ∂f/∂x पूछता है कि केवल x बदले तो f कितना बदलेगा। y को साधारण संख्या मानकर सामान्य अवकलन करो।'],
    ['On a hillside, ∂f/∂x is the slope if you walk only east. ∂f/∂y is the slope if you walk only north.', 'पहाड़ी पर ∂f/∂x वह ढाल है जो केवल पूरब चलने पर मिले। ∂f/∂y केवल उत्तर चलने पर।'],
    ['Write 7 in place of y for a moment. $x^2 y$ becomes $7x^2$, with derivative $14x$. Now change the 7 back: $2xy$.', 'थोड़ी देर y की जगह 7 लिखो। $x^2 y$ बनता है $7x^2$, जिसका अवकलज $14x$। अब 7 को वापस y करो: $2xy$।'],
    ['Which letter is moving? Underline the terms that contain it.', 'कौन-सा अक्षर बदल रहा है? जिन पदों में वह है उनके नीचे रेखा खींचो।'],
    ['Fix y, then move x along the slice.', 'y को रोको, फिर x को चलाओ।']);
  add('extrema2', { k: 'bowl' },
    ['A smooth surface is flat at a top or a bottom, so both $f_x = 0$ and $f_y = 0$. Solve them together. With a condition, use Lagrange: $∇f = λ ∇g$.', 'चिकनी सतह चोटी या तल पर सपाट होती है, इसलिए $f_x = 0$ और $f_y = 0$ दोनों। साथ में हल करो। शर्त हो तो लैग्रांज: $∇f = λ ∇g$।'],
    ['Fencing: with 40 m of fence, which rectangle holds the most area? The condition is the fence.', 'बाड़: 40 मी बाड़ से सबसे बड़ा आयत कौन-सा बनेगा? शर्त बाड़ की लंबाई है।'],
    ['With a simple condition such as x + y = 10 you can also put y = 10 − x and use one-variable calculus. Both ways agree.', 'x + y = 10 जैसी सरल शर्त हो तो y = 10 − x रखकर एक चर से भी हल कर सकते हो। दोनों से उत्तर एक ही आता है।'],
    ['Write both partial derivatives and set each to 0.', 'दोनों आंशिक अवकलज लिखो और हर एक को 0 रखो।'],
    ['Find the point where both slopes are 0.', 'वह बिंदु ढूँढो जहाँ दोनों ढाल 0 हों।']);
  add('taylor', { k: 'taylor', n: 1 },
    ["A Taylor series builds a function from powers of x. The coefficient of $x^n$ is the nth derivative at 0, divided by n!.", 'टेलर श्रेणी फलन को x की घातों से बनाती है। $x^n$ का गुणांक = 0 पर nवाँ अवकलज बटा n!।'],
    ['Many calculators find values like sin 0.3 from a few such terms or from similar formulas.', 'कई कैलकुलेटर sin 0.3 जैसे मान ऐसे कुछ पदों या मिलते-जुलते सूत्रों से निकालते हैं।'],
    ['Know three by heart: $e^x = 1 + x + x^2/{2!} + ...$, $sin x = x - x^3/{3!} + ...$, $cos x = 1 - x^2/{2!} + ...$. Then put 2x in place of x if needed.', 'तीन याद रखो: $e^x = 1 + x + x^2/{2!} + ...$, $sin x = x - x^3/{3!} + ...$, $cos x = 1 - x^2/{2!} + ...$। ज़रूरत हो तो x की जगह 2x रखो।'],
    ['Differentiate as many times as the power you need. Then put x = 0.', 'जितनी घात चाहिए उतनी बार अवकलन करो। फिर x = 0 रखो।'],
    ['Add terms and watch the curve hug sin x.', 'पद जोड़ते जाओ और देखो वक्र sin x से कैसे चिपकता है।']);

  /* ---------- Integration and differential equations ---------- */
  add('integ_basic', { k: 'family' },
    ['Integration undoes differentiation. For a power: raise it by 1, then divide by the new power. Add C, because a constant disappears when you differentiate.', 'समाकलन, अवकलन को उल्टा करता है। घात के लिए: 1 बढ़ाओ, फिर नई घात से भाग दो। C जोड़ो, क्योंकि अवकलन में अचर ग़ायब हो जाता है।'],
    ['If you know how fast a tank fills each minute, integrating gives how much water is in it.', 'टंकी हर मिनट कितनी तेज़ी से भरती है यह पता हो, तो समाकलन से पानी की मात्रा मिलती है।'],
    ['Always check by differentiating your answer. If you get the question back, you are right.', 'उत्तर का अवकलन करके जाँचो। सवाल वापस मिले तो सही है।'],
    ['What would you differentiate to get this?', 'किसका अवकलन करने पर यह मिलेगा?'],
    ['Change C. All these curves have the same slope at each x.', 'C बदलो। हर x पर इन सबका ढाल एक ही है।']);
  add('integ_def', { k: 'riemann', n: 4 },
    ['A definite integral adds up thin strips under a curve. Find the integral F, then do F(top limit) − F(bottom limit).', 'निश्चित समाकल वक्र के नीचे की पतली पट्टियाँ जोड़ता है। समाकल F निकालो, फिर F(ऊपरी सीमा) − F(निचली सीमा)।'],
    ['Distance travelled is the area under the speed graph.', 'तय की गई दूरी, गति के ग्राफ़ के नीचे का क्षेत्रफल है।'],
    ['Think of F as a meter reading. What was used between two times is the later reading minus the earlier one.', 'F को मीटर की रीडिंग मानो। दो समय के बीच की खपत = बाद की रीडिंग घटा पहले की रीडिंग।'],
    ['Integrate first. Only then put in the limits.', 'पहले समाकलन करो। सीमाएँ उसके बाद रखो।'],
    ['Use more strips. The total settles down.', 'पट्टियाँ बढ़ाओ। योग एक मान पर टिक जाता है।']);
  add('integ_sub', cards(['∫ (2x + 1)^3 dx', 'The inside, 2x + 1, is making this hard.', 'अंदर का 2x + 1 इसे कठिन बना रहा है।'], ['u = 2x + 1 , du = 2 dx', 'Call it u. Then dx is half of du.', 'उसे u कहो। तब dx, du का आधा है।'], ['1/2 ∫ u^3 du', 'Now it is an easy power.', 'अब यह आसान घात है।'], ['{u^4}/8 = {(2x + 1)^4}/8 + C', 'Integrate, then put the inside back.', 'समाकलन करो, फिर अंदर वाला वापस रखो।']),
    ['If something is sitting inside a function, call it u and replace dx as well. The integral becomes one you know.', 'फलन के अंदर कुछ बैठा हो तो उसे u कहो और dx को भी बदलो। समाकल जाना-पहचाना बन जाता है।'],
    ['Changing units: working in kilometres instead of metres makes the same sum simpler, as long as you convert everything.', 'इकाई बदलना: मीटर की जगह किलोमीटर लेने से वही हिसाब आसान होता है, बस सब कुछ बदलना होता है।'],
    ['For $cos 5x$ or $e^{5x}$: integrate as if it were cos x or $e^x$, then divide by 5. Check by differentiating.', '$cos 5x$ या $e^{5x}$ के लिए: ऐसे समाकलन करो जैसे cos x या $e^x$ हो, फिर 5 से भाग दो। अवकलन से जाँचो।'],
    ['What is inside? Is its derivative also there?', 'अंदर क्या है? क्या उसका अवकलज भी मौजूद है?'], OPEN);
  add('integ_parts', cards(['∫ x cos x dx', 'A product. It cannot be split into two integrals.', 'यह गुणनफल है। इसे दो समाकलों में नहीं तोड़ सकते।'], ['u = x , dv = cos x dx', 'Choose u to be the part that gets simpler.', 'u वह भाग चुनो जो सरल होता जाए।'], ['x sin x - ∫ sin x dx', 'Use $uv - ∫ v du$.', '$uv - ∫ v du$ लगाओ।'], ['x sin x + cos x + C', 'The integral that is left is easy.', 'जो समाकल बचा वह आसान है।']),
    ['For a product use $∫ u dv = uv - ∫ v du$. Choose u so that its derivative is simpler.', 'गुणनफल के लिए $∫ u dv = uv - ∫ v du$। u ऐसा चुनो जिसका अवकलज सरल हो।'],
    ['It is the product rule read backwards, like undoing a knot by following the rope back.', 'यह गुणनफल नियम को उल्टा पढ़ना है, जैसे रस्सी पकड़कर गाँठ खोलना।'],
    ['Order for choosing u: Log, Inverse trig, Algebra (powers of x), Trig, Exponential. Take whichever comes first in this list.', 'u चुनने का क्रम: लघुगणक, प्रतिलोम त्रिकोणमिति, बीजगणित (x की घात), त्रिकोणमिति, घातीय। सूची में जो पहले आए वह लो।'],
    ['Which factor becomes simpler when you differentiate it?', 'अवकलन करने पर कौन-सा गुणनखंड सरल हो जाता है?'], OPEN);
  add('de_sep', { k: 'odecurve', kk: 0.5, A: 2 },
    ['A differential equation tells you the slope, and you find the curve. Put all y with dy and all x with dx, integrate both sides, and use the starting value to fix the constant.', 'अवकल समीकरण ढाल बताता है और तुम वक्र ढूँढते हो। सारे y को dy के साथ और सारे x को dx के साथ रखो, दोनों ओर समाकलन करो, और शुरुआती मान से अचर निकालो।'],
    ['Bacteria: the more there are, the faster they grow. dy/dx = ky gives exponential growth.', 'जीवाणु: जितने ज़्यादा, उतनी तेज़ वृद्धि। dy/dx = ky से घातीय वृद्धि मिलती है।'],
    ['For dy/dx = ky, ask: which function has a slope that is always k times itself? Only $A e^{kx}$. At x = 0 it equals A, so A is the starting value.', 'dy/dx = ky के लिए पूछो: किस फलन का ढाल हमेशा उसका k गुना होता है? केवल $A e^{kx}$। x = 0 पर वह A है, इसलिए A शुरुआती मान है।'],
    ['Can you put every y on one side?', 'क्या सारे y एक ओर ला सकते हो?'],
    ['Change k and the start. Which one sets the height at 0?', 'k और शुरुआत बदलो। 0 पर ऊँचाई किससे तय होती है?']);
  add('de_linear', cards(['dy/dx + 2y = 6', 'Not separable at a glance. It has the shape $dy/dx + Py = Q$.', 'सीधे अलग नहीं होता। रूप $dy/dx + Py = Q$ है।'], ['e^{∫ 2 dx} = e^{2x}', 'Find the integrating factor.', 'समाकलन गुणक निकालो।'], ["(e^{2x} y)' = 6 e^{2x}", 'Multiply through. The left side becomes one derivative.', 'सबको गुणा करो। बायाँ पक्ष एक अवकलज बन जाता है।'], ['y = 3 + C e^{-2x}', 'Integrate, then divide by $e^{2x}$.', 'समाकलन करो, फिर $e^{2x}$ से भाग दो।']),
    ['For $dy/dx + Py = Q$, multiply everything by $e^{∫ P dx}$. The left side then becomes the derivative of one product, and you can integrate.', '$dy/dx + Py = Q$ में सबको $e^{∫ P dx}$ से गुणा करो। बायाँ पक्ष एक गुणनफल का अवकलज बन जाता है और समाकलन हो जाता है।'],
    ['Tea cooling in a room: it drops quickly at first and then settles at room temperature.', 'कमरे में ठंडी होती चाय: पहले तेज़ी से, फिर कमरे के तापमान पर टिक जाती है।'],
    ['If P and Q are plain numbers, the answer is Q/P plus $C e^{-Px}$. The first part is where it settles, the second dies away.', 'P और Q साधारण संख्याएँ हों तो उत्तर Q/P और $C e^{-Px}$ का योग है। पहला भाग वह मान जहाँ वह टिकता है, दूसरा मिट जाता है।'],
    ['What is P, the thing in front of y?', 'P क्या है, यानी y के आगे क्या है?'], OPEN);
  add('de_exact', cards(['(2xy) dx + (x^2 + 3) dy = 0', 'M is with dx, N is with dy.', 'dx के साथ M, dy के साथ N।'], ['∂M/∂y = 2x , ∂N/∂x = 2x', 'Equal, so it is exact.', 'बराबर हैं, इसलिए यथार्थ है।'], ['∫ 2xy dx = x^2y', 'Integrate M in x, with y constant.', 'y को अचर मानकर M का x में समाकलन करो।'], ['x^2y + 3y = C', 'Add the y-only terms from N.', 'N से केवल y वाले पद जोड़ो।']),
    ['M dx + N dy = 0 is exact when ∂M/∂y = ∂N/∂x. Then some F(x, y) = C is the solution. Integrate M in x and add the y-only terms of N.', 'M dx + N dy = 0 तब यथार्थ है जब ∂M/∂y = ∂N/∂x। तब हल F(x, y) = C है। M का x में समाकलन करो और N के केवल y वाले पद जोड़ो।'],
    ['Contour lines on a map: walking along one, your height F never changes.', 'नक्शे की समोच्च रेखाएँ: एक पर चलते रहो तो ऊँचाई F नहीं बदलती।'],
    ['Check your F by taking both partial derivatives. ∂F/∂x must give M and ∂F/∂y must give N.', 'F की जाँच दोनों आंशिक अवकलजों से करो। ∂F/∂x से M और ∂F/∂y से N मिलना चाहिए।'],
    ['Differentiate the dx part in y and the dy part in x. Are they equal?', 'dx वाले भाग का y में और dy वाले भाग का x में अवकलन करो। क्या दोनों बराबर हैं?'], OPEN);
  add('de_second', { k: 'ode2', b: 0, c: 4 },
    ["Try $y = e^{mx}$. The equation turns into a quadratic in m. Two real roots give two exponentials. Imaginary roots ±wi give cos wx and sin wx.", '$y = e^{mx}$ मानो। समीकरण m का द्विघात बन जाता है। दो वास्तविक मूलों से दो घातीय पद। काल्पनिक मूल ±wi से cos wx और sin wx।'],
    ['A weight on a spring bounces: imaginary roots. In thick oil it only creeps back: real roots.', 'स्प्रिंग पर लटका भार उछलता है: काल्पनिक मूल। गाढ़े तेल में वह धीरे-धीरे लौटता है: वास्तविक मूल।'],
    ["Swap y'' for $m^2$, y' for m and y for 1. Solve the quadratic. Then write the solution from the kind of roots you get.", "y'' की जगह $m^2$, y' की जगह m, y की जगह 1 लिखो। द्विघात हल करो। फिर मूलों के प्रकार से हल लिखो।"],
    ['Write the quadratic in m first.', 'पहले m का द्विघात लिखो।'],
    ['Change the two numbers. When does it swing, and when does it die away?', 'दोनों संख्याएँ बदलो। कब झूलता है, कब शांत होता है?']);
  add('de_particular', cards(["y'' + y' + 2y = 8 e^{x}", 'The right side is an exponential.', 'दायाँ पक्ष घातीय है।'], ['y = K e^{x}', 'Try the same shape with an unknown number.', 'वही रूप, अज्ञात संख्या के साथ मानो।'], ['(1 + 1 + 2) K e^{x} = 8 e^{x}', 'Put it into the equation.', 'समीकरण में रखो।'], ['K = 2 , y = 2 e^{x}', 'Match the two sides.', 'दोनों ओर मिलाओ।']),
    ['To find one solution when the right side is not 0, guess the same kind of function with unknown numbers. Put it in and match both sides.', 'दायाँ पक्ष 0 न हो तो एक हल के लिए उसी तरह का फलन अज्ञात संख्याओं के साथ मानो। रखो और दोनों ओर मिलाओ।'],
    ['Pushing a swing steadily: after a while it moves to the rhythm of your push.', 'झूले को एक लय में धक्का दो: कुछ देर बाद वह तुम्हारी लय में चलता है।'],
    ['Match the guess to the right side: a constant → K, a line → Kx + M, $e^{ax}$ → $K e^{ax}$, sin or cos → both sin and cos.', 'दाएँ पक्ष के अनुसार मानो: अचर → K, रेखा → Kx + M, $e^{ax}$ → $K e^{ax}$, sin या cos → sin और cos दोनों।'],
    ['What kind of function is on the right? Try the same kind.', 'दाएँ पक्ष में कैसा फलन है? वैसा ही मानो।'], OPEN);
  add('laplace', { k: 'table', rows: [['1', '1/s'], ['t', '1/{s^2}'], ['t^2', '2/{s^3}'], ['e^{at}', '1/{s - a}'], ['t e^{at}', '1/{(s - a)^2}'], ['sin at', 'a/{s^2 + a^2}'], ['cos at', 's/{s^2 + a^2}']] },
    ['The Laplace transform turns a function of t into a function of s, and turns calculus into algebra. Learn the short table. Multiplying by $e^{at}$ replaces s by s − a.', 'लाप्लास रूपांतर t के फलन को s के फलन में और कलन को बीजगणित में बदलता है। छोटी तालिका याद करो। $e^{at}$ से गुणा करने पर s की जगह s − a आता है।'],
    ['Like using logs to turn multiplying into adding: move to an easier world, work there, and come back.', 'जैसे लघुगणक गुणा को जोड़ में बदलता है: आसान दुनिया में जाओ, वहाँ काम करो, फिर लौट आओ।'],
    ['Do it in two steps. First ignore the exponential and transform the rest. Then change every s to s − a.', 'दो चरण में करो। पहले घातीय पद को छोड़कर बाकी का रूपांतर लो। फिर हर s को s − a कर दो।'],
    ['Which row of the table does it look like?', 'यह तालिका की किस पंक्ति जैसा दिखता है?'],
    ['Cover the right side in your mind. Tap a row to check.', 'दायाँ भाग मन में सोचो। जाँचने के लिए पंक्ति पर टैप करो।']);
  add('laplace_inv', cards(['3/{(s - 1)(s - 4)}', 'No row of the table looks like this.', 'तालिका की कोई पंक्ति ऐसी नहीं दिखती।'], ['1/{s - 4} - 1/{s - 1}', 'Split it into partial fractions.', 'आंशिक भिन्नों में तोड़ो।'], ['e^{4t} - e^{t}', 'Now read each piece backwards from the table.', 'अब हर भाग को तालिका से उल्टा पढ़ो।']),
    ['Read the Laplace table from right to left. If the fraction is not in the table, split it into partial fractions first.', 'लाप्लास तालिका को दाएँ से बाएँ पढ़ो। भिन्न तालिका में न हो तो पहले आंशिक भिन्नों में तोड़ो।'],
    ['This is the trip back from the easier world, with your answer in hand.', 'यह आसान दुनिया से उत्तर लेकर लौटने का सफ़र है।'],
    ['Match the bottom first, then fix the number on top. For $10/{s^3}$: the table has $2/{s^3}$ for $t^2$, so you need 5 times that: $5t^2$.', 'पहले हर मिलाओ, फिर ऊपर की संख्या ठीक करो। $10/{s^3}$: तालिका में $t^2$ के लिए $2/{s^3}$ है, इसलिए 5 गुना: $5t^2$।'],
    ['Does the denominator match a row? If not, split it.', 'क्या हर किसी पंक्ति से मिलता है? नहीं तो उसे तोड़ो।'], OPEN);

  /* ---------- Matrices, vectors, linear algebra ---------- */
  add('matrix_ops', { k: 'matmul', A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] },
    ['To add matrices, add entries in the same place. To multiply, take a row of the first and a column of the second, multiply in pairs, and add.', 'आव्यूह जोड़ने के लिए एक ही जगह की संख्याएँ जोड़ो। गुणा के लिए पहले की पंक्ति और दूसरे का स्तंभ लो, जोड़ों में गुणा करो और जोड़ो।'],
    ['Quantities in a row, prices in a column: multiply and add to get the bill.', 'पंक्ति में मात्रा, स्तंभ में दाम: गुणा करके जोड़ो तो बिल बनता है।'],
    ['Use your fingers: the left hand slides along the row while the right hand slides down the column.', 'उँगलियों से करो: बायाँ हाथ पंक्ति पर चलता है, दायाँ हाथ स्तंभ पर नीचे।'],
    ['Which row and which column meet at the entry you want?', 'जो संख्या चाहिए वहाँ कौन-सी पंक्ति और कौन-सा स्तंभ मिलते हैं?'],
    ['Pick an entry of the answer and see what makes it.', 'उत्तर की एक संख्या चुनो और देखो वह किससे बनती है।']);
  add('determinant', { k: 'para', a: 3, b: 1, c: 1, d: 2 },
    ['For a 2 × 2 matrix the determinant is ad − bc. It is the area scale: how many times bigger shapes become. Zero means everything is squashed flat.', '2 × 2 आव्यूह का सारणिक ad − bc है। यह क्षेत्रफल का गुणक है: आकृतियाँ कितने गुना बड़ी होती हैं। शून्य यानी सब कुछ चपटा हो गया।'],
    ['A photo editor stretches a picture by a matrix. The determinant tells how the area changes.', 'फ़ोटो एडिटर चित्र को आव्यूह से खींचता है। सारणिक बताता है क्षेत्रफल कितना बदला।'],
    ['Draw the two diagonals. Multiply down the main one, multiply up the other, and subtract.', 'दोनों विकर्ण खींचो। मुख्य विकर्ण का गुणा करो, दूसरे का गुणा करो, और घटाओ।'],
    ['Work out ad and bc separately, with their signs.', 'ad और bc अलग-अलग निकालो, चिह्नों के साथ।'],
    ['Change the entries. When does the area become 0?', 'संख्याएँ बदलो। क्षेत्रफल कब 0 होता है?']);
  add('mat_inverse', cards(['A = [2,1;5,3]', 'We want the matrix that undoes A.', 'वह आव्यूह चाहिए जो A को उलट दे।'], ['det A = 6 - 5 = 1', 'It must not be 0.', 'यह 0 नहीं होना चाहिए।'], ['[3,-1;-5,2]', 'Swap a and d. Change the signs of b and c.', 'a और d की जगह बदलो। b और c के चिह्न बदलो।'], ['A^{-1} = 1/1 [3,-1;-5,2]', 'Divide by the determinant.', 'सारणिक से भाग दो।']),
    ['The inverse undoes a matrix. For $[a,b;c,d]$ it is $1/{ad - bc} [d,-b;-c,a]$. To solve AX = B, multiply by the inverse: $X = A^{-1} B$.', 'प्रतिलोम आव्यूह को उलट देता है। $[a,b;c,d]$ का प्रतिलोम $1/{ad - bc} [d,-b;-c,a]$ है। AX = B के लिए प्रतिलोम से गुणा करो: $X = A^{-1} B$।'],
    ['Lock and unlock: a message coded with A is read by using A inverse.', 'ताला और चाबी: A से छिपाया संदेश, A के प्रतिलोम से पढ़ा जाता है।'],
    ['Check it by multiplying. A times its inverse must give 1s on the diagonal and 0s elsewhere.', 'गुणा करके जाँचो। A गुणा प्रतिलोम से विकर्ण पर 1 और बाकी जगह 0 आना चाहिए।'],
    ['Find the determinant first.', 'पहले सारणिक निकालो।'], OPEN);
  add('vectors', { k: 'dot', a: [4, 1], b: [2, 3] },
    ['A vector has length and direction. The dot product multiplies matching parts and adds them. It is 0 exactly when the vectors are perpendicular.', 'सदिश में लंबाई और दिशा होती है। अदिश गुणनफल मेल खाते भाग गुणा करके जोड़ता है। वह ठीक तब 0 होता है जब सदिश लंबवत हों।'],
    ['Pushing a cart: only the part of your push along the road moves it forward.', 'ठेला धकेलना: धक्के का केवल सड़क की दिशा वाला भाग उसे आगे बढ़ाता है।'],
    ['Write the vectors one below the other, i under i, j under j. Multiply down each column, keep the signs, and add across.', 'सदिशों को एक के नीचे एक लिखो, i के नीचे i, j के नीचे j। हर स्तंभ का गुणा करो, चिह्न रखो, फिर जोड़ो।'],
    ['Line up the matching parts first.', 'पहले मेल खाते भाग आमने-सामने रखो।'],
    ['Turn one vector until the dot product is 0.', 'एक सदिश घुमाओ जब तक अदिश गुणनफल 0 न हो।']);
  add('row_reduce', cards(['[1,2,3;2,4,7]', 'How many rows carry new information?', 'कितनी पंक्तियाँ नई जानकारी देती हैं?'], ['R_2 - 2 R_1', 'Use the first row to clear the entry below it.', 'पहली पंक्ति से नीचे की संख्या शून्य करो।'], ['[1,2,3;0,0,1]', 'Row 2 is not all zero.', 'दूसरी पंक्ति पूरी शून्य नहीं है।'], ['rank = 2', 'Two rows survive.', 'दो पंक्तियाँ बचीं।']),
    ['Subtract multiples of one row from the others until you have a staircase of zeros. The rows that are not all zero give the rank. If a row says 0 = 5, the system has no solution.', 'एक पंक्ति के गुणज दूसरी से घटाओ जब तक शून्यों की सीढ़ी न बने। जो पंक्तियाँ पूरी शून्य नहीं, उनकी गिनती कोटि है। कोई पंक्ति 0 = 5 कहे तो हल नहीं है।'],
    ['Three witnesses, but one only repeats another. You really have two pieces of evidence: rank 2.', 'तीन गवाह, पर एक दूसरे की बात दोहराता है। असल में दो ही प्रमाण हैं: कोटि 2।'],
    ['Three cases for AX = B. Rank of A equals rank of the augmented matrix and the number of unknowns: one solution. Equal but smaller: endless solutions. Not equal: none.', 'AX = B की तीन स्थितियाँ। A और संवर्धित आव्यूह की कोटि, अज्ञातों की संख्या के बराबर: एक हल। बराबर पर कम: अनंत हल। बराबर नहीं: कोई हल नहीं।'],
    ['Is one row a multiple of another?', 'क्या एक पंक्ति दूसरी की गुणज है?'], OPEN);
  add('lin_indep', { k: 'para', a: 2, b: 1, c: 1, d: 3 },
    ['Vectors are dependent if one can be built from the others. Independent vectors each add a new direction. The number of independent ones is the dimension of the space they span.', 'सदिश आश्रित हैं यदि एक, दूसरों से बन सके। स्वतंत्र सदिश हर बार नई दिशा जोड़ते हैं। स्वतंत्र सदिशों की संख्या ही उनके समष्टि की विमा है।'],
    ['Red, blue and purple paint: purple can be mixed from the others, so it is not a new colour.', 'लाल, नीला और बैंगनी रंग: बैंगनी बाकी दो से बन जाता है, इसलिए वह नया रंग नहीं।'],
    ['Put the vectors into a matrix as rows. If the determinant is 0, or the rank is less than the number of vectors, they are dependent.', 'सदिशों को पंक्तियों के रूप में आव्यूह में रखो। सारणिक 0 हो, या कोटि सदिशों की संख्या से कम हो, तो वे आश्रित हैं।'],
    ['Can you make one vector from multiples of the others?', 'क्या एक सदिश बाकी के गुणजों से बन सकता है?'],
    ['The two arrows are the rows. Make the area 0: they point along one line.', 'दोनों तीर पंक्तियाँ हैं। क्षेत्रफल 0 करो: दोनों एक ही रेखा पर हैं।']);
  add('eigen', { k: 'eig', A: [[3, 1], [1, 3]] },
    ['Most vectors change direction when a matrix acts on them. A few only stretch. That stretch factor is an eigenvalue λ. Find it from $det(A - λI) = 0$.', 'आव्यूह लगने पर ज़्यादातर सदिश दिशा बदलते हैं। कुछ केवल खिंचते हैं। वह खिंचाव गुणक आइगेनमान λ है। उसे $det(A - λI) = 0$ से निकालो।'],
    ['Every bridge has natural vibration speeds. They are eigenvalues, and engineers must know them.', 'हर पुल की अपनी कंपन दरें होती हैं। वे आइगेनमान हैं, और इंजीनियरों को पता होनी चाहिए।'],
    ['For 2 × 2 there is a shortcut: two numbers whose sum is the trace (a + d) and whose product is the determinant.', '2 × 2 के लिए छोटा रास्ता: दो संख्याएँ जिनका योग विकर्ण का योग (a + d) हो और गुणनफल सारणिक।'],
    ['Find the trace and the determinant first.', 'पहले विकर्ण का योग और सारणिक निकालो।'],
    ['Turn the arrow until both arrows lie on one line.', 'तीर घुमाओ जब तक दोनों तीर एक रेखा पर न आ जाएँ।']);
  add('eigvec', { k: 'eig', A: [[2, 1], [2, 3]] },
    ['For each eigenvalue λ, solve $(A - λI)v = 0$ for the direction v. If you use the eigenvectors as new axes, the matrix becomes diagonal, with the eigenvalues on it.', 'हर आइगेनमान λ के लिए $(A - λI)v = 0$ से दिशा v निकालो। आइगेनसदिशों को नए अक्ष बनाओ तो आव्यूह विकर्ण बन जाता है, जिस पर आइगेनमान होते हैं।'],
    ['Early Google search ranked pages using an eigenvector of a huge matrix of links.', 'शुरुआती Google खोज, लिंक के विशाल आव्यूह के आइगेनसदिश से पन्नों को क्रम देती थी।'],
    ['Set the first entry to 1 and call the second k. The first row of Av = λv then gives k directly.', 'पहली संख्या 1 रखो और दूसरी को k कहो। Av = λv की पहली पंक्ति से k सीधे मिल जाता है।'],
    ['Multiply the first row by (1, k). What must it equal?', 'पहली पंक्ति को (1, k) से गुणा करो। वह किसके बराबर होना चाहिए?'],
    ['Find both directions where the arrow only stretches.', 'वे दोनों दिशाएँ ढूँढो जहाँ तीर केवल खिंचता है।']);

  /* ---------- Numerical methods, Fourier ---------- */
  add('newton', { k: 'newton' },
    ["Guess a root. Slide down the touching line to the x-axis. That is a better guess: $x_1 = x_0 - {f(x_0)}/{f'(x_0)}$. Bisection is slower but safe: keep halving the interval that holds the root.", "मूल का अनुमान लगाओ। स्पर्श रेखा से x-अक्ष तक उतरो। यह बेहतर अनुमान है: $x_1 = x_0 - {f(x_0)}/{f'(x_0)}$। द्विभाजन धीमा पर सुरक्षित है: मूल वाले अंतराल को आधा करते जाओ।"],
    ['Finding a page in a dictionary by opening the middle and choosing a half is bisection.', 'शब्दकोश को बीच से खोलकर आधा चुनते जाना द्विभाजन है।'],
    ['For $x^2 = N$, Newton’s step is simply the average of x and N/x. For N = 2 from 1: the average of 1 and 2 is 1.5.', '$x^2 = N$ के लिए न्यूटन का चरण बस x और N/x का औसत है। N = 2, शुरुआत 1: 1 और 2 का औसत 1.5।'],
    ['Work out f and its slope at the guess.', 'अनुमान पर f और उसका ढाल निकालो।'],
    ['Take steps and watch how fast it closes in.', 'कदम लो और देखो कितनी तेज़ी से पास आता है।']);
  add('interp', { k: 'interp', a: 1, b: 4, c: 3 },
    ['Interpolation draws a curve through known points to estimate values between them. Two points give a line, three give a parabola. Divided differences build it up step by step.', 'अंतर्वेशन ज्ञात बिंदुओं से वक्र गुज़ारकर बीच के मान बताता है। दो बिंदुओं से रेखा, तीन से परवलय। विभाजित अंतर इसे कदम-कदम बनाते हैं।'],
    ['The temperature was 20° at 6 am and 26° at 9 am. At 7 am it was probably near 22°.', 'सुबह 6 बजे 20° और 9 बजे 26° था। 7 बजे शायद 22° के पास था।'],
    ['Make a table of differences. First differences, then differences of those. For a parabola the second row stays constant.', 'अंतरों की तालिका बनाओ। पहले अंतर, फिर उनके अंतर। परवलय में दूसरी पंक्ति एक जैसी रहती है।'],
    ['Write the differences between neighbouring values.', 'पास-पास के मानों के अंतर लिखो।'],
    ['Move the three points. The curve always passes through them.', 'तीनों बिंदु खिसकाओ। वक्र हमेशा उनसे गुज़रता है।']);
  add('num_integ', { k: 'trap', n: 2 },
    ['When you cannot integrate exactly, add up simple shapes. Trapezoids: ends count once, middle values twice, times h/2. Simpson: weights 1, 4, 1, times h/3.', 'सटीक समाकलन न हो सके तो सरल आकृतियाँ जोड़ो। समलंब: सिरे एक बार, बीच के दो बार, गुणा h/2। सिम्पसन: भार 1, 4, 1, गुणा h/3।'],
    ['A surveyor finds a pond’s area from its width measured every 5 metres.', 'सर्वेक्षक हर 5 मीटर पर चौड़ाई नापकर तालाब का क्षेत्रफल निकालता है।'],
    ['Simpson fits a parabola over each pair of strips. So it needs an even number of strips, with weights 1, 4, 2, 4, 1.', 'सिम्पसन हर दो पट्टियों पर परवलय बैठाता है। इसलिए पट्टियाँ सम संख्या में हों, भार 1, 4, 2, 4, 1।'],
    ['Write the weights above the values first.', 'पहले मानों के ऊपर भार लिखो।'],
    ['Use more strips. How quickly does the gap close?', 'पट्टियाँ बढ़ाओ। अंतर कितनी जल्दी घटता है?']);
  add('euler_step', { k: 'euler', n: 2 },
    ['Start at the known point. Work out the slope, walk a small step h along it, and repeat: $y_1 = y_0 + h f(x_0, y_0)$. Runge–Kutta averages two or more slopes, so it is more accurate.', 'ज्ञात बिंदु से शुरू करो। ढाल निकालो, उस पर छोटा कदम h चलो, और दोहराओ: $y_1 = y_0 + h f(x_0, y_0)$। रुंगे–कुट्टा दो या अधिक ढालों का औसत लेता है, इसलिए ज़्यादा सटीक है।'],
    ['Walking in fog with a compass: check the direction, take a few steps, check again.', 'कोहरे में कंपास से चलना: दिशा देखो, कुछ कदम चलो, फिर देखो।'],
    ['Make a table with columns x, y, slope, h × slope. Each new y is the old y plus the last column.', 'तालिका बनाओ: x, y, ढाल, h × ढाल। हर नया y = पुराना y + आख़िरी स्तंभ।'],
    ['What is the slope at the starting point?', 'शुरुआती बिंदु पर ढाल कितना है?'],
    ['Take more, smaller steps. The path hugs the true curve.', 'ज़्यादा और छोटे कदम लो। रास्ता असली वक्र के पास आता है।']);
  add('fourier', { k: 'square', n: 1 },
    ['Any reasonable repeating function can be built from sines and cosines. The coefficients say how much of each. Odd functions need only sines, even functions only cosines.', 'कोई भी सामान्य दोहराने वाला फलन sin और cos से बन सकता है। गुणांक बताते हैं किसका कितना हिस्सा। विषम फलन को केवल sin, सम फलन को केवल cos चाहिए।'],
    ['An equaliser in a music app shows sound as a mix of low and high notes. That mix is a Fourier picture.', 'म्यूज़िक ऐप का इक्वलाइज़र ध्वनि को नीचे और ऊँचे सुरों के मिश्रण में दिखाता है। वही फूरिये का चित्र है।'],
    ['Always test even or odd first. Replace x by −x. Same value: even, so all $b_n = 0$. Opposite value: odd, so all $a_n = 0$.', 'पहले सम या विषम जाँचो। x की जगह −x रखो। मान वही: सम, सभी $b_n = 0$। मान उल्टा: विषम, सभी $a_n = 0$।'],
    ['Is the function even, odd or neither?', 'फलन सम है, विषम है या कोई नहीं?'],
    ['Add more sine waves and watch a square wave appear.', 'और sin तरंगें जोड़ो और देखो वर्ग तरंग कैसे बनती है।']);
})(globalThis.BT = globalThis.BT || {});

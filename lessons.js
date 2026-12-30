/* ============================================================================
   lessons.js  -  A short lesson for every skill, in English and Hindi.

     idea   the explanation, two or three sentences
     real   where it shows up in everyday life
     alt    a different way to see it, used if the first try does not work
     nudge  a gentle first hint for a problem on this skill
     w      which interactive picture to show, with its settings
     tryIt  what to do with the picture

   The worked example, the common mistake and the practice questions are made
   by items.js, so they are always consistent with the checker.

   The Hindi text should be reviewed by a fluent speaker before a pilot.
   ========================================================================== */
(function (BT) {
  'use strict';
  const L = {};
  const T = (en, hi) => ({ en, hi });
  const add = (id, w, idea, real, alt, nudge, tryIt) => { L[id] = { w, idea, real, alt, nudge, tryIt }; };

  add('mult', { k: 'array', a: 6, b: 7 },
    T('Multiplying is counting equal groups quickly. $6 * 7$ means 6 rows with 7 in each. If you forget a fact, split it into two you know.', 'गुणा यानी बराबर समूहों को जल्दी गिनना। $6 * 7$ का मतलब 6 पंक्तियाँ, हर एक में 7। कोई पहाड़ा भूल जाओ तो उसे दो आसान भागों में तोड़ लो।'),
    T('Eggs in a tray, seats in a bus, tiles on a floor: rows times columns.', 'ट्रे में अंडे, बस की सीटें, फ़र्श की टाइलें: पंक्ति गुणा स्तंभ।'),
    T('Use 5 as a resting point. For $7 * 8$: five 8s are 40, two more 8s are 16, so 56.', '5 को सहारा बनाओ। $7 * 8$ के लिए: पाँच 8 यानी 40, दो और 8 यानी 16, कुल 56।'),
    T('Split one of the numbers into 5 and the rest.', 'किसी एक संख्या को 5 और बाकी में तोड़ो।'),
    T('Change the rows and columns. The dark part is the "5 rows" you can lean on.', 'पंक्तियाँ और स्तंभ बदलो। गहरा भाग वे "5 पंक्तियाँ" हैं जिनका सहारा ले सकते हो।'));

  add('int_add', { k: 'numline', a: -3, b: 5 },
    T('Think of a number line. Adding moves you right. Subtracting moves you left. Subtracting a negative turns you around, so you move right.', 'संख्या रेखा सोचो। जोड़ने पर दाएँ चलते हैं, घटाने पर बाएँ। ऋण संख्या घटाने पर दिशा पलट जाती है, इसलिए दाएँ चलते हैं।'),
    T('Owing ₹3 is −3. If you then earn ₹5, you pay off the debt and have ₹2 left: $-3 + 5 = 2$.', '₹3 का उधार यानी −3। फिर ₹5 कमाओ तो उधार चुकाकर ₹2 बचते हैं: $-3 + 5 = 2$।'),
    T('Think of a lift. Basement 3 is −3. Going up 5 floors brings you to floor 2. Going down is subtracting.', 'लिफ़्ट सोचो। तहख़ाना 3 यानी −3। 5 मंज़िल ऊपर जाओ तो मंज़िल 2 पर पहुँचोगे। नीचे जाना यानी घटाना।'),
    T('Mark the first number on a number line. Which way should you move?', 'पहली संख्या को संख्या रेखा पर रखो। किस ओर चलना है?'),
    T('Set the start and the move. Try to land exactly on 0.', 'शुरुआत और चाल बदलो। ठीक 0 पर पहुँचने की कोशिश करो।'));

  add('int_mul', { k: 'signs', a: -2 },
    T('Same signs give a positive answer. Different signs give a negative one. The size of the answer is the ordinary multiplication fact.', 'चिह्न एक जैसे हों तो उत्तर धन। चिह्न अलग हों तो उत्तर ऋण। मान वही रहता है जो साधारण पहाड़े में आता है।'),
    T('If you lose ₹2 a day, then 3 days from now you are at −6. Three days ago, which is −3, you were ₹6 better off: $(-3) * (-2) = 6$.', 'रोज़ ₹2 का नुकसान हो तो 3 दिन बाद −6। 3 दिन पहले (−3) तुम्हारे पास ₹6 ज़्यादा थे: $(-3) * (-2) = 6$।'),
    T('Follow the pattern: $2 * (-3) = -6$, $1 * (-3) = -3$, $0 * (-3) = 0$. Each step goes up by 3, so $(-1) * (-3)$ must be 3.', 'पैटर्न देखो: $2 * (-3) = -6$, $1 * (-3) = -3$, $0 * (-3) = 0$। हर कदम पर 3 बढ़ता है, इसलिए $(-1) * (-3)$ का मान 3 ही होगा।'),
    T('Count the minus signs first. Is that an even or an odd number?', 'पहले ऋण चिह्न गिनो। संख्या सम है या विषम?'),
    T('Slide the multiplier from positive to negative and watch the answer cross zero.', 'गुणक को धन से ऋण की ओर ले जाओ और देखो उत्तर शून्य को कैसे पार करता है।'));

  add('lcm', { k: 'multiples', a: 4, b: 6 },
    T('A multiple of 6 is any number in the table of 6. The LCM of 4 and 6 is the first number that appears in both tables. That number works as a common denominator.', '6 का गुणज यानी 6 के पहाड़े की कोई भी संख्या। 4 और 6 का LCM वह पहली संख्या है जो दोनों पहाड़ों में आती है। वही समान हर बनती है।'),
    T('One bus leaves every 4 minutes and another every 6. They leave together again after 12 minutes.', 'एक बस हर 4 मिनट पर और दूसरी हर 6 मिनट पर निकलती है। दोनों फिर 12 मिनट बाद साथ निकलेंगी।'),
    T('Say the table of the bigger number and stop as soon as the smaller number divides it. For 4 and 6: 6 no, 12 yes. Done.', 'बड़ी संख्या का पहाड़ा बोलो और जैसे ही छोटी संख्या पूरा भाग दे, रुक जाओ। 4 और 6 के लिए: 6 नहीं, 12 हाँ। बस।'),
    T('Say the table of the bigger number. Which is the first one the smaller number divides?', 'बड़ी संख्या का पहाड़ा बोलो। पहली कौन-सी संख्या है जिसे छोटी संख्या पूरा भाग दे?'),
    T('Pull the slider until the two rows end at the same place.', 'स्लाइडर तब तक खींचो जब तक दोनों पंक्तियाँ एक ही जगह ख़त्म न हों।'));

  add('order_ops', { k: 'ops' },
    T('A calculation is not read like a sentence. Brackets come first, then powers, then × and ÷, and last + and −.', 'गणना को वाक्य की तरह बाएँ से दाएँ नहीं पढ़ते। पहले कोष्ठक, फिर घात, फिर × और ÷, और आख़िर में + और −।'),
    T('One samosa for ₹10 and 3 teas at ₹5 each is $10 + 3 * 5 = 25$. You pay for the teas as a group.', '₹10 का एक समोसा और ₹5 वाली 3 चाय: $10 + 3 * 5 = 25$। चाय का हिसाब एक साथ होता है।'),
    T('Draw a box around every × or ÷ part. Work out each box, then add and subtract what is left.', 'हर × या ÷ वाले भाग पर एक डिब्बा बनाओ। पहले हर डिब्बा हल करो, फिर जो बचे उसे जोड़ो-घटाओ।'),
    T('Is there a bracket, a power or a multiplication that must be done before anything else?', 'क्या कोई कोष्ठक, घात या गुणा है जो सबसे पहले होना चाहिए?'),
    T('Tap the operation that should be done first.', 'उस संक्रिया पर टैप करो जो पहले होनी चाहिए।'));

  add('frac_equiv', { k: 'bars', n: 2, d: 3 },
    T('Cutting every piece into smaller equal parts gives more pieces, but the shaded amount stays the same. So you can multiply the top and bottom by the same number.', 'हर टुकड़े को बराबर छोटे भागों में काटने से टुकड़े बढ़ते हैं, पर रंगा हुआ हिस्सा उतना ही रहता है। इसलिए अंश और हर को एक ही संख्या से गुणा कर सकते हैं।'),
    T('Half a roti is the same amount whether it is 1 piece of 2 or 2 pieces of 4.', 'आधी रोटी उतनी ही है, चाहे 2 में से 1 टुकड़ा हो या 4 में से 2।'),
    T('Multiplying by $3/3$ is multiplying by 1, and that never changes a value. $2/3 * 3/3 = 6/9$.', '$3/3$ से गुणा यानी 1 से गुणा, और उससे मान नहीं बदलता। $2/3 * 3/3 = 6/9$।'),
    T('What was the bottom multiplied by? Do the same to the top.', 'हर को किससे गुणा किया गया? अंश के साथ भी वही करो।'),
    T('Cut the pieces smaller. Does the shaded length ever change?', 'टुकड़ों को और छोटा काटो। क्या रंगी हुई लंबाई कभी बदलती है?'));

  add('frac_add', { k: 'baradd', a: [1, 2], b: [1, 3] },
    T('You can only count pieces together when they are the same size. So first rewrite both fractions with a common denominator, then add or subtract the tops.', 'टुकड़े साथ तभी गिने जा सकते हैं जब वे एक ही आकार के हों। इसलिए पहले दोनों भिन्नों का हर समान करो, फिर अंश जोड़ो या घटाओ।'),
    T('Half a litre of milk and a third of a litre: measure both in sixths, 3 and 2, to get $5/6$ litre.', 'आधा लीटर और एक तिहाई लीटर दूध: दोनों को छठे भाग में नापो, 3 और 2, कुल $5/6$ लीटर।'),
    T('Think of money. You cannot add 1 half-rupee coin and 1 ten-paisa coin and call it 2. Change both into paise first.', 'पैसे सोचो। 1 अठन्नी और 1 दस पैसे को जोड़कर "2" नहीं कह सकते। पहले दोनों को पैसों में बदलो।'),
    T('Are the pieces the same size? What size would suit both?', 'क्या टुकड़े एक आकार के हैं? कौन-सा आकार दोनों पर बैठेगा?'),
    T('Change how finely both bars are cut until every shaded part fills whole pieces.', 'दोनों पट्टियों को तब तक काटो जब तक हर रंगा भाग पूरे टुकड़ों में न आ जाए।'));

  add('frac_mul', { k: 'area', a: [2, 3], b: [3, 4] },
    T('"Of" means multiply. Half of a third is $1/2 * 1/3$. Multiply the tops and the bottoms. To divide, turn the second fraction over and multiply.', '"का" यानी गुणा। एक तिहाई का आधा यानी $1/2 * 1/3$। अंश से अंश, हर से हर का गुणा करो। भाग देना हो तो दूसरी भिन्न पलटकर गुणा करो।'),
    T('Two thirds of a field is watered, and three quarters of that has wheat. Watered wheat covers $2/3 * 3/4 = 1/2$ of the field.', 'खेत का दो तिहाई सींचा गया और उसके तीन चौथाई में गेहूँ है। सींचा हुआ गेहूँ खेत का $2/3 * 3/4 = 1/2$ है।'),
    T('Dividing asks "how many fit?". How many quarter-litre cups fill 2 litres? $2 ÷ 1/4 = 2 * 4 = 8$.', 'भाग पूछता है "कितने समाएँगे?" 2 लीटर में चौथाई लीटर के कितने गिलास? $2 ÷ 1/4 = 2 * 4 = 8$।'),
    T('Is it × or ÷? For ÷, turn the second fraction over first.', '× है या ÷? ÷ हो तो पहले दूसरी भिन्न को पलटो।'),
    T('Change both fractions. The overlap is the answer.', 'दोनों भिन्न बदलो। जहाँ दोनों रंग मिलते हैं, वही उत्तर है।'));

  add('like_terms', { k: 'tiles', x: 3, c: 2 },
    T('Terms with the same letter part can be added, because they count the same thing. $3x + 2x = 5x$. But $3x + 2$ stays as it is.', 'जिन पदों का अक्षर वाला भाग समान हो वे जुड़ते हैं, क्योंकि वे एक ही चीज़ गिनते हैं। $3x + 2x = 5x$। पर $3x + 2$ वैसा ही रहता है।'),
    T('3 bags of rice and 2 bags of rice are 5 bags. 3 bags of rice and 2 kg of sugar are still two different things.', 'चावल के 3 थैले और 2 थैले मिलकर 5 थैले। पर चावल के 3 थैले और 2 किलो चीनी दो अलग चीज़ें ही रहेंगी।'),
    T('Test it with a number. If $x = 10$, then $3x + 2 = 32$, but $5x = 50$. They are not equal, so $3x + 2$ is not $5x$.', 'संख्या रखकर जाँचो। $x = 10$ हो तो $3x + 2 = 32$, पर $5x = 50$। बराबर नहीं हैं, इसलिए $3x + 2$ और $5x$ एक नहीं।'),
    T('Underline the terms that have exactly the same letter part.', 'जिन पदों का अक्षर वाला भाग बिल्कुल समान है, उनके नीचे रेखा खींचो।'),
    T('Add and remove tiles. Long tiles and small tiles never merge.', 'टाइलें जोड़ो और हटाओ। लंबी और छोटी टाइलें कभी आपस में नहीं मिलतीं।'));

  add('distribute', { k: 'rect', a: 3, b: 4 },
    T('The number outside a bracket multiplies everything inside. $3(x + 4)$ is 3 groups of $x + 4$, which is $3x + 12$.', 'कोष्ठक के बाहर की संख्या अंदर की हर चीज़ से गुणा होती है। $3(x + 4)$ यानी $x + 4$ के 3 समूह, जो $3x + 12$ है।'),
    T('3 friends each buy a notebook and 4 pens. Together that is 3 notebooks and 12 pens, not 3 notebooks and 4 pens.', '3 दोस्त एक-एक कॉपी और 4-4 पेन लेते हैं। कुल 3 कॉपियाँ और 12 पेन, न कि 3 कॉपियाँ और 4 पेन।'),
    T('Write it out: $3(x + 4) = (x + 4) + (x + 4) + (x + 4)$. Now count the x’s and count the 4s.', 'पूरा लिखो: $3(x + 4) = (x + 4) + (x + 4) + (x + 4)$। अब x गिनो और 4 गिनो।'),
    T('Draw an arrow from the outside number to every term inside.', 'बाहर की संख्या से अंदर के हर पद तक तीर बनाओ।'),
    T('Change the sides of the rectangle. The two areas are the two terms.', 'आयत की भुजाएँ बदलो। दोनों क्षेत्रफल ही दोनों पद हैं।'));

  add('eq_onestep', { k: 'balance', eq: 'x + 3 = 8', steps: [{ to: 'x = 5', ok: ['Take 3 from both sides', 'दोनों ओर से 3 घटाओ'], bad: [['Add 3 to both sides', 'दोनों ओर 3 जोड़ो', 'x + 6 = 11'], ['Take 3 from the left only', 'केवल बाईं ओर से 3 घटाओ', 'tilt']] }] },
    T('An equation is a balance. To free x, do the opposite of what was done to it, on both sides. Undo + with −, and × with ÷.', 'समीकरण एक तराज़ू है। x को अकेला करने के लिए दोनों ओर उल्टी क्रिया करो। + को − से हटाओ, और × को ÷ से।'),
    T('Someone added ₹3 to your money and now you have ₹8. To find the start, take the 3 away.', 'किसी ने तुम्हारे पैसों में ₹3 जोड़े और अब ₹8 हैं। शुरुआत जानने के लिए 3 हटाओ।'),
    T('Read the equation as a question. $x/3 = 2$ asks: "what, shared among 3, gives 2 each?" That is 6.', 'समीकरण को सवाल की तरह पढ़ो। $x/3 = 2$ पूछता है: "क्या 3 में बाँटने पर 2-2 मिलता है?" उत्तर 6।'),
    T('What has been done to x? Do the opposite to both sides.', 'x के साथ क्या किया गया है? दोनों ओर उसका उल्टा करो।'),
    T('Pick a move. A fair move keeps the scale level.', 'एक चाल चुनो। सही चाल तराज़ू को सीधा रखती है।'));

  add('eq_twostep', { k: 'balance', eq: '2x + 3 = 11', steps: [{ to: '2x = 8', ok: ['Take 3 from both sides', 'दोनों ओर से 3 घटाओ'], bad: [['Divide only 2x by 2', 'केवल 2x को 2 से भाग दो', 'tilt'], ['Add 3 to both sides', 'दोनों ओर 3 जोड़ो', '2x + 6 = 14']] }, { to: 'x = 4', ok: ['Divide both sides by 2', 'दोनों ओर 2 से भाग दो'], bad: [['Take 2 from both sides', 'दोनों ओर से 2 घटाओ', '2x - 2 = 6'], ['Divide the right side only', 'केवल दाईं ओर भाग दो', 'tilt']] }] },
    T('Undo the steps in reverse order. In $2x + 3$, x was multiplied by 2 and then 3 was added. So first remove the 3, then divide by 2.', 'चरणों को उल्टे क्रम में हटाओ। $2x + 3$ में x को पहले 2 से गुणा किया, फिर 3 जोड़ा। इसलिए पहले 3 हटाओ, फिर 2 से भाग दो।'),
    T('Socks go on before shoes, so shoes come off first. The last thing done is the first thing undone.', 'पहले मोज़े पहनते हैं, फिर जूते। उतारते समय पहले जूते। जो आख़िर में हुआ, वही पहले हटता है।'),
    T('Cover the x part with your hand. In $2x + 3 = 11$, something plus 3 is 11, so the hidden part is 8. Then $2x = 8$ gives 4.', 'x वाले भाग को हाथ से ढक लो। $2x + 3 = 11$ में कुछ और 3 मिलकर 11 है, यानी ढका भाग 8। फिर $2x = 8$ से 4।'),
    T('Which number is furthest from x? Remove that one first.', 'x से सबसे दूर कौन-सी संख्या है? पहले उसे हटाओ।'),
    T('Pick the moves that free x in two steps.', 'दो चरणों में x को अकेला करने वाली चालें चुनो।'));

  add('eq_multi', { k: 'balance', eq: '5x + 2 = 3x + 10', steps: [{ to: '2x + 2 = 10', ok: ['Take 3x from both sides', 'दोनों ओर से 3x घटाओ'], bad: [['Add 5x and 3x', '5x और 3x को जोड़ो', 'tilt'], ['Move 3x across as it is', '3x को वैसे ही दूसरी ओर ले जाओ', 'tilt']] }, { to: '2x = 8', ok: ['Take 2 from both sides', 'दोनों ओर से 2 घटाओ'], bad: [['Divide only 2x by 2', 'केवल 2x को 2 से भाग दो', 'tilt']] }, { to: 'x = 4', ok: ['Divide both sides by 2', 'दोनों ओर 2 से भाग दो'], bad: [['Take 2 from both sides', 'दोनों ओर से 2 घटाओ', '2x - 2 = 6']] }] },
    T('First open any brackets. Then take the smaller x term away from both sides, so x is left on one side only. What remains is a two-step equation.', 'पहले कोष्ठक खोलो। फिर छोटा x वाला पद दोनों ओर से घटाओ, ताकि x एक ही ओर बचे। जो बचता है वह दो चरण का समीकरण है।'),
    T('Two shops: ₹5 a page plus ₹2, or ₹3 a page plus ₹10. For how many pages is the cost equal? $5x + 2 = 3x + 10$.', 'दो दुकानें: ₹5 प्रति पेज और ₹2, या ₹3 प्रति पेज और ₹10। कितने पेज पर ख़र्च बराबर होगा? $5x + 2 = 3x + 10$।'),
    T('Picture 5 closed boxes and 2 coins on the left, 3 boxes and 10 coins on the right. Remove 3 boxes from both sides, then 2 coins. Two boxes balance 8 coins.', 'बाईं ओर 5 बंद डिब्बे और 2 सिक्के, दाईं ओर 3 डिब्बे और 10 सिक्के। दोनों ओर से 3 डिब्बे हटाओ, फिर 2 सिक्के। दो डिब्बे 8 सिक्कों के बराबर हैं।'),
    T('Open any brackets first. Then bring all the x terms to one side.', 'पहले कोष्ठक खोलो। फिर सभी x वाले पद एक ओर लाओ।'),
    T('Pick the moves that keep the scale level.', 'वे चालें चुनो जिनसे तराज़ू सीधा रहे।'));

  add('eq_frac', { k: 'balance', eq: 'x/4 + 1/2 = 5/4', steps: [{ to: 'x + 2 = 5', ok: ['Multiply every term by 4', 'हर पद को 4 से गुणा करो'], bad: [['Multiply only x/4 by 4', 'केवल x/4 को 4 से गुणा करो', 'tilt'], ['Multiply only the left side by 4', 'केवल बाईं ओर 4 से गुणा करो', 'tilt']] }, { to: 'x = 3', ok: ['Take 2 from both sides', 'दोनों ओर से 2 घटाओ'], bad: [['Add 2 to both sides', 'दोनों ओर 2 जोड़ो', 'x + 4 = 7']] }] },
    T('Find a number that every denominator divides, and multiply every term by it. The fractions disappear and an ordinary equation is left.', 'ऐसी संख्या ढूँढो जिसे हर एक हर (denominator) भाग दे, और हर पद को उससे गुणा करो। भिन्नें हट जाती हैं और साधारण समीकरण बचता है।'),
    T('A recipe uses half and quarter cups. Measure everything in quarter cups and you only deal with whole numbers.', 'किसी रेसिपी में आधे और चौथाई कप हैं। सब कुछ चौथाई कप में नापो तो केवल पूरी संख्याएँ बचती हैं।'),
    T('You can also keep the fractions. In $x/4 + 1/2 = 5/4$, take $1/2$ from both sides: $x/4 = 3/4$. So x is 3.', 'भिन्नें रखकर भी हल कर सकते हो। $x/4 + 1/2 = 5/4$ में दोनों ओर से $1/2$ घटाओ: $x/4 = 3/4$। इसलिए x = 3।'),
    T('What single number do all the denominators divide?', 'ऐसी कौन-सी एक संख्या है जिसे सभी हर भाग देते हैं?'),
    T('Pick the move that clears the fractions fairly.', 'वह चाल चुनो जो भिन्नों को सही ढंग से हटाए।'));

  add('factorise', { k: 'pair', p: 5, q: 6 },
    T('Factorising $x^2 + 5x + 6$ means finding two numbers that multiply to 6 and add to 5. Here they are 2 and 3, so it is $(x + 2)(x + 3)$.', '$x^2 + 5x + 6$ का गुणनखंड यानी ऐसी दो संख्याएँ ढूँढना जिनका गुणनफल 6 और योग 5 हो। यहाँ 2 और 3, इसलिए $(x + 2)(x + 3)$।'),
    T('You know a plot’s area and want the lengths of its sides. Factorising works back from area to sides.', 'ज़मीन का क्षेत्रफल पता है और भुजाएँ जाननी हैं। गुणनखंडन क्षेत्रफल से भुजाओं तक लौटना है।'),
    T('List the pairs that multiply to 6: 1 and 6, 2 and 3. Check each sum: 7, then 5. The second pair works.', '6 के जोड़े लिखो: 1 और 6, 2 और 3। योग जाँचो: 7, फिर 5। दूसरा जोड़ा सही है।'),
    T('List the pairs of numbers that multiply to give the last term.', 'आख़िरी पद देने वाले संख्याओं के जोड़े लिखो।'),
    T('Move the two numbers until both the product and the sum match.', 'दोनों संख्याएँ तब तक बदलो जब तक गुणनफल और योग दोनों मेल न खाएँ।'));

  add('quad_eq', { k: 'parabola', p: 1, q: 4 },
    T('If two things multiply to 0, one of them must be 0. So write the quadratic as two brackets and make each bracket zero in turn. That gives two answers.', 'दो चीज़ों का गुणनफल 0 हो तो कोई एक 0 होगी। इसलिए द्विघात को दो कोष्ठकों में लिखो और बारी-बारी से हर कोष्ठक को शून्य करो। दो उत्तर मिलते हैं।'),
    T('A thrown ball is at ground level twice: when it leaves and when it lands. Two moments, two answers.', 'फेंकी गई गेंद दो बार ज़मीन के स्तर पर होती है: निकलते समय और गिरते समय। दो पल, दो उत्तर।'),
    T('Check by putting the number back. For $(x - 2)(x - 3) = 0$, $x = 2$ gives $0 * (-1) = 0$. It works. $x = -2$ gives 20, so it does not.', 'संख्या वापस रखकर जाँचो। $(x - 2)(x - 3) = 0$ में $x = 2$ से $0 * (-1) = 0$, सही। $x = -2$ से 20, इसलिए गलत।'),
    T('Make one side 0, then split the other side into two brackets.', 'एक ओर 0 करो, फिर दूसरी ओर को दो कोष्ठकों में तोड़ो।'),
    T('Move the two answers and see where the curve crosses the x-axis.', 'दोनों उत्तर बदलो और देखो वक्र x-अक्ष को कहाँ काटता है।'));

  add('exp_basic', { k: 'power', a: 3, n: 2 },
    T('A power tells you how many times to multiply a number by itself. $2^4 = 2 * 2 * 2 * 2 = 16$. It is not $2 * 4$.', 'घात बताती है कि संख्या को अपने आप से कितनी बार गुणा करना है। $2^4 = 2 * 2 * 2 * 2 = 16$। यह $2 * 4$ नहीं है।'),
    T('You send a message to 3 friends and each sends it to 3 more. That is $3^2 = 9$ new people, then $3^3 = 27$.', 'तुम 3 दोस्तों को संदेश भेजते हो और हर एक 3 और को। यानी $3^2 = 9$ नए लोग, फिर $3^3 = 27$।'),
    T('Fold a paper: 2 layers, 4, 8, 16. Each fold doubles. Four folds is $2^4 = 16$, much more than 8.', 'काग़ज़ मोड़ो: 2 परतें, 4, 8, 16। हर मोड़ पर दोगुना। चार मोड़ यानी $2^4 = 16$, जो 8 से बहुत ज़्यादा है।'),
    T('Write the base out as many times as the power says.', 'घात जितनी बार कहती है, आधार को उतनी बार लिखो।'),
    T('Raise the power by one and see how quickly the value grows.', 'घात को एक-एक बढ़ाओ और देखो मान कितनी तेज़ी से बढ़ता है।'));

  add('exp_laws', { k: 'laws', a: 3, b: 2 },
    T('Count the factors. $x^3 * x^2$ is three x’s and two more, so $x^5$: add. Dividing cancels x’s: subtract. A power of a power is groups of groups: multiply.', 'गुणनखंड गिनो। $x^3 * x^2$ यानी तीन x और दो और x, यानी $x^5$: जोड़ो। भाग में x कटते हैं: घटाओ। घात की घात यानी समूहों के समूह: गुणा करो।'),
    T('Phone storage doubles: $2^{10}$ bytes is often called a kilobyte. $2^{10}$ of those is $2^{20}$, often called a megabyte. The powers were added.', 'फ़ोन की मेमोरी दोगुनी होती है: $2^{10}$ बाइट को अक्सर किलोबाइट कहते हैं। ऐसे $2^{10}$ यानी $2^{20}$, जिसे अक्सर मेगाबाइट कहते हैं। घातें जुड़ीं।'),
    T('If you forget the rule, test it with 2. $2^3 * 2^2 = 8 * 4 = 32 = 2^5$. So the powers add.', 'नियम भूल जाओ तो 2 से जाँचो। $2^3 * 2^2 = 8 * 4 = 32 = 2^5$। यानी घातें जुड़ती हैं।'),
    T('How many x’s are being multiplied altogether?', 'कुल कितने x का गुणा हो रहा है?'),
    T('Switch between the three laws and count the blocks.', 'तीनों नियम बदल-बदलकर देखो और डिब्बे गिनो।'));

  add('exp_neg', { k: 'ladder', a: 2 },
    T('Each time the power drops by 1, you divide by the base. Going 8, 4, 2, 1, the next steps are $1/2$, $1/4$. So $2^0 = 1$ and $2^{-2} = 1/4$.', 'घात 1 कम होने पर आधार से भाग देते हैं। 8, 4, 2, 1 के बाद $1/2$, $1/4$ आते हैं। इसलिए $2^0 = 1$ और $2^{-2} = 1/4$।'),
    T('A millimetre is $10^{-3}$ metre: one thousandth. A small length, not a negative one.', 'एक मिलीमीटर यानी $10^{-3}$ मीटर: एक हज़ारवाँ भाग। छोटी लंबाई, ऋण लंबाई नहीं।'),
    T('Use the law of division. $x^2 / x^5 = x^{-3}$. Cancelling directly leaves $1/x^3$. So they are the same thing.', 'भाग का नियम लगाओ। $x^2 / x^5 = x^{-3}$। सीधे काटने पर $1/x^3$ बचता है। यानी दोनों एक ही हैं।'),
    T('Rewrite the negative power as "one over" the positive power.', 'ऋण घात को "1 बटा धन घात" के रूप में लिखो।'),
    T('Walk down the ladder past zero. What happens to the value at each step?', 'सीढ़ी से शून्य के नीचे उतरो। हर कदम पर मान का क्या होता है?'));

  add('alg_simplify', { k: 'cancel' },
    T('You may cancel only what multiplies the whole top and the whole bottom. In $\u007Bx^2 + 3x\u007D/x$, first write the top as $x(x + 3)$. Then x cancels and $x + 3$ is left.', 'वही कटता है जो पूरे अंश और पूरे हर से गुणा हो। $\u007Bx^2 + 3x\u007D/x$ में पहले अंश को $x(x + 3)$ लिखो। फिर x कटता है और $x + 3$ बचता है।'),
    T('Three friends share a bill of ₹60 for food and ₹30 for tea. Each pays a third of both, not a third of the food and all of the tea.', 'तीन दोस्त ₹60 का खाना और ₹30 की चाय बाँटते हैं। हर कोई दोनों का तिहाई देता है, न कि खाने का तिहाई और पूरी चाय।'),
    T('Split the fraction: $\u007Bx^2 + 3x\u007D/x = \u007Bx^2\u007D/x + \u007B3x\u007D/x = x + 3$. Every term gets divided.', 'भिन्न को तोड़ो: $\u007Bx^2 + 3x\u007D/x = \u007Bx^2\u007D/x + \u007B3x\u007D/x = x + 3$। हर पद को भाग मिलता है।'),
    T('Factorise the top before you cancel anything.', 'कुछ भी काटने से पहले अंश का गुणनखंड करो।'),
    T('Put in different values of x. Which shortcut always matches the original?', 'x के अलग-अलग मान रखो। कौन-सा रूप हर बार मूल से मेल खाता है?'));

  add('substitute', { k: 'machine', rule: 'x^2 - 4', x: -3 },
    T('A letter holds the place of a number. Replace every x by the number, inside brackets, and then calculate in the right order.', 'अक्षर किसी संख्या की जगह रखता है। हर x की जगह संख्या को कोष्ठक में रखो, फिर सही क्रम में गणना करो।'),
    T('Auto fare: ₹15 per km plus ₹10 is $15x + 10$. For 4 km put $x = 4$: $15 * 4 + 10 = 70$.', 'ऑटो किराया: ₹15 प्रति किमी और ₹10 ऊपर से, यानी $15x + 10$। 4 किमी के लिए $x = 4$: $15 * 4 + 10 = 70$।'),
    T('Write the expression with empty brackets first: $( )^2 - 4$. Now drop the number into the gap: $(-3)^2 - 4 = 9 - 4 = 5$.', 'पहले खाली कोष्ठक के साथ लिखो: $( )^2 - 4$। अब संख्या को खाली जगह में डालो: $(-3)^2 - 4 = 9 - 4 = 5$।'),
    T('Rewrite the expression with brackets in place of x, then put the number in.', 'x की जगह कोष्ठक लगाकर व्यंजक लिखो, फिर संख्या रखो।'),
    T('Slide x into the negatives and watch what the square does.', 'x को ऋण में ले जाओ और देखो वर्ग का क्या होता है।'));

  add('functions', { k: 'machine', rule: '2x + 3', x: 4, f: true },
    T('A function is a rule: one number goes in, one number comes out. f(4) means "put 4 into the rule f". It is not f times 4.', 'फलन एक नियम है: एक संख्या अंदर जाती है, एक बाहर आती है। f(4) यानी "नियम f में 4 डालो"। यह f गुणा 4 नहीं है।'),
    T('A flour mill takes wheat in and gives flour out. The same input always gives the same output.', 'आटा चक्की में गेहूँ जाता है और आटा निकलता है। वही चीज़ डालो तो हर बार वही निकलता है।'),
    T('Read $f(x) = 2x + 3$ as "double it and add 3". Then f(4) is double 4 and add 3, which is 11. And f(x + 1) is double (x + 1) and add 3.', '$f(x) = 2x + 3$ को पढ़ो "दोगुना करो और 3 जोड़ो"। f(4) यानी 4 का दोगुना और 3, यानी 11। और f(x + 1) यानी (x + 1) का दोगुना और 3।'),
    T('Say the rule in words. What does it do to whatever is in the bracket?', 'नियम को शब्दों में बोलो। कोष्ठक में जो है उसके साथ क्या करता है?'),
    T('Feed numbers into the machine and predict what comes out.', 'मशीन में संख्याएँ डालो और अंदाज़ा लगाओ क्या निकलेगा।'));

  add('graph_read', { k: 'plane', m: 1, c: -2 },
    T('Every point on a graph is a pair: how far across (x), then how far up or down (y). To read y for a given x, go along the x-axis first, then straight to the line.', 'ग्राफ़ का हर बिंदु एक जोड़ा है: कितना दाएँ-बाएँ (x), फिर कितना ऊपर-नीचे (y)। दिए गए x पर y पढ़ने के लिए पहले x-अक्ष पर चलो, फिर सीधे रेखा तक।'),
    T('To find a seat in a cinema you find the seat number across, then the row up.', 'सिनेमा में सीट ढूँढते समय पहले सीट संख्या, फिर पंक्ति देखते हैं।'),
    T('Put a finger on the x value. Move it only up or down until it touches the line. Now slide sideways to the y-axis and read.', 'x के मान पर उँगली रखो। केवल ऊपर या नीचे चलाओ जब तक रेखा न छू ले। अब y-अक्ष तक सीधे जाकर पढ़ो।'),
    T('Start on the x-axis at the given value.', 'दिए गए मान पर x-अक्ष से शुरू करो।'),
    T('Slide x and follow the dotted path to y.', 'x को खिसकाओ और बिंदीदार रास्ते से y तक जाओ।'));

  add('slope', { k: 'slope', rise: 2, run: 3 },
    T('Slope says how much a line goes up for each step to the right. Take two points and divide: change in y over change in x. Going down gives a negative slope.', 'ढाल बताता है कि एक कदम दाएँ जाने पर रेखा कितना चढ़ती है। दो बिंदु लो और भाग दो: y का अंतर बटा x का अंतर। नीचे जाने पर ढाल ऋण होता है।'),
    T('A wheelchair ramp that rises 1 metre over 12 metres has slope $1/12$. Stairs are much steeper.', '12 मीटर में 1 मीटर चढ़ने वाले रैंप का ढाल $1/12$ है। सीढ़ियाँ कहीं ज़्यादा खड़ी होती हैं।'),
    T('Make a small table: from (1, 2) to (4, 8), x grew by 3 and y grew by 6. For each 1 of x, y grew by 2. The slope is 2.', 'छोटी तालिका बनाओ: (1, 2) से (4, 8) तक x 3 बढ़ा और y 6 बढ़ा। x के हर 1 पर y 2 बढ़ा। ढाल 2 है।'),
    T('How much did y change? How much did x change?', 'y कितना बदला? x कितना बदला?'),
    T('Change rise and run. Which one makes the line steeper?', 'चढ़ाव और दूरी बदलो। किससे रेखा ज़्यादा खड़ी होती है?'));

  add('limits', { k: 'limit', a: 2 },
    T('A limit is the value you get closer and closer to, even if you cannot stand exactly there. If putting the number in gives 0/0, simplify first and then put it in.', 'सीमा वह मान है जिसके हम पास और पास आते जाते हैं, भले ही ठीक वहाँ खड़े न हो सकें। संख्या रखने पर 0/0 आए तो पहले सरल करो, फिर रखो।'),
    T('A cricketer’s speed at one instant is a limit: distance over time, for shorter and shorter times.', 'किसी एक पल में गेंद की गति एक सीमा है: छोटे से छोटे समय के लिए दूरी बटा समय।'),
    T('Try nearby numbers. For $\u007Bx^2 - 4\u007D/\u007Bx - 2\u007D$: at 1.9 it is 3.9, at 1.99 it is 3.99, at 2.01 it is 4.01. It is heading for 4.', 'पास की संख्याएँ रखकर देखो। $\u007Bx^2 - 4\u007D/\u007Bx - 2\u007D$: 1.9 पर 3.9, 1.99 पर 3.99, 2.01 पर 4.01। यह 4 की ओर जा रहा है।'),
    T('Try putting the number in. If you get 0/0, what can you factorise?', 'संख्या रखकर देखो। 0/0 आए तो किसका गुणनखंड हो सकता है?'),
    T('Bring x closer to 2 from both sides and read the value.', 'x को दोनों ओर से 2 के पास लाओ और मान पढ़ो।'));

  add('deriv_idea', { k: 'secant' },
    T('A curve is steep in some places and flat in others. The derivative at a point is the slope of the line that just touches the curve there.', 'वक्र कहीं ज़्यादा खड़ा होता है, कहीं सपाट। किसी बिंदु पर अवकलज उस रेखा का ढाल है जो वक्र को वहीं छूती है।'),
    T('A speedometer shows a derivative: how fast your distance is changing right now, not how far you have come.', 'स्पीडोमीटर अवकलज दिखाता है: अभी दूरी कितनी तेज़ी से बदल रही है, न कि तुम कितनी दूर आए।'),
    T('Zoom in on a curve until it looks straight. The slope of that tiny straight piece is the derivative.', 'वक्र को इतना बड़ा करके देखो कि वह सीधा लगे। उस छोटे सीधे टुकड़े का ढाल ही अवकलज है।'),
    T('Look at the touching line, not the curve. Pick two points on it.', 'वक्र को नहीं, स्पर्श रेखा को देखो। उस पर दो बिंदु चुनो।'),
    T('Bring the second point closer to P. The line settles into the touching line.', 'दूसरे बिंदु को P के पास लाओ। रेखा स्पर्श रेखा बन जाती है।'));

  add('power_rule', { k: 'prule', a: 2, n: 3 },
    T('To differentiate $x^n$: bring the power down in front, then lower the power by 1. So $x^3 → 3x^2$, and $2x^3 → 6x^2$.', '$x^n$ का अवकलन: घात को आगे लाओ, फिर घात में से 1 घटाओ। इसलिए $x^3 → 3x^2$, और $2x^3 → 6x^2$।'),
    T('A square of side x has area $x^2$. Make the side a little longer and the area grows along 2 edges, each of length x. So the rate is $2x$.', 'x भुजा वाले वर्ग का क्षेत्रफल $x^2$ है। भुजा थोड़ी बढ़ाओ तो क्षेत्रफल x लंबाई के 2 किनारों पर बढ़ता है। इसलिए दर $2x$ है।'),
    T('Do it as two moves, and say them aloud. "Down in front" gives $3x^3$. "One less" gives $3x^2$. Never stop after one move.', 'इसे दो चालों में बोलकर करो। "आगे लाओ" से $3x^3$। "एक कम" से $3x^2$। एक चाल पर कभी मत रुको।'),
    T('Two moves: bring the power down, then make it one less.', 'दो चालें: घात को आगे लाओ, फिर उसे एक कम करो।'),
    T('Change the number and the power, and watch both moves.', 'संख्या और घात बदलो और दोनों चालें देखो।'));

  add('deriv_poly', { k: 'terms', terms: ['x^3', '5x', '4'], out: ['3x^2', '5', '0'] },
    T('Differentiate one term at a time, then put the results together. A plain number becomes 0, because it never changes. Write $1/x^2$ as $x^{-2}$ before you start.', 'एक-एक पद का अवकलन करो, फिर नतीजे साथ लिखो। अकेली संख्या 0 बन जाती है, क्योंकि वह बदलती नहीं। शुरू करने से पहले $1/x^2$ को $x^{-2}$ लिखो।'),
    T('Three taps fill a tank. The total rate is the sum of the rates of each tap. A closed tap adds 0.', 'तीन नल टंकी भरते हैं। कुल दर हर नल की दर का योग है। बंद नल 0 जोड़ता है।'),
    T('Draw a line down between the terms and treat each column as its own small question. Then join the answers with the same + and − signs.', 'पदों के बीच खड़ी रेखा खींचो और हर स्तंभ को अलग छोटा सवाल मानो। फिर उत्तरों को उन्हीं + और − चिह्नों से जोड़ो।'),
    T('Write every term as a power of x. Then take them one at a time.', 'हर पद को x की घात के रूप में लिखो। फिर एक-एक करके लो।'),
    T('Tap each term to differentiate it.', 'हर पद पर टैप करके उसका अवकलन करो।'));

  BT.lessons = L;
})(globalThis.BT = globalThis.BT || {});

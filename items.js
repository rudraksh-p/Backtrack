/* ============================================================================
   items.js  -  Question makers and the misconception list.

   MISC   common wrong ideas. `to` names the foundation skill the mistake
          points at. The engine uses it to decide where to look next.

   MAKE   one function per skill. Each returns
     q      the question, English and Hindi
     type   'num' | 'expr' | 'set' | 'mcq'
     ans    the right answer
     misc   answers a student would get by following a known wrong idea
     steps  worked solution, one line at a time
     chk    the same question in a plain form, used by the tests to re-solve
            it with a separate maths program (SymPy)
   ========================================================================== */
(function (BT) {
  'use strict';
  const M = BT.math, { R, radd, rsub, rmul, rdiv, rstr, lcm, gcd } = M;
  const T = (en, hi) => ({ en, hi });
  const Q = {
    solve: m => T(`Solve for x: $${m}$`, `x का मान निकालो: $${m}$`),
    calc: m => T(`Calculate: $${m}$`, `मान निकालो: $${m}$`),
    simp: m => T(`Simplify: $${m}$`, `सरल करो: $${m}$`),
    expand: m => T(`Open the brackets and simplify: $${m}$`, `कोष्ठक खोलकर सरल करो: $${m}$`),
    fact: m => T(`Factorise: $${m}$`, `गुणनखंड करो: $${m}$`),
    diff: m => T(`Differentiate with respect to x: $${m}$`, `x के सापेक्ष अवकलन करो: $${m}$`)
  };
  const st = (m, en, hi) => ({ m, t: T(en, hi) });
  const par = n => (n < 0 ? `(${n})` : '' + n);
  const plus = n => (n < 0 ? ` - ${-n}` : ` + ${n}`);           // " + 5" or " - 5"
  const co = (a, v) => (a === 1 ? v : a === -1 ? '-' + v : a + v); // "x", "-x", "3x"
  const fs = r => (r.n < 0 ? `-${-r.n}/${r.d}` : rstr(r)).replace(/\/1$/, '');

  /* ---------- Misconceptions ---------- */
  const MISC = {};
  const mis = (id, to, name, fix) => { MISC[id] = { id, to, name, fix }; };
  mis('table_near', 'mult', T('Slipped to the next number in the table', 'पहाड़े में एक कदम आगे-पीछे हो गया'), T('Check with a nearby fact you are sure of, such as the 5 or 10 times table.', 'जिस पहाड़े पर भरोसा हो, जैसे 5 या 10 का, उससे जाँच लो।'));
  mis('add_for_mult', 'mult', T('Added instead of multiplying', 'गुणा की जगह जोड़ दिया'), T('$4 * 3$ means 4 groups of 3, not 4 and 3 together.', '$4 * 3$ का मतलब 3 के 4 समूह, न कि 4 और 3 का जोड़।'));
  mis('sign_ignored', 'int_add', T('Joined the numbers and ignored the signs', 'चिह्न छोड़कर संख्याएँ जोड़ दीं'), T('With opposite signs the numbers pull in opposite directions, so you find the difference.', 'चिह्न अलग हों तो संख्याएँ उल्टी दिशा में खींचती हैं, इसलिए अंतर निकालते हैं।'));
  mis('sub_neg', 'int_add', T('Treated "minus a negative" as plain minus', 'ऋण का ऋण साधारण घटाव मान लिया'), T('Taking away a debt makes you richer: $5 - (-3) = 5 + 3$.', 'कर्ज़ हटाने से पैसा बढ़ता है: $5 - (-3) = 5 + 3$।'));
  mis('neg_neg', 'int_mul', T('Took negative × negative as negative', 'ऋण × ऋण को ऋण मान लिया'), T('Two negatives multiplied give a positive.', 'दो ऋण संख्याओं का गुणनफल धन होता है।'));
  mis('sign_lost', 'int_mul', T('Lost the minus sign while multiplying', 'गुणा करते समय ऋण चिह्न छूट गया'), T('One negative number in a product makes the answer negative.', 'गुणा में एक ऋण संख्या हो तो उत्तर ऋण होता है।'));
  mis('gave_hcf', 'lcm', T('Gave the largest common factor instead of a common multiple', 'गुणज की जगह सबसे बड़ा गुणनखंड दे दिया'), T('A multiple is in the table, so it is as big as the number or bigger.', 'गुणज पहाड़े में आता है, इसलिए वह संख्या के बराबर या उससे बड़ा होता है।'));
  mis('just_product', 'lcm', T('Multiplied the two numbers, which is common but not the smallest', 'दोनों को गुणा कर दिया: समान गुणज है, पर सबसे छोटा नहीं'), T('Walk through the bigger table and stop at the first number the smaller one divides.', 'बड़ी संख्या का पहाड़ा पढ़ो और वहीं रुको जहाँ छोटी संख्या पूरा भाग दे।'));
  mis('left_right', 'order_ops', T('Worked straight from left to right', 'सीधे बाएँ से दाएँ हल कर दिया'), T('Multiplication and division come before addition and subtraction.', 'गुणा और भाग, जोड़ और घटाव से पहले आते हैं।'));
  mis('pow_mul', 'exp_basic', T('Multiplied the base by the power', 'आधार को घात से गुणा कर दिया'), T('$3^2$ is $3 * 3$, not $3 * 2$.', '$3^2$ यानी $3 * 3$, न कि $3 * 2$।'));
  mis('added_both', 'frac_equiv', T('Added the same number to top and bottom', 'अंश और हर में एक ही संख्या जोड़ दी'), T('Only multiplying or dividing both parts keeps the value the same.', 'दोनों को एक ही संख्या से गुणा या भाग करने पर ही मान वही रहता है।'));
  mis('tops_bottoms', 'frac_equiv', T('Combined tops with tops and bottoms with bottoms', 'अंश से अंश और हर से हर को जोड़ या घटा दिया'), T('Pieces of different sizes cannot be counted together. Make the pieces equal first.', 'अलग-अलग आकार के टुकड़े साथ नहीं गिने जाते। पहले टुकड़े बराबर करो।'));
  mis('kept_tops', 'frac_equiv', T('Changed the denominators but left the tops as they were', 'हर बदल दिया पर अंश वही छोड़ दिया'), T('Whatever multiplies the bottom must also multiply the top.', 'हर को जिससे गुणा करो, अंश को भी उसी से गुणा करो।'));
  mis('no_flip', 'frac_mul', T('Divided without turning the second fraction over', 'भाग में दूसरी भिन्न को पलटा नहीं'), T('Dividing by $1/2$ asks how many halves fit, so it is the same as $* 2$.', '$1/2$ से भाग यानी कितने आधे समाएँगे, इसलिए यह $* 2$ के बराबर है।'));
  mis('frac_added', 'frac_mul', T('Added the fractions instead of multiplying', 'गुणा की जगह भिन्नें जोड़ दीं'), T('"Half of" something means multiply.', 'किसी का "आधा" निकालना यानी गुणा करना।'));
  mis('join_unlike', 'like_terms', T('Joined unlike terms, such as 3x + 2 = 5x', 'असमान पद जोड़ दिए, जैसे 3x + 2 = 5x'), T('3 pens and 2 rupees do not make 5 pens. Only matching terms combine.', '3 पेन और 2 रुपये मिलकर 5 पेन नहीं बनते। केवल समान पद जुड़ते हैं।'));
  mis('sign_drop', 'int_add', T('Lost a minus sign while collecting terms', 'पद जोड़ते समय ऋण चिह्न छूट गया'), T('The sign in front of a term belongs to it and moves with it.', 'पद के आगे का चिह्न उसी पद का होता है और उसके साथ चलता है।'));
  mis('first_only', 'distribute', T('Multiplied only the first term in the bracket', 'कोष्ठक के सिर्फ़ पहले पद को गुणा किया'), T('The number outside multiplies every term inside.', 'बाहर की संख्या अंदर के हर पद से गुणा होती है।'));
  mis('sign_inside', 'int_mul', T('Did not change the sign inside the bracket', 'कोष्ठक के अंदर का चिह्न नहीं बदला'), T('A negative outside turns each inside sign over.', 'बाहर ऋण हो तो अंदर का हर चिह्न पलट जाता है।'));
  mis('square_split', 'distribute', T('Squared each part separately', 'हर भाग का अलग-अलग वर्ग कर दिया'), T('$(x + 3)^2$ is $(x + 3)(x + 3)$, so there is a middle term too.', '$(x + 3)^2$ यानी $(x + 3)(x + 3)$, इसलिए बीच का पद भी आता है।'));
  mis('same_op', 'eq_onestep', T('Moved a number across without reversing it', 'संख्या को दूसरी ओर ले जाते समय उल्टी क्रिया नहीं की'), T('To remove "+ 5", subtract 5 from both sides.', '"+ 5" हटाने के लिए दोनों ओर से 5 घटाओ।'));
  mis('mul_div', 'eq_onestep', T('Mixed up undoing a multiplication and a division', 'गुणा और भाग हटाने की क्रिया आपस में बदल गई'), T('x/3 is undone by × 3, and 3x is undone by ÷ 3.', 'x/3 को × 3 से और 3x को ÷ 3 से हटाते हैं।'));
  mis('x_same_sign', 'like_terms', T('Moved an x term across without changing its sign', 'x वाला पद दूसरी ओर ले जाते समय चिह्न नहीं बदला'), T('Subtract the x term from both sides, so it leaves one side completely.', 'x वाला पद दोनों ओर से घटाओ, ताकि वह एक ओर से पूरा हट जाए।'));
  mis('partial_clear', 'eq_frac', T('Multiplied only some terms by the common denominator', 'सिर्फ़ कुछ पदों को LCM से गुणा किया'), T('Every term on both sides must be multiplied.', 'दोनों ओर के हर पद को गुणा करना होता है।'));
  mis('factor_signs', 'int_mul', T('Right numbers but wrong signs in the brackets', 'संख्याएँ सही पर कोष्ठकों के चिह्न गलत'), T('Multiply the two numbers for the last term, and add them for the middle one.', 'गुणनफल से आख़िरी पद और योग से बीच का पद जाँचो।'));
  mis('root_signs', 'eq_onestep', T('Read the roots straight from the brackets', 'कोष्ठक की संख्याओं को सीधे मूल मान लिया'), T('$x - 3 = 0$ gives $x = 3$: the sign turns over.', '$x - 3 = 0$ से $x = 3$: चिह्न पलट जाता है।'));
  mis('mul_powers', 'exp_basic', T('Multiplied the powers instead of adding them', 'घातों को जोड़ने की जगह गुणा कर दिया'), T('Write it out: $x^2 * x^3$ is five x’s multiplied together.', 'लिखकर देखो: $x^2 * x^3$ यानी पाँच x का गुणा।'));
  mis('add_powers', 'exp_basic', T('Added the powers in a power of a power', 'घात की घात में घातों को जोड़ दिया'), T('$(x^2)^3$ is three groups of two x’s, so multiply.', '$(x^2)^3$ यानी दो-दो x के तीन समूह, इसलिए गुणा करो।'));
  mis('div_powers', 'exp_basic', T('Divided the powers instead of subtracting', 'घातों को घटाने की जगह भाग दे दिया'), T('Each x below cancels one x above, so subtract.', 'नीचे का हर x ऊपर के एक x को काटता है, इसलिए घटाओ।'));
  mis('neg_value', 'exp_neg', T('Took a negative power as a negative number', 'ऋण घात को ऋण संख्या मान लिया'), T('A negative power means "one over". $2^{-3} = 1/8$, which is still positive.', 'ऋण घात का मतलब "1 बटा"। $2^{-3} = 1/8$, जो धन ही है।'));
  mis('zero_power', 'exp_neg', T('Took power 0 as 0', 'घात 0 का मान 0 मान लिया'), T('$5^2 / 5^2$ is 1, and the law writes it as $5^0$. So $5^0 = 1$.', '$5^2 / 5^2$ का मान 1 है, और नियम से यही $5^0$ है। इसलिए $5^0 = 1$।'));
  mis('cancel_terms', 'factorise', T('Cancelled a term that was being added', 'जोड़े जा रहे पद को काट दिया'), T('Only something multiplying the whole top can cancel. Factorise first.', 'वही कटता है जो पूरे अंश से गुणा हो। पहले गुणनखंड करो।'));
  mis('neg_square', 'int_mul', T('Squared a negative and got a negative', 'ऋण संख्या का वर्ग ऋण लिख दिया'), T('$(-3)^2$ is $(-3) * (-3)$, which is positive.', '$(-3)^2$ यानी $(-3) * (-3)$, जो धन है।'));
  mis('glued', 'substitute', T('Wrote the digits side by side: 2x with x = 3 as 23', 'अंकों को साथ लिख दिया: x = 3 पर 2x को 23'), T('2x means 2 times x, so put a × sign when you replace x.', '2x का मतलब 2 गुणा x है, इसलिए x की जगह संख्या रखते समय × लगाओ।'));
  mis('f_times', 'substitute', T('Took f( ) as multiplication', 'f( ) को गुणा समझ लिया'), T('f(3) is an instruction: replace x by 3 in the rule.', 'f(3) एक निर्देश है: नियम में x की जगह 3 रखो।'));
  mis('f_add', 'functions', T('Added outside instead of putting the bracket in', 'कोष्ठक अंदर रखने की जगह बाहर जोड़ दिया'), T('In f(x + 1), every x becomes the whole bracket (x + 1).', 'f(x + 1) में हर x की जगह पूरा कोष्ठक (x + 1) आता है।'));
  mis('swap_xy', 'graph_read', T('Swapped across and up', 'x और y आपस में बदल गए'), T('Go along the x-axis first, then up or down to the line.', 'पहले x-अक्ष पर चलो, फिर ऊपर या नीचे रेखा तक।'));
  mis('run_rise', 'slope', T('Put run over rise', 'चढ़ाव बटा दूरी की जगह उल्टा लिख दिया'), T('Slope is how far up for each step across: rise goes on top.', 'ढाल यानी एक कदम चलने पर कितना चढ़े: चढ़ाव ऊपर आता है।'));
  mis('slope_sign', 'int_add', T('Lost the sign of the slope', 'ढाल का चिह्न छूट गया'), T('Subtract in the same order on the top and the bottom.', 'ऊपर और नीचे एक ही क्रम में घटाओ।'));
  mis('zero_limit', 'alg_simplify', T('Took 0/0 as 0', '0/0 को 0 मान लिया'), T('0/0 is a signal to simplify first, not an answer.', '0/0 उत्तर नहीं है; यह पहले सरल करने का संकेत है।'));
  mis('height_for_slope', 'deriv_idea', T('Gave the height of the curve instead of its slope', 'ढाल की जगह वक्र की ऊँचाई बता दी'), T('The y-value says how high. The derivative says how steep.', 'y-मान बताता है कितना ऊँचा; अवकलज बताता है कितना ढालू।'));
  mis('no_multiply', 'power_rule', T('Lowered the power but did not bring it down', 'घात कम की पर उसे आगे नहीं लाए'), T('The old power comes down as a multiplier: $x^3 → 3x^2$.', 'पुरानी घात आगे आकर गुणा होती है: $x^3 → 3x^2$।'));
  mis('kept_power', 'power_rule', T('Brought the power down but did not lower it', 'घात आगे लाए पर उसे कम नहीं किया'), T('After bringing it down, take one off the power.', 'आगे लाने के बाद घात में से 1 घटाओ।'));
  mis('const_stays', 'deriv_idea', T('Kept the constant after differentiating', 'अवकलन के बाद भी अचर पद रख लिया'), T('A constant never changes, so its rate of change is 0.', 'अचर कभी बदलता नहीं, इसलिए उसकी परिवर्तन दर 0 है।'));
  mis('neg_power_up', 'int_add', T('Went from −2 to −1 instead of −3', '−2 से −3 की जगह −1 लिख दिया'), T('One less than −2 is −3.', '−2 से एक कम −3 होता है।'));

  /* ---------- Question makers ---------- */
  const MAKE = {};

  MAKE.mult = (r, L) => {
    const [a, b] = L === 1 ? [r.int(3, 6), r.int(3, 9)] : L === 2 ? [r.int(6, 9), r.int(6, 9)] : [r.int(11, 15), r.int(4, 9)];
    if (L === 2 && r.next() < 0.35) return { q: T(`What number goes in the box? $${a} * □ = ${a * b}$`, `खाली जगह में क्या आएगा? $${a} * □ = ${a * b}$`), type: 'num', ans: R(b), misc: [{ id: 'table_near', v: R(b + 1) }, { id: 'table_near', v: R(b - 1) }], steps: [st(`${a} * ${b} = ${a * b}`, `Count up in ${a}s until you reach ${a * b}.`, `${a} के पहाड़े में ${a * b} तक पहुँचो।`)], chk: { k: 'val', s: `${a * b}/${a}` } };
    const t = a > 10 ? [st(`10 * ${b} = ${10 * b}`, 'Split the bigger number into 10 and the rest.', 'बड़ी संख्या को 10 और बाकी में तोड़ो।'), st(`${a - 10} * ${b} = ${(a - 10) * b}`, 'Now the rest.', 'अब बाकी भाग।')] : [st(`${a} * 5 = ${a * 5}`, 'Start from a fact you know well.', 'जो अच्छी तरह याद है वहाँ से शुरू करो।')];
    return { q: Q.calc(`${a} * ${b}`), type: 'num', ans: R(a * b), misc: [{ id: 'table_near', v: R(a * (b + 1)) }, { id: 'table_near', v: R(a * (b - 1)) }, { id: 'table_near', v: R((a - 1) * b) }, { id: 'table_near', v: R((a + 1) * b) }, { id: 'add_for_mult', v: R(a + b) }], steps: t.concat(st(`${a} * ${b} = ${a * b}`, 'Put it together.', 'दोनों को मिलाओ।')), chk: { k: 'val', s: `${a}*${b}` } };
  };

  MAKE.int_add = (r, L, p) => {
    let a, b, op;
    if (p) ({ a, b, op } = p);
    else if (L === 1) { a = -r.int(2, 9); b = r.int(2, 9); op = '+'; if (a === -b) b++; }
    else if (L === 2) { if (r.next() < 0.5) { a = r.int(2, 9); b = r.int(a + 1, 15); op = '-'; } else { a = -r.int(3, 12); b = r.int(2, 9); op = r.pick(['+', '-']); if (a === -b) b++; } }
    else { a = r.nz(-9, 9); b = -r.int(2, 9); op = '-'; }
    const v = op === '+' ? a + b : a - b, move = op === '+' ? b : -b;
    const steps = [];
    if (op === '-' && b < 0) steps.push(st(`${a} - (${b}) = ${a} + ${-b}`, 'Subtracting a negative is the same as adding.', 'ऋण संख्या घटाना यानी जोड़ना।'));
    steps.push(st(`${a}${move < 0 ? ' - ' : ' + '}${Math.abs(move)} = ${v}`, `Start at ${a} on the number line and move ${Math.abs(move)} steps ${move > 0 ? 'right' : 'left'}.`, `संख्या रेखा पर ${a} से शुरू करके ${Math.abs(move)} कदम ${move > 0 ? 'दाएँ' : 'बाएँ'} चलो।`));
    const s = Math.abs(a) + Math.abs(b);
    return { q: Q.calc(`${a} ${op} ${par(b)}`), type: 'num', ans: R(v), misc: [...(op === '-' && b < 0 ? [{ id: 'sub_neg', v: R(a + b) }] : []), { id: 'sign_ignored', v: R(s) }, { id: 'sign_ignored', v: R(-s) }, { id: 'sign_ignored', v: R(-v) }], steps, chk: { k: 'val', s: `${a}${op}(${b})` } };
  };

  MAKE.int_mul = (r, L, p) => {
    let a, b;
    if (p) ({ a, b } = p);
    else if (L === 1) { a = -r.int(2, 6); b = r.int(2, 6); }
    else { a = -r.int(3, 9); b = -r.int(2, 9); }
    if (L === 3 && !p) {
      const c = -r.int(2, 4), v = a * b * c;
      return { q: Q.calc(`(${a}) * (${b}) * (${c})`), type: 'num', ans: R(v), misc: [{ id: 'neg_neg', v: R(-v) }], steps: [st(`(${a}) * (${b}) = ${a * b}`, 'Two negatives make a positive.', 'दो ऋण मिलकर धन बनते हैं।'), st(`${a * b} * (${c}) = ${v}`, 'One more negative makes it negative again.', 'एक और ऋण से उत्तर फिर ऋण हो जाता है।')], chk: { k: 'val', s: `(${a})*(${b})*(${c})` } };
    }
    const v = a * b, both = a < 0 && b < 0;
    return { q: Q.calc(`${par(a)} * ${par(b)}`), type: 'num', ans: R(v), misc: [{ id: both ? 'neg_neg' : 'sign_lost', v: R(-v) }], steps: [st(`${Math.abs(a)} * ${Math.abs(b)} = ${Math.abs(v)}`, 'Multiply the sizes first.', 'पहले चिह्न छोड़कर गुणा करो।'), st(`${par(a)} * ${par(b)} = ${v}`, both ? 'Two negatives: the answer is positive.' : v < 0 ? 'One negative: the answer is negative.' : 'No negatives: the answer is positive.', both ? 'दो ऋण: उत्तर धन।' : v < 0 ? 'एक ऋण: उत्तर ऋण।' : 'कोई ऋण नहीं: उत्तर धन।')], chk: { k: 'val', s: `(${a})*(${b})` } };
  };

  MAKE.lcm = (r, L, p) => {
    const [a, b] = p ? [p.a, p.b] : r.pick(L === 1 ? [[2, 3], [2, 4], [3, 6], [2, 5], [4, 8], [3, 4]] : L === 2 ? [[4, 6], [6, 8], [6, 9], [6, 2], [8, 12], [10, 4]] : [[8, 12], [9, 12], [10, 15], [12, 16], [6, 15], [12, 18]]);
    const v = lcm(a, b), big = Math.max(a, b), sm = Math.min(a, b);
    const row = []; for (let k = big; k <= v; k += big) row.push(k);
    return { q: T(`Two fractions have denominators ${a} and ${b}. What is the **smallest** common denominator you can use?`, `दो भिन्नों के हर ${a} और ${b} हैं। इनका **सबसे छोटा** समान हर क्या होगा?`), type: 'num', ans: R(v), misc: [{ id: 'gave_hcf', v: R(gcd(a, b)) }, { id: 'just_product', v: R(a * b) }, { id: 'add_for_mult', v: R(a + b) }], steps: [st(row.join(', '), `Walk through the table of ${big}.`, `${big} का पहाड़ा पढ़ो।`), st(`${v} ÷ ${sm} = ${v / sm}`, `${v} is the first one that ${sm} also divides exactly.`, `${v} पहली संख्या है जिसे ${sm} भी पूरा भाग देता है।`), st(`LCM = ${v}`, 'That is the smallest common denominator.', 'यही सबसे छोटा समान हर है।')], chk: { k: 'lcm', a, b } };
  };

  // Shows a calculation being done one operation at a time.
  function calcSteps(tree) {
    const steps = [];
    const lit = t => t.t === 'num';
    const NAMES = { mul: T('Multiply', 'गुणा करो'), div: T('Divide', 'भाग दो'), add: T('Add', 'जोड़ो'), sub: T('Subtract', 'घटाओ'), pow: T('Work out the power', 'घात का मान निकालो') };
    const fold = t => {
      if (t.a) t.a = fold(t.a); if (t.b) t.b = fold(t.b);
      if (t.t === 'neg' && lit(t.a)) return { t: 'num', v: R(-t.a.v.n, t.a.v.d) };
      if (t.t === 'div' && !t.sign && lit(t.a) && lit(t.b) && t.a.v.d === 1 && t.b.v.d === 1) return { t: 'num', v: rdiv(t.a.v, t.b.v) };
      return t;
    };
    tree = fold(JSON.parse(JSON.stringify(tree)));
    const val = t => M.constOf(M.evalTree(t).n);
    for (let g = 0; g < 14 && tree.a; g++) {
      let done = null;                                    // the deepest, then leftmost operation; powers and × ÷ first
      const find = (t, want) => { if (!t.a) return null; return find(t.a, want) || (t.b && find(t.b, want)) || (lit(t.a) && (!t.b || lit(t.b)) && want(t) ? t : null); };
      done = find(tree, t => t.t === 'pow') || find(tree, t => t.t === 'mul' || t.t === 'div' || t.t === 'neg') || find(tree, () => true);
      if (!done) break;
      const kind = done.t, x = done.a.v, y = done.b && done.b.v;
      if ((kind === 'add' || kind === 'sub') && x.d !== y.d) {
        const m = lcm(x.d, y.d);
        steps.push(st(`${x.n * m / x.d}/${m} ${kind === 'add' ? '+' : '-'} ${y.n < 0 ? '(' : ''}${y.n * m / y.d}/${m}${y.n < 0 ? ')' : ''}`, `Write both with denominator ${m}.`, `दोनों को हर ${m} के साथ लिखो।`));
      }
      const v = val(done);
      Object.keys(done).forEach(k => delete done[k]); done.t = 'num'; done.v = v;
      if (NAMES[kind]) steps.push(st('= ' + M.str(tree), NAMES[kind].en + '.', NAMES[kind].hi + '।'));
    }
    return steps;
  }

  MAKE.order_ops = (r, L) => {
    const a = r.int(2, 9), b = r.int(2, 6), c = r.int(2, 6);
    let s, wrong = [];
    if (L === 1) { s = `${a} + ${b} * ${c}`; wrong = [{ id: 'left_right', v: R((a + b) * c) }]; }
    else if (L === 2) { const d = r.int(2, 5); s = `${a + 10} - ${b} * ${c} + ${d}`; wrong = [{ id: 'left_right', v: R(((a + 10 - b) * c) + d) }, { id: 'left_right', v: R(a + 10 - (b * c + d)) }, { id: 'left_right', v: R((a + 10 - b) * (c + d)) }]; }
    else { s = `${a} + ${b} * (${c} - ${c + 3})^2`; wrong = [{ id: 'left_right', v: R((a + b) * 9) }, { id: 'neg_square', v: R(a - b * 9) }, { id: 'pow_mul', v: R(a - b * 6) }]; }
    const tree = M.parse(s);
    return { q: Q.calc(s), type: 'num', ans: M.constOf(M.evalTree(tree).n), misc: wrong, steps: calcSteps(tree), chk: { k: 'val', s } };
  };

  MAKE.frac_equiv = (r, L) => {
    const [n, d] = r.pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6]]), k = L === 1 ? r.int(2, 3) : r.int(3, 6);
    if (L === 3) return { q: T(`Write in simplest form: $${n * k}/${d * k}$`, `सरलतम रूप में लिखो: $${n * k}/${d * k}$`), type: 'num', ans: R(n, d), needLowest: true, misc: [], steps: [st(`${n * k} ÷ ${k} = ${n}`, `${k} divides both the top and the bottom.`, `${k} अंश और हर दोनों को भाग देता है।`), st(`${n * k}/${d * k} = ${n}/${d}`, 'Same value, smaller numbers.', 'मान वही, संख्याएँ छोटी।')], chk: { k: 'val', s: `${n * k}/${d * k}` } };
    return { q: T(`What number goes in the box? $${n}/${d} = □/${d * k}$`, `खाली जगह में क्या आएगा? $${n}/${d} = □/${d * k}$`), type: 'num', ans: R(n * k), misc: [{ id: 'added_both', v: R(n + d * k - d) }, { id: 'kept_tops', v: R(n) }], steps: [st(`${d} * ${k} = ${d * k}`, `The bottom was multiplied by ${k}.`, `हर को ${k} से गुणा किया गया।`), st(`${n} * ${k} = ${n * k}`, 'Do the same to the top.', 'अंश के साथ भी वही करो।')], chk: { k: 'val', s: `${n}*${d * k}/${d}` } };
  };

  MAKE.frac_add = (r, L, p) => {
    let x, y, op;
    if (p) { x = R(p.a[0], p.a[1]); y = R(p.b[0], p.b[1]); op = p.op; }
    else {
      const pairs = L === 1 ? [[2, 4], [2, 6], [3, 6], [2, 8]] : L === 2 ? [[2, 3], [6, 2], [3, 4], [2, 5], [6, 3]] : [[4, 6], [6, 8], [6, 9], [4, 10]];
      const [d1, d2] = r.pick(pairs);
      const top = d => { let n; do n = r.int(1, d - 1); while (gcd(n, d) > 1); return n; };
      x = R(top(d1), d1); y = R(top(d2), d2); op = r.pick(['+', '-']);
      if (op === '-' && x.n * y.d < y.n * x.d) [x, y] = [y, x];
      if (op === '-' && x.n * y.d === y.n * x.d) op = '+';
    }
    const m = lcm(x.d, y.d), s = op === '+' ? 1 : -1, X = x.n * m / x.d, Y = y.n * m / y.d;
    const ans = op === '+' ? radd(x, y) : rsub(x, y), misc = [];
    if (x.d + s * y.d !== 0) misc.push({ id: 'tops_bottoms', v: R(x.n + s * y.n, x.d + s * y.d) });
    if (x.d !== y.d) misc.push({ id: 'kept_tops', v: R(x.n + s * y.n, m) });
    const line = `${fs(x)} ${op} ${y.n < 0 ? '(' + fs(y) + ')' : fs(y)}`;
    return { q: Q.calc(line), type: 'num', ans, misc, steps: [...(x.d !== y.d ? [st(`LCM = ${m}`, `Find the smallest number that both ${x.d} and ${y.d} divide.`, `वह सबसे छोटी संख्या ढूँढो जिसे ${x.d} और ${y.d} दोनों भाग दें।`), st(`${X}/${m} ${op} ${Y < 0 ? '(' + Y + '/' + m + ')' : Y + '/' + m}`, `Rewrite both fractions with denominator ${m}.`, `दोनों भिन्नों को हर ${m} के साथ लिखो।`)] : []), st(`{${X + s * Y}}/${m}${ans.d !== m ? ' = ' + fs(ans) : ''}`, 'Now the pieces are equal in size, so combine the tops.', 'अब टुकड़े बराबर हैं, इसलिए अंश को जोड़ो या घटाओ।')], chk: { k: 'val', s: `(${rstr(x)})${op}(${rstr(y)})` } };
  };

  MAKE.frac_mul = (r, L) => {
    const f = () => { const [n, d] = r.pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [1, 3], [1, 4]]); return R(n, d); };
    let x = f(), y = f();
    while (M.req(x, y)) y = f();
    if (L === 1) { const k = r.int(2, 6); return { q: Q.calc(`${k} * ${rstr(x)}`), type: 'num', ans: rmul(R(k), x), misc: [{ id: 'kept_tops', v: R(k * x.n, k * x.d) }, { id: 'frac_added', v: radd(R(k), x) }], steps: [st(`{${k} * ${x.n}}/${x.d} = {${k * x.n}}/${x.d}`, 'Multiply the top only: the size of each piece stays the same.', 'केवल अंश को गुणा करो: टुकड़े का आकार वही रहता है।'), st(`= ${rstr(rmul(R(k), x))}`, 'Simplify if you can.', 'हो सके तो सरल करो।')], chk: { k: 'val', s: `${k}*${rstr(x)}` } }; }
    const div = L === 3 || r.next() < 0.4, prod = rmul(x, y);
    if (!div) return { q: Q.calc(`${rstr(x)} * ${rstr(y)}`), type: 'num', ans: prod, misc: [{ id: 'frac_added', v: radd(x, y) }, { id: 'no_flip', v: rdiv(x, y) }], steps: [st(`{${x.n} * ${y.n}}/{${x.d} * ${y.d}} = ${x.n * y.n}/${x.d * y.d}`, 'Tops multiply tops, bottoms multiply bottoms.', 'अंश से अंश और हर से हर का गुणा।'), st(`= ${rstr(prod)}`, 'Write it in simplest form.', 'सरलतम रूप में लिखो।')], chk: { k: 'val', s: `(${rstr(x)})*(${rstr(y)})` } };
    const v = rdiv(x, y);
    return { q: Q.calc(`${rstr(x)} ÷ ${rstr(y)}`), type: 'num', ans: v, misc: [{ id: 'no_flip', v: prod }, { id: 'no_flip', v: rdiv(y, x) }], steps: [st(`${rstr(x)} * ${y.d}/${y.n}`, 'Dividing by a fraction is multiplying by it turned over.', 'भिन्न से भाग देना यानी उसे पलटकर गुणा करना।'), st(`= ${x.n * y.d}/${x.d * y.n}${gcd(x.n * y.d, x.d * y.n) > 1 ? ' = ' + rstr(v) : ''}`, 'Multiply tops and bottoms, then simplify.', 'अंश और हर का गुणा करो, फिर सरल करो।')], chk: { k: 'val', s: `(${rstr(x)})/(${rstr(y)})` } };
  };

  MAKE.like_terms = (r, L) => {
    const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
    if (L === 1) return { q: Q.simp(`${a}x + ${c} + ${b}x`), type: 'expr', ans: `${a + b}x + ${c}`, misc: [{ id: 'join_unlike', v: `${a + b + c}x` }], steps: [st(`${a}x + ${b}x + ${c}`, 'Put the x terms next to each other.', 'x वाले पद साथ रखो।'), st(`${a + b}x + ${c}`, `The plain number ${c} stays on its own.`, `अकेली संख्या ${c} अलग रहती है।`)], chk: { k: 'same', s: `${a}*x+${c}+${b}*x` } };
    if (L === 2) { const B = a + r.int(1, 5); return { q: Q.simp(`${a}x + ${c} - ${B}x`), type: 'expr', ans: `${co(a - B, 'x')} + ${c}`, misc: [{ id: 'sign_drop', v: `${a + B}x + ${c}` }, { id: 'sign_drop', v: `${B - a}x + ${c}` }, { id: 'join_unlike', v: `${a + c - B}x` }, { id: 'join_unlike', v: `${a + c + B}x` }], steps: [st(`${a}x - ${B}x + ${c}`, 'The minus sign belongs to the term after it, so they move together.', 'ऋण चिह्न अपने बाद वाले पद का है, इसलिए साथ चलता है।'), st(`${co(a - B, 'x')} + ${c}`, `${a} - ${B} = ${a - B}`, `${a} - ${B} = ${a - B}`)], chk: { k: 'same', s: `${a}*x+${c}-${B}*x` } }; }
    const d = r.int(2, 6);
    return { q: Q.simp(`${a}x + ${b}y - ${d}x + ${c}y`), type: 'expr', ans: M.pstr({ x1: R(a - d), y1: R(b + c) }.x1.n ? { x1: R(a - d), y1: R(b + c) } : { y1: R(b + c) }), misc: [{ id: 'join_unlike', v: `${a + b - d + c}*x*y` }, { id: 'sign_drop', v: `${a + d}x + ${b + c}y` }], steps: [st(`${a}x - ${d}x + ${b}y + ${c}y`, 'Group the x terms and the y terms separately.', 'x वाले और y वाले पद अलग-अलग रखो।'), st(M.pstr(a - d ? { x1: R(a - d), y1: R(b + c) } : { y1: R(b + c) }), 'Add the numbers in front in each group.', 'हर समूह में आगे की संख्याएँ जोड़ो।')], chk: { k: 'same', s: `${a}*x+${b}*y-${d}*x+${c}*y` } };
  };

  MAKE.distribute = (r, L) => {
    const a = r.int(2, 6), b = r.int(2, 9), c = r.int(2, 4);
    if (L === 1) return { q: Q.expand(`${a}(x + ${b})`), type: 'expr', form: 'expanded', ans: `${a}x + ${a * b}`, misc: [{ id: 'first_only', v: `${a}x + ${b}` }, { id: 'join_unlike', v: `${a + a * b}x` }], steps: [st(`${a} * x + ${a} * ${b}`, `${a} multiplies both terms inside.`, `${a} अंदर के दोनों पदों से गुणा होता है।`), st(`${a}x + ${a * b}`, 'These are unlike terms, so stop here.', 'ये असमान पद हैं, इसलिए यहीं रुको।')], chk: { k: 'same', s: `${a}*(x+${b})` } };
    if (L === 2) return { q: Q.expand(`-${a}(${c}x - ${b})`), type: 'expr', form: 'expanded', ans: `-${a * c}x + ${a * b}`, misc: [{ id: 'sign_inside', v: `-${a * c}x - ${a * b}` }, { id: 'first_only', v: `-${a * c}x - ${b}` }], steps: [st(`-${a} * ${c}x = -${a * c}x`, 'First term.', 'पहला पद।'), st(`-${a} * (-${b}) = ${a * b}`, 'Second term: two negatives make a positive.', 'दूसरा पद: दो ऋण से धन।'), st(`-${a * c}x + ${a * b}`, 'Write them together.', 'दोनों को साथ लिखो।')], chk: { k: 'same', s: `-${a}*(${c}*x-${b})` } };
    if (r.next() < 0.5) { const k = r.int(2, 7); return { q: Q.expand(`(x + ${k})^2`), type: 'expr', form: 'expanded', ans: `x^2 + ${2 * k}x + ${k * k}`, misc: [{ id: 'square_split', v: `x^2 + ${k * k}` }], steps: [st(`(x + ${k})(x + ${k})`, 'Squaring means multiplying the bracket by itself.', 'वर्ग यानी कोष्ठक का अपने आप से गुणा।'), st(`x^2 + ${k}x + ${k}x + ${k * k}`, 'Each term in the first bracket meets each term in the second.', 'पहले कोष्ठक का हर पद दूसरे के हर पद से गुणा होता है।'), st(`x^2 + ${2 * k}x + ${k * k}`, 'Add the middle terms.', 'बीच के पद जोड़ो।')], chk: { k: 'same', s: `(x+${k})^2` } }; }
    const p = r.int(2, 6), q = -r.int(2, 6);
    const ans = M.pstr(M.evalTree(M.parse(`(x+${p})(x+${q})`)).n);
    return { q: Q.expand(`(x + ${p})(x - ${-q})`), type: 'expr', form: 'expanded', ans, misc: [{ id: 'first_only', v: `x^2 - ${-p * q}` }, { id: 'sign_inside', v: `x^2 + ${p - q}x + ${-p * q}` }], steps: [st(`x^2 - ${-q}x + ${p}x - ${-p * q}`, 'Multiply every pair.', 'हर जोड़े का गुणा करो।'), st(ans, 'Add the middle terms.', 'बीच के पद जोड़ो।')], chk: { k: 'same', s: `(x+${p})*(x+${q})` } };
  };

  /* ----- Equations. One function writes the working for every linear equation. ----- */
  const poly = t => { const e = M.evalTree(t); if (!M.isConst(e.d)) throw new Error('x below'); return e.n; };
  function linearSteps(L, Rr, v) {
    const steps = [], both = (t, en, hi) => steps.push(st(t, en, hi));
    const hasBr = t => M.some(t, x => x.t === 'mul' && ((M.isSum(x.a) && M.hasVar(x.a)) || (M.isSum(x.b) && M.hasVar(x.b))) || (x.t === 'div' && M.isSum(x.a) && M.hasVar(x.a)));
    let a = poly(L), b = poly(Rr);
    const eq = () => M.pstr(a) + ' = ' + M.pstr(b);
    if (!M.coef(a, v, 1).n) { [a, b] = [b, a]; both(eq(), `Swap the sides so ${v} is on the left.`, `पक्ष बदल दो ताकि ${v} बाईं ओर आ जाए।`); }
    else if (hasBr(L) || hasBr(Rr)) both(eq(), 'Open the brackets and tidy each side.', 'कोष्ठक खोलो और दोनों ओर सरल करो।');
    else if (M.leaves(L) > Object.keys(a).length * 2 + 1 || M.leaves(Rr) > Object.keys(b).length * 2 + 1) both(eq(), 'Tidy each side first.', 'पहले दोनों ओर सरल करो।');
    const m = [...Object.values(a), ...Object.values(b)].reduce((s, r) => lcm(s, r.d), 1);
    if (m > 1) { a = M.pscale(a, R(m)); b = M.pscale(b, R(m)); both(eq(), `Multiply every term by ${m}, the LCM of the denominators.`, `हर पद को ${m} से गुणा करो, जो हरों का LCM है।`); }
    const bx = M.coef(b, v, 1);
    if (bx.n) { const t = { [v + '1']: bx }; a = M.psub(a, t); b = M.psub(b, t); both(eq(), `Collect the ${v} terms on the left.`, `${v} वाले पद बाईं ओर इकट्ठा करो।`); }
    const c = M.constOf(a);
    if (c.n) { a = M.psub(a, M.pConst(c)); b = M.psub(b, M.pConst(c)); both(eq(), c.n > 0 ? `Subtract ${rstr(c)} from both sides.` : `Add ${rstr(R(-c.n, c.d))} to both sides.`, c.n > 0 ? `दोनों ओर से ${rstr(c)} घटाओ।` : `दोनों ओर ${rstr(R(-c.n, c.d))} जोड़ो।`); }
    const k = M.coef(a, v, 1), x = rdiv(M.constOf(b), k);
    if (!M.req(k, R(1))) both(`${v} = ${fs(x)}`, `Divide both sides by ${rstr(k)}.`, `दोनों ओर ${rstr(k)} से भाग दो।`);
    else if (!steps.length || !steps[steps.length - 1].m.startsWith(v + ' =')) both(`${v} = ${fs(x)}`, 'Read off the answer.', 'उत्तर पढ़ लो।');
    return steps;
  }
  // Wrong answers a student gets from  a·x + b = c  by following known wrong ideas.
  function linearMisc(a, b, c) {
    const out = [], add = (id, f) => { try { out.push({ id, v: f() }); } catch (e) { /* that mistake is impossible here */ } };
    if (b.n) {
      if (b.d > 1 && c.d > 1 && b.d !== c.d) { add('tops_bottoms', () => rdiv(R(c.n - b.n, c.d - b.d), a)); add('kept_tops', () => rdiv(R(c.n - b.n, lcm(c.d, b.d)), a)); }
      add('same_op', () => rdiv(radd(c, b), a));
    }
    if (!M.req(a, R(1))) add('mul_div', () => rmul(rsub(c, b), a));
    if (a.d > 1 && b.n) add('partial_clear', () => rdiv(rsub(c, rmul(b, R(a.d))), rmul(a, R(a.d))));
    return out;
  }
  function linear(s, extra) {                          // build a full question from equation text
    const [l, r] = s.split('=').map(M.parse), v = M.varsOf(M.padd(poly(l), poly(r)))[0] || 'x';
    const d = M.psub(poly(l), poly(r)), ans = rdiv(R(-M.constOf(d).n, M.constOf(d).d), M.coef(d, v, 1));
    const pl = poly(l), pr = poly(r), misc = (extra || []).slice();
    if (!M.coef(pr, v, 1).n) misc.push(...linearMisc(M.coef(pl, v, 1), M.constOf(pl), M.constOf(pr)));
    const q = Q.solve(s); if (v !== 'x') { q.en = q.en.replace('for x', 'for ' + v); q.hi = q.hi.replace(/^x/, v); }
    return { q, type: 'num', ans, misc, steps: linearSteps(l, r, v), chk: { k: 'eq', s, v } };
  }

  MAKE.eq_onestep = (r, L) => {
    const x = r.int(2, 9), a = r.int(2, 9);
    if (L === 1) return linear(`x + ${a} = ${x + a}`);
    if (L === 2) return r.next() < 0.5 ? linear(`x/${a} = ${x}`) : linear(`x + ${a + x} = ${a}`);
    return linear(`${-a}x = ${a * x}`);
  };
  MAKE.eq_twostep = (r, L) => {
    const x = r.int(2, 9), a = r.int(2, 6), b = r.int(1, 9);
    if (L === 1) return linear(`${a}x + ${b} = ${a * x + b}`);
    if (L === 2) return r.next() < 0.5 ? linear(`x/${a} + ${b} = ${x + b}`) : linear(`${a}x - ${b} = ${a * x - b}`);
    return linear(`${a * x + b} - ${a}x = ${b + a * (x - r.int(1, 1) * r.int(2, 5))}`);
  };
  MAKE.eq_multi = (r, L) => {
    const x = r.nz(-5, 8), a = r.int(3, 6), b = r.int(1, 6), c = r.int(1, a - 1);
    if (L === 1) { const B = r.int(1, 9); return linear(`${a}x + ${B} = ${co(c, 'x')}${plus((a - c) * x + B)}`.replace(/ [+-] 0$/, ''), [{ id: 'x_same_sign', v: rdiv(R((a - c) * x), R(a + c)) }]); }
    const k = a * (x - b) - c * x;
    if (L === 2) return linear(`${a}(x - ${b}) = ${co(c, 'x')}${k ? plus(k) : ''}`, [{ id: 'first_only', v: rdiv(R(k + b), R(a - c)) }, { id: 'x_same_sign', v: rdiv(R(k + a * b), R(a + c)) }]);
    const e = r.int(2, 5), K = a * (x + b) - e * (x - 2);
    if (a === e) return MAKE.eq_multi(r, 2);
    return linear(`${a}(x + ${b}) - ${e}(x - 2) = ${K}`, [{ id: 'sign_inside', v: rdiv(R(K - a * b + 2 * e), R(a - e)) }]);
  };
  MAKE.eq_frac = (r, L) => {
    const x = r.int(1, 7), a = r.pick([2, 3, 4, 5]);
    if (L === 1) { const b = r.pick([2, 3, 4]); let n = 1; const c = radd(R(x, 1), R(n, b)); return linear(`x + ${n}/${b} = ${rstr(c)}`); }
    let bd, bn, c, g = 0;
    do { bd = r.pick([2, 3, 4, 6]); bn = r.int(1, bd - 1); c = radd(R(x, a), R(bn, bd)); g++; } while (g < 60 && (gcd(bn, bd) > 1 || bd === a || c.d === 1 || c.d === bd || x % a === 0));
    if (L === 2) return linear(`x/${a} + ${bn}/${bd} = ${rstr(c)}`);
    const k = r.pick([2, 3]); if (gcd(k, a) > 1) return linear(`x/${a} - ${bn}/${bd} = ${fs(rsub(R(x, a), R(bn, bd)))}`);
    return linear(`${k}x/${a} - ${bn}/${bd} = ${fs(rsub(R(k * x, a), R(bn, bd)))}`);
  };

  /* ----- Quadratics ----- */
  const br = n => (n < 0 ? `(x - ${-n})` : `(x + ${n})`);
  function factorQ(p, q) {                              // x^2 + (p+q)x + pq = (x+p)(x+q)
    const s = M.pstr(M.evalTree(M.parse(`(x+(${p}))(x+(${q}))`)).n);
    return { q: Q.fact(s), type: 'expr', form: 'factored', ans: br(p) + br(q), misc: [{ id: 'factor_signs', v: br(-p) + br(-q) }, { id: 'factor_signs', v: br(-p) + br(q) }, { id: 'factor_signs', v: br(p) + br(-q) }], steps: [st(`${par(p)} * ${par(q)} = ${p * q}`, `Find two numbers whose product is ${p * q}`, `ऐसी दो संख्याएँ ढूँढो जिनका गुणनफल ${p * q} हो`), st(`${p} + ${par(q)} = ${p + q}`, `and whose sum is ${p + q}.`, `और योग ${p + q} हो।`), st(br(p) + br(q), 'Those two numbers go into the brackets.', 'वही दो संख्याएँ कोष्ठकों में आती हैं।')], chk: { k: 'same', s } };
  }
  MAKE.factorise = (r, L) => {
    const a = r.int(1, 6), b = r.int(2, 7);
    if (L === 1) return factorQ(a, b);
    if (L === 2) return r.next() < 0.5 ? factorQ(-a, -b) : factorQ(-(b + a), a === b ? a + 1 : a);
    const k = r.int(2, 9), f = factorQ(k, -k);
    f.misc = [{ id: 'square_split', v: `(x - ${k})^2` }];
    f.steps = [st(`x^2 - ${k}^2`, `${k * k} is a perfect square.`, `${k * k} पूर्ण वर्ग है।`), st(`(x + ${k})(x - ${k})`, 'A difference of two squares splits into plus and minus.', 'दो वर्गों का अंतर, धन और ऋण वाले दो कोष्ठकों में टूटता है।')];
    return f;
  };
  function quad(p, q) {                                 // roots p and q
    const s = M.pstr(M.evalTree(M.parse(`(x-(${p}))(x-(${q}))`)).n) + ' = 0', f = br(-p) + br(-q);
    return { q: T(`Solve and give both answers: $${s}$`, `हल करो और दोनों उत्तर लिखो: $${s}$`), type: 'set', ans: [R(p), R(q)], misc: [{ id: 'root_signs', v: [R(-p), R(-q)] }], steps: [st(f + ' = 0', 'Factorise the left side.', 'बाईं ओर का गुणनखंड करो।'), st(`x${plus(-p)} = 0 , x${plus(-q)} = 0`, 'If a product is zero, one of the brackets must be zero.', 'गुणनफल शून्य है तो कोई एक कोष्ठक शून्य होगा।'), st(`x = ${p} , x = ${q}`, 'Solve each small equation.', 'हर छोटे समीकरण को हल करो।')], chk: { k: 'eq2', s, v: 'x' } };
  }
  MAKE.quad_eq = (r, L) => {
    const a = r.int(1, 5); let b = r.int(2, 7); if (b === a) b++;
    return L === 1 ? quad(a, b) : L === 2 ? quad(-a, b === a ? b + 1 : b) : quad(-a, -b);
  };

  /* ----- Exponents ----- */
  MAKE.exp_basic = (r, L) => {
    const [a, n] = L === 1 ? [r.int(3, 9), 2] : L === 2 ? r.pick([[2, 3], [2, 4], [2, 5], [3, 3], [4, 3], [5, 3]]) : [-r.int(2, 4), r.pick([2, 3])];
    const b = par(a), v = Math.pow(a, n);
    return { q: Q.calc(`${b}^${n}`), type: 'num', ans: R(v), misc: [{ id: 'pow_mul', v: R(a * n) }, ...(a < 0 && n % 2 === 0 ? [{ id: 'neg_square', v: R(-v) }] : [])], steps: [st(Array(n).fill(b).join(' * '), `The small ${n} says: write the number ${n} times and multiply.`, `ऊपर का छोटा ${n} कहता है: संख्या को ${n} बार लिखकर गुणा करो।`), st(`= ${v}`, 'Multiply step by step.', 'एक-एक करके गुणा करो।')], chk: { k: 'val', s: `(${a})^${n}` } };
  };
  MAKE.exp_laws = (r, L) => {
    const a = r.int(2, 6); let b = r.int(2, 5); if (a === 2 && b === 2) b = 3;
    if (L === 1) return { q: Q.simp(`x^${a} * x^${b}`), type: 'expr', ans: `x^${a + b}`, misc: [{ id: 'mul_powers', v: `x^${a * b <= 12 ? a * b : 12}` }], steps: [st(`x^{${a} + ${b}}`, `${a} x’s and then ${b} more x’s, all multiplied.`, `${a} बार x और फिर ${b} बार x, सबका गुणा।`), st(`x^${a + b}`, 'Same base: add the powers.', 'आधार एक जैसा हो तो घातें जोड़ो।')], chk: { k: 'same', s: `x^${a}*x^${b}` } };
    if (L === 2) { const A = a + b + r.int(1, 2), n = A - b; return { q: Q.simp(`{x^${A}}/{x^${b}}`), type: 'expr', ans: `x^${n}`, misc: [...(A % b === 0 && A / b !== n ? [{ id: 'div_powers', v: `x^${A / b}` }] : []), { id: 'mul_powers', v: `x^${Math.min(12, A + b)}` }], steps: [st(`x^{${A} - ${b}}`, `${b} of the x’s on top cancel with the ${b} below.`, `ऊपर के ${b} x, नीचे के ${b} x से कट जाते हैं।`), st(`x^${n}`, 'Dividing: subtract the powers.', 'भाग में घातें घटाओ।')], chk: { k: 'same', s: `x^${A}/x^${b}` } }; }
    const c = r.int(2, 3), k = r.int(2, 3);
    return { q: Q.simp(`(${k}x^${b})^${c}`), type: 'expr', ans: `${k ** c}x^${b * c}`, misc: [{ id: 'add_powers', v: `${k ** c}x^${b + c}` }, { id: 'first_only', v: `${k}x^${b * c}` }, { id: 'pow_mul', v: `${k * c}x^${b * c}` }], steps: [st(`${k}^${c} * (x^${b})^${c}`, `The outside power applies to ${k} and to $x^${b}$.`, `बाहर की घात ${k} और $x^${b}$ दोनों पर लगती है।`), st(`${k ** c}x^{${b} * ${c}} = ${k ** c}x^${b * c}`, 'Power of a power: multiply the powers.', 'घात की घात: घातों का गुणा।')], chk: { k: 'same', s: `(${k}*x^${b})^${c}` } };
  };
  MAKE.exp_neg = (r, L) => {
    const a = r.int(2, 5), n = L === 1 ? r.pick([0, 1]) : r.int(2, 3);
    if (L === 1 && n === 0) return { q: Q.calc(`${a + 3}^0`), type: 'num', ans: R(1), misc: [{ id: 'zero_power', v: R(0) }, { id: 'zero_power', v: R(a + 3) }], steps: [st(`{${a + 3}^2}/{${a + 3}^2} = ${a + 3}^{2 - 2} = ${a + 3}^0`, 'Divide a number by itself and use the law.', 'किसी संख्या को उसी से भाग दो और नियम लगाओ।'), st(`${a + 3}^0 = 1`, 'Anything divided by itself is 1.', 'कोई संख्या अपने से भाग देने पर 1 होती है।')], chk: { k: 'val', s: `${a + 3}^0` } };
    if (L < 3) { const v = a ** n; return { q: Q.calc(`${a}^{-${n}}`), type: 'num', ans: R(1, v), misc: [{ id: 'neg_value', v: R(-v) }, { id: 'neg_value', v: R(-a * n) }, { id: 'neg_value', v: R(-1, v) }], steps: [st(`1/{${a}^${n}}`, 'The minus sign in the power means "one over".', 'घात में ऋण चिह्न का मतलब "1 बटा"।'), st(`= 1/${v}`, 'Now work out the ordinary power.', 'अब साधारण घात निकालो।')], chk: { k: 'val', s: `${a}^(-${n})` } }; }
    const p = r.int(2, 4), q = p + r.int(1, 3);
    return { q: T(`Write as a single power of x: $x^${p} * x^{-${q}}$`, `x की एक घात के रूप में लिखो: $x^${p} * x^{-${q}}$`), type: 'expr', ans: `x^(-${q - p})`, misc: [{ id: 'mul_powers', v: `x^(-${Math.min(12, p * q)})` }, { id: 'sign_ignored', v: `x^${q - p}` }, { id: 'sign_ignored', v: `x^${p + q}` }], steps: [st(`x^{${p} - ${q}}`, 'Same base: add the powers. One of them is negative.', 'आधार एक जैसा: घातें जोड़ो। एक घात ऋण है।'), st(`x^{-${q - p}}`, `${p} - ${q} = ${p - q}`, `${p} - ${q} = ${p - q}`)], chk: { k: 'same', s: `x^${p}*x^(-${q})` } };
  };
  MAKE.alg_simplify = (r, L) => {
    const a = r.int(2, 6), b = r.int(2, 7);
    if (L === 1) return { q: Q.simp(`{${a}x + ${a * b}}/${a}`), type: 'expr', ans: `x + ${b}`, misc: [{ id: 'cancel_terms', v: `x + ${a * b}` }, { id: 'cancel_terms', v: `${a}x + ${b}` }], steps: [st(`{${a}(x + ${b})}/${a}`, `Take ${a} out of both terms on top.`, `ऊपर के दोनों पदों से ${a} बाहर निकालो।`), st(`x + ${b}`, `Now ${a} multiplies the whole top, so it cancels.`, `अब ${a} पूरे अंश से गुणा है, इसलिए कट जाता है।`)], chk: { k: 'same', s: `(${a}*x+${a * b})/${a}` } };
    if (L === 2) return { q: Q.simp(`{x^2 + ${b}x}/x`), type: 'expr', ans: `x + ${b}`, misc: [{ id: 'cancel_terms', v: `x^2 + ${b}` }, { id: 'cancel_terms', v: `x + ${b}x` }], steps: [st(`{x(x + ${b})}/x`, 'x is a factor of the whole top.', 'x पूरे अंश का गुणनखंड है।'), st(`x + ${b}`, 'Cancel the common factor x.', 'समान गुणनखंड x को काटो।')], chk: { k: 'same', s: `(x^2+${b}*x)/x` } };
    return { q: Q.simp(`{x^2 - ${b * b}}/{x - ${b}}`), type: 'expr', ans: `x + ${b}`, misc: [{ id: 'cancel_terms', v: `x - ${b}` }], steps: [st(`{(x + ${b})(x - ${b})}/{x - ${b}}`, 'Factorise the top: difference of two squares.', 'अंश का गुणनखंड करो: दो वर्गों का अंतर।'), st(`x + ${b}`, `Cancel the common factor (x - ${b}).`, `समान गुणनखंड (x - ${b}) को काटो।`)], chk: { k: 'same', s: `(x^2-${b * b})/(x-${b})` } };
  };

  /* ----- Functions and graphs ----- */
  MAKE.substitute = (r, L) => {
    const a = r.int(2, 5), b = r.int(1, 9), x = L === 1 ? r.int(2, 9) : -r.int(2, 5);
    if (L === 1) return { q: T(`Find the value of $${a}x + ${b}$ when $x = ${x}$`, `$x = ${x}$ होने पर $${a}x + ${b}$ का मान निकालो`), type: 'num', ans: R(a * x + b), misc: [{ id: 'glued', v: R(a * 10 + x + b) }, { id: 'left_right', v: R(a * (x + b)) }], steps: [st(`${a} * ${x} + ${b}`, `Replace x by ${x}. Remember 2x means 2 × x.`, `x की जगह ${x} रखो। याद रखो, 2x यानी 2 × x।`), st(`= ${a * x} + ${b} = ${a * x + b}`, 'Multiply first, then add.', 'पहले गुणा, फिर जोड़।')], chk: { k: 'sub', s: `${a}*x+${b}`, x } };
    const m = L === 2 ? 1 : a, s = `${m === 1 ? '' : m}x^2 - ${b}`;
    return { q: T(`Find the value of $${s}$ when $x = ${x}$`, `$x = ${x}$ होने पर $${s}$ का मान निकालो`), type: 'num', ans: R(m * x * x - b), misc: [{ id: 'neg_square', v: R(-m * x * x - b) }, { id: 'pow_mul', v: R(m * x * 2 - b) }, ...(m > 1 ? [{ id: 'left_right', v: R(m * m * x * x - b) }] : [])], steps: [st(`${m === 1 ? '' : m + ' * '}(${x})^2 - ${b}`, `Put ${x} in place of x, inside brackets.`, `x की जगह ${x} को कोष्ठक में रखो।`), st(`= ${m === 1 ? '' : m + ' * '}${x * x} - ${b}`, 'The square of a negative is positive.', 'ऋण संख्या का वर्ग धन होता है।'), st(`= ${m * x * x - b}`, 'Finish the calculation.', 'गणना पूरी करो।')], chk: { k: 'sub', s: `${m}*x^2-${b}`, x } };
  };
  MAKE.functions = (r, L) => {
    const a = r.int(2, 5), b = r.int(1, 7);
    if (L === 1) { const k = r.int(2, 6); return { q: T(`If $f(x) = ${a}x + ${b}$, find $f(${k})$`, `यदि $f(x) = ${a}x + ${b}$ है, तो $f(${k})$ निकालो`), type: 'num', ans: R(a * k + b), misc: [{ id: 'f_times', v: R((a + b) * k) }, { id: 'glued', v: R(a * 10 + k + b) }], steps: [st(`f(${k}) = ${a} * ${k} + ${b}`, `Replace every x by ${k}.`, `हर x की जगह ${k} रखो।`), st(`= ${a * k + b}`, 'Calculate.', 'मान निकालो।')], chk: { k: 'sub', s: `${a}*x+${b}`, x: k } }; }
    if (L === 2) { const k = r.int(1, 4); return { q: T(`If $f(x) = ${a}x + ${b}$, find $f(x + ${k})$ in simplest form`, `यदि $f(x) = ${a}x + ${b}$ है, तो $f(x + ${k})$ सरलतम रूप में लिखो`), type: 'expr', form: 'expanded', ans: `${a}x + ${a * k + b}`, misc: [{ id: 'first_only', v: `${a}x + ${k + b}` }], steps: [st(`${a}(x + ${k}) + ${b}`, `x is replaced by the whole bracket (x + ${k}).`, `x की जगह पूरा कोष्ठक (x + ${k}) आता है।`), st(`${a}x + ${a * k} + ${b}`, 'Open the bracket.', 'कोष्ठक खोलो।'), st(`${a}x + ${a * k + b}`, 'Combine like terms.', 'समान पद जोड़ो।')], chk: { k: 'same', s: `${a}*(x+${k})+${b}` } }; }
    const k = r.int(1, 4);
    return { q: T(`If $f(x) = x^2 + ${b}$, find $f(x + ${k})$ in simplest form`, `यदि $f(x) = x^2 + ${b}$ है, तो $f(x + ${k})$ सरलतम रूप में लिखो`), type: 'expr', form: 'expanded', ans: `x^2 + ${2 * k}x + ${k * k + b}`, misc: [{ id: 'square_split', v: `x^2 + ${k * k + b}` }, { id: 'f_add', v: `x^2 + ${b + k}` }], steps: [st(`(x + ${k})^2 + ${b}`, `Every x becomes (x + ${k}).`, `हर x की जगह (x + ${k}) आता है।`), st(`x^2 + ${2 * k}x + ${k * k} + ${b}`, 'Open the square: do not forget the middle term.', 'वर्ग खोलो: बीच का पद मत भूलो।'), st(`x^2 + ${2 * k}x + ${k * k + b}`, 'Combine the plain numbers.', 'अकेली संख्याएँ जोड़ो।')], chk: { k: 'same', s: `(x+${k})^2+${b}` } };
  };
  MAKE.graph_read = (r, L) => {
    const m = L === 3 ? -r.int(1, 2) : r.int(1, 2); let c, x, y, g = 0;
    do { c = r.int(-3, 3); x = L === 1 ? r.int(1, 3) : -r.int(1, 3); y = m * x + c; g++; } while (g < 200 && (Math.abs(y) > 5 || y === x || y === 0));
    if (L === 3) return { q: T(`Look at the line. For which x is $y = ${y}$?`, `रेखा देखो। किस x पर $y = ${y}$ है?`), fig: { k: 'line', m, c }, type: 'num', ans: R(x), misc: [{ id: 'swap_xy', v: R(m * y + c) }], steps: [st(`y = ${y}`, `Find ${y} on the y-axis and go across to the line.`, `y-अक्ष पर ${y} ढूँढो और रेखा तक सीधे जाओ।`), st(`x = ${x}`, 'Drop to the x-axis and read the value.', 'वहाँ से x-अक्ष पर उतरकर मान पढ़ो।')], chk: { k: 'eq', s: `${m}*x+(${c}) = ${y}`, v: 'x' } };
    const back = rdiv(R(x - c), R(m));
    return { q: T(`Look at the line. What is y when $x = ${x}$?`, `रेखा देखो। $x = ${x}$ पर y कितना है?`), fig: { k: 'line', m, c }, type: 'num', ans: R(y), misc: [{ id: 'swap_xy', v: back }, { id: 'sign_ignored', v: R(-y) }], steps: [st(`x = ${x}`, `Stand at ${x} on the x-axis.`, `x-अक्ष पर ${x} पर खड़े हो।`), st(`y = ${y}`, 'Go straight up or down to the line and read the height.', 'सीधे ऊपर या नीचे रेखा तक जाओ और ऊँचाई पढ़ो।')], chk: { k: 'sub', s: `${m}*x+(${c})`, x } };
  };
  function slopeQ(x1, y1, x2, y2, fig) {
    const v = R(y2 - y1, x2 - x1), misc = [{ id: 'slope_sign', v: R(-v.n, v.d) }];
    if (v.n) misc.unshift({ id: 'run_rise', v: R(x2 - x1, y2 - y1) });
    return { q: fig ? T(`Find the slope of this line. Two points are marked: $(${x1}, ${y1})$ and $(${x2}, ${y2})$`, `इस रेखा का ढाल निकालो। दो बिंदु दिए हैं: $(${x1}, ${y1})$ और $(${x2}, ${y2})$`) : T(`Find the slope of the line through $(${x1}, ${y1})$ and $(${x2}, ${y2})$`, `$(${x1}, ${y1})$ और $(${x2}, ${y2})$ से जाने वाली रेखा का ढाल निकालो`), fig, type: 'num', ans: v, misc, steps: [st(`rise = ${y2} - ${par(y1)} = ${y2 - y1}`, 'How far up from the first point to the second?', 'पहले बिंदु से दूसरे तक कितना चढ़े?'), st(`run = ${x2} - ${par(x1)} = ${x2 - x1}`, 'How far across?', 'कितना आगे गए?'), st(`slope = {${y2 - y1}}/{${x2 - x1}}${v.d !== x2 - x1 ? ' = ' + fs(v) : ''}`, 'Rise over run.', 'चढ़ाव बटा दूरी।')], chk: { k: 'val', s: `((${y2})-(${y1}))/((${x2})-(${x1}))` } };
  }
  MAKE.slope = (r, L) => {
    if (L === 1) { const m = r.int(1, 3), x1 = r.int(-2, 0), x2 = x1 + r.pick([1, 2]); let c = r.int(-2, 1); if (m * x2 + c > 5) c = 5 - m * x2; return slopeQ(x1, m * x1 + c, x2, m * x2 + c, { k: 'line', m, c, pts: [[x1, m * x1 + c], [x2, m * x2 + c]] }); }
    const x1 = r.int(-3, 2), run = r.int(2, 5), y1 = r.int(-4, 4), rise = L === 2 ? r.int(1, 8) : -r.int(1, 8);
    return slopeQ(x1, y1, x1 + run, y1 + (rise === run ? rise + 1 : rise));
  };

  /* ----- Calculus ----- */
  const lim = (a, s) => T(`Find the limit as x gets close to ${a}: $lim_{x → ${a}} ${s}$`, `x के ${a} के पास जाने पर सीमा निकालो: $lim_{x → ${a}} ${s}$`);
  const limM = (a, s) => ({ en: `As x gets closer and closer to ${a}, what value does $${s}$ get close to?`, hi: `x जब ${a} के बहुत पास जाता है, तो $${s}$ किस मान के पास पहुँचता है?` });
  MAKE.limits = (r, L) => {
    const a = r.int(2, 6);
    if (L === 1) { const b = r.int(1, 6), c = r.int(2, 4); return { q: limM(a, `${c}x + ${b}`), type: 'num', ans: R(c * a + b), misc: [{ id: 'glued', v: R(c * 10 + a + b) }], steps: [st(`${c} * ${a} + ${b}`, 'Nothing goes wrong at this x, so just put the number in.', 'इस x पर कोई रुकावट नहीं है, इसलिए सीधे संख्या रखो।'), st(`= ${c * a + b}`, 'That is the limit.', 'यही सीमा है।')], chk: { k: 'lim', s: `${c}*x+${b}`, a } }; }
    if (L === 2) return { q: limM(a, `{x^2 - ${a * a}}/{x - ${a}}`), type: 'num', ans: R(2 * a), misc: [{ id: 'zero_limit', v: R(0) }, { id: 'cancel_terms', v: R(a) }], steps: [st(`{x^2 - ${a * a}}/{x - ${a}} → 0/0`, `Putting x = ${a} gives 0/0, so simplify first.`, `x = ${a} रखने पर 0/0 आता है, इसलिए पहले सरल करो।`), st(`{(x + ${a})(x - ${a})}/{x - ${a}} = x + ${a}`, 'Factorise and cancel.', 'गुणनखंड करो और काटो।'), st(`${a} + ${a} = ${2 * a}`, `Now put x = ${a}.`, `अब x = ${a} रखो।`)], chk: { k: 'lim', s: `(x^2-${a * a})/(x-${a})`, a } };
    const b = a + r.int(1, 4), s = `x^2 - ${a + b}x + ${a * b}`;
    return { q: limM(a, `{${s}}/{x - ${a}}`), type: 'num', ans: R(a - b), misc: [{ id: 'zero_limit', v: R(0) }, { id: 'sign_ignored', v: R(b - a) }, { id: 'factor_signs', v: R(a + b) }], steps: [st(`{(x - ${a})(x - ${b})}/{x - ${a}}`, 'You get 0/0, so factorise the top.', '0/0 आता है, इसलिए अंश का गुणनखंड करो।'), st(`x - ${b}`, 'Cancel the common factor.', 'समान गुणनखंड काटो।'), st(`${a} - ${b} = ${a - b}`, `Put x = ${a}.`, `x = ${a} रखो।`)], chk: { k: 'lim', s: `(x^2-${a + b}*x+${a * b})/(x-${a})`, a } };
  };
  MAKE.deriv_idea = (r, L) => {
    // Curve y = x²/2 + c. At x = p the touching line has slope p.
    // h = height of P, chosen so that the numbers on the graph come out whole.
    const p = L === 1 ? r.int(1, 2) : r.pick([-2, -1, 2]); let h = r.int(-2, 2); if (h === p) h = h > 0 ? h - 2 : h + 1;
    const c = h - p * p / 2;
    if (L === 3) {
      const up = r.next() < 0.5;
      return { q: T(`At a point on a curve, the derivative is ${up ? 'positive' : 'zero'}. What is the curve doing there?`, `वक्र के किसी बिंदु पर अवकलज ${up ? 'धन' : 'शून्य'} है। वहाँ वक्र क्या कर रहा है?`), type: 'mcq', opts: [T('It is above the x-axis', 'x-अक्ष के ऊपर है'), T('It is rising as x increases', 'x बढ़ने पर ऊपर जा रहा है'), T('It is falling as x increases', 'x बढ़ने पर नीचे जा रहा है'), T('It is flat for a moment', 'पल भर के लिए सपाट है')], ans: up ? 1 : 3, misc: [{ id: 'height_for_slope', v: 0 }], steps: [st(up ? 'slope > 0' : 'slope = 0', 'The derivative is the slope of the touching line.', 'अवकलज, स्पर्श रेखा का ढाल है।'), st(up ? 'y → up' : 'y → flat', up ? 'A positive slope climbs from left to right.' : 'Zero slope means the touching line is flat.', up ? 'धन ढाल बाएँ से दाएँ चढ़ता है।' : 'शून्य ढाल यानी स्पर्श रेखा सपाट है।')], chk: { k: 'none' } };
    }
    // whole-number points on the touching line that fit on the grid
    const pts = []; for (let x = -5; x <= 5; x++) { const Y = p * (x - p) + h; if (Math.abs(Y) <= 5) pts.push([x, Y]); }
    const two = [pts[0], pts[pts.length - 1]];
    const [[a1, b1], [a2, b2]] = two;
    return { q: T(`The straight line touches the curve at P. What is the **derivative** of the curve at P?`, `सीधी रेखा वक्र को P पर छूती है। P पर वक्र का **अवकलज** कितना है?`), fig: { k: 'tangent', p, c, pts: two }, type: 'num', ans: R(p), misc: [{ id: 'height_for_slope', v: R(h) }, { id: 'run_rise', v: R(1, p) }, { id: 'slope_sign', v: R(-p) }], steps: [st(`(${a1}, ${b1}) , (${a2}, ${b2})`, 'Read two clear points on the touching line, not on the curve.', 'स्पर्श रेखा पर (वक्र पर नहीं) दो साफ़ बिंदु पढ़ो।'), st(`{${b2} - ${par(b1)}}/{${a2} - ${par(a1)}} = ${p}`, 'Its slope is the derivative at P.', 'इस रेखा का ढाल ही P पर अवकलज है।')], chk: { k: 'val', s: `((${b2})-(${b1}))/((${a2})-(${a1}))` } };
  };
  // Differentiate a list of terms [[coefficient, power], ...]
  function diffQ(terms, extra, shown) {
    const mono = (a, n) => { if (!n) return rstr(a); const c = M.req(a, R(1)) ? '' : M.req(a, R(-1)) ? '-' : a.d === 1 ? rstr(a) : `{${fs(a)}}`; return c + 'x' + (n === 1 ? '' : n < 0 ? `^{${n}}` : `^${n}`); };
    const join = ts => ts.filter(t => t[0].n).map(([a, n], i) => (i ? (a.n < 0 ? ' - ' : ' + ') + mono(R(Math.abs(a.n), a.d), n) : mono(a, n))).join('') || '0';
    const d = terms.map(([a, n]) => [rmul(a, R(n)), n - 1]), s = join(terms), ans = join(d), misc = (extra || []).slice();
    const con = terms.find(t => t[1] === 0), main = terms.filter(t => t[1] !== 0);
    if (con) misc.push({ id: 'const_stays', v: join(d.filter(t => t[0].n).concat([con])) });
    if (main.some(t => t[1] > 1 || t[1] < 0)) {
      if (main.some(t => t[1] < 0)) misc.push({ id: 'neg_power_up', v: join(main.map(([a, n]) => [rmul(a, R(n)), n < 0 ? n + 1 : n - 1])) });
      misc.push({ id: 'no_multiply', v: join(main.map(([a, n]) => [a, n - 1])) }, { id: 'kept_power', v: join(main.map(([a, n]) => [rmul(a, R(n)), n])) });
    }
    const steps = [];
    if (shown) steps.push(st(s, 'Write every term as a power of x.', 'हर पद को x की घात के रूप में लिखो।'));
    terms.forEach(([a, n]) => steps.push(n === 0 ? st(`${rstr(a)} → 0`, 'A constant does not change, so its derivative is 0.', 'अचर बदलता नहीं, इसलिए उसका अवकलज 0 है।') : st(`${mono(a, n)} → ${mono(rmul(a, R(n)), n - 1)}`, n === 1 ? 'The slope of a straight line is the number in front.' : 'Bring the power down, then take one off it.', n === 1 ? 'सीधी रेखा का ढाल आगे की संख्या है।' : 'घात को आगे लाओ, फिर उसमें से 1 घटाओ।')));
    if (d.filter(t => t[0].n).length > 1 || terms.length > 1) steps.push(st(ans, 'Put the terms together.', 'पदों को साथ लिखो।'));
    return { q: Q.diff(shown || s), type: 'expr', ans, misc, steps, chk: { k: 'diff', s } };
  }
  MAKE.power_rule = (r, L) => {
    const n = r.int(3, 7), a = r.int(2, 6);
    return L === 1 ? diffQ([[R(1), n]]) : L === 2 ? diffQ([[R(a), n]]) : diffQ([[R(-a), n]], [{ id: 'sign_lost', v: `${a * n}x^${n - 1}` }]);
  };
  MAKE.deriv_poly = (r, L) => {
    const a = r.int(2, 5), b = r.int(2, 9), c = r.int(1, 9), n = r.int(3, 5);
    if (L === 1) return diffQ([[R(1), 2], [R(b), 1], [R(c), 0]]);
    if (L === 2) return diffQ([[R(a), n], [R(-b), 2], [R(c), 0]]);
    const k = r.int(1, 3);
    return diffQ([[R(a), 2], [R(b), -k]], [], `${a}x^2 + ${b}/{x${k > 1 ? '^' + k : ''}}`);
  };

  /* ---------- Public functions ---------- */
  const eqv = (item, a, b) => (item.type === 'num' ? M.req(a, b) : item.type === 'mcq' ? a === b : item.type === 'set' ? a.map(M.rnum).sort().join() === b.map(M.rnum).sort().join() : item.type === 'fn' ? M.equalF(M.parseF(a), M.parseF(b), item) : item.imag ? M.check({ imag: true, ans: b, misc: [] }, a).st !== 'wrong' : M.same(M.evalTree(M.parse(a)), M.evalTree(M.parse(b))));
  // Remove "mistakes" that happen to give the right answer or repeat another one.
  function finish(item) {
    const keep = [];
    (item.misc || []).forEach(m => { if (!eqv(item, m.v, item.ans) && !keep.some(k => eqv(item, k.v, m.v))) keep.push(m); });
    item.misc = keep;
    return item;
  }
  function make(skill, level, seed, params) {
    const it = finish(MAKE[skill](M.rng(seed * 7919 + level * 101 + skill.length * 13), level, params));
    it.skill = skill; it.level = level; it.ref = { skill, level, seed, params };
    return it;
  }
  const fromRef = ref => (ref.src ? BT.problems.read(ref.src).item : make(ref.skill, ref.level, ref.seed, ref.params));
  const ansText = it => (it.type === 'num' ? fs(it.ans) : it.type === 'set' ? it.ans.map(fs).join(', ') : it.type === 'mcq' ? null : it.ans);

  // The same text, tidied for the screen: no x^1, no 1x, curly brackets for powers.
  const pretty = t => String(t).replace(/\^\(([^()]*)\)/g, '^{$1}').replace(/\^1(?![\d/])/g, '').replace(/(^|[^\d.^])1(?=e\^|cos|sin|x)/g, '$1').replace(/\+ \(-([\d/]+)\)/g, '- $1').replace(/\+ \(-(cos|sin)\((\w+)\)\)/g, '- $1 $2').replace(/ pi\b/g, 'π').replace(/\bpi\b/g, 'π');
  BT.items = { pretty, MISC, mis, MAKE, linearMisc, make, finish, fromRef, ansText, linear, factorQ, quad, slopeQ, diffQ, calcSteps, limM, Q, T, st, fs, poly };
})(globalThis.BT = globalThis.BT || {});

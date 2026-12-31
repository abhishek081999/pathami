// Every word taught in the beginner course, grouped by the lesson that teaches it.
// Format:  Sanskrit | English | Hindi | grammar
// Grammar: m n f = noun gender, adj = adjective in all three genders,
//          x = does not change, p:… = pronoun form, v<group>:<root>[:prefix] = verb.
const RAW = `
# e3
गजः|elephant|हाथी|m
खगः|bird|पक्षी, चिड़िया|m
# e4
जनः|person|व्यक्ति|m
# e5
नरः|man|नर, आदमी|m
रथः|chariot|रथ|m
# e6
फलम्|fruit|फल|n
जलम्|water|जल, पानी|n
वनम्|forest|वन, जंगल|n
कमलम्|lotus|कमल|n
नगरम्|city|नगर, शहर|n
हंसः|swan|हंस|m
शशः|hare|खरगोश|m
# e7
माला|garland|माला|f
नदी|river|नदी|f
देवः|god|देवता|m
गुरुः|teacher, elder|गुरु|m
मुनिः|sage|मुनि|m
नौका|boat|नाव|f
गीतम्|song|गीत|n
मूषकः|mouse|चूहा|m
गृहम्|house, home|घर|n
# e8
पुत्रः|son|बेटा|m
मित्रम्|friend|मित्र, दोस्त|n
सूर्यः|sun|सूर्य, सूरज|m
चन्द्रः|moon|चन्द्रमा, चाँद|m
पुस्तकम्|book|पुस्तक, किताब|n
वृक्षः|tree|वृक्ष, पेड़|m
सत्यम्|truth|सत्य, सच|n
विद्या|knowledge|विद्या|f
धर्मः|dharma, right conduct|धर्म|m
पुष्पम्|flower|फूल|n
ज्ञानम्|understanding, wisdom|ज्ञान|n
# s2-1
नमस्ते|hello|नमस्ते|x
सुप्रभातम्|good morning|सुप्रभात|x
शुभरात्रिः|good night|शुभ रात्रि|x
स्वागतम्|welcome|स्वागत|x
धन्यवादः|thank you|धन्यवाद|m
सर्वम्|everything|सब कुछ|p:सर्व.n
कुशलम्|well, all right|कुशल, ठीक|n
कथम्|how|कैसे|x
आम्|yes|हाँ|x
न|no, not|नहीं|x
पुनः|again|फिर|x
मिलामः|we meet|हम मिलते हैं|x
अस्ति|is|है|v2:asa~
# s2-2
अहम्|I|मैं|p:अस्मद्
मम|my|मेरा|p:अस्मद्
नाम|name|नाम|p:नामन्.n
भवान्|you (to a man)|आप (पुरुष से)|p:भवत्.m
भवती|you (to a woman)|आप (स्त्री से)|p:भवत्.f
भवतः|your (to a man)|आपका (पुरुष से)|p:भवत्.m
भवत्याः|your (to a woman)|आपका (स्त्री से)|p:भवत्.f
किम्|what|क्या|p:किम्.n
रामः|Rama (a name)|राम (नाम)|m
सीता|Sita (a name)|सीता (नाम)|f
# s2-3
सः|he, that one|वह (पुल्लिंग)|p:तद्.m
सा|she|वह (स्त्रीलिंग)|p:तद्.f
तत्|it, that thing|वह (नपुंसक)|p:तद्.n
एषः|this (masculine)|यह (पुल्लिंग)|p:एतद्.m
एषा|this (feminine)|यह (स्त्रीलिंग)|p:एतद्.f
एतत्|this (neuter)|यह (नपुंसक)|p:एतद्.n
बालकः|boy|लड़का|m
बालिका|girl|लड़की|f
# s2-4
कः|who (a man)|कौन (पुरुष)|p:किम्.m
का|who (a woman)|कौन (स्त्री)|p:किम्.f
शिक्षकः|teacher (a man)|शिक्षक|m
शिक्षिका|teacher (a woman)|शिक्षिका|f
छात्रः|student (a boy)|छात्र|m
छात्रा|student (a girl)|छात्रा|f
वैद्यः|doctor|वैद्य, डॉक्टर|m
कृषकः|farmer|किसान|m
गायिका|singer (a woman)|गायिका|f
# s2-5
अस्मि|am|हूँ|v2:asa~
त्वम्|you (to a friend or child)|तुम|p:युष्मद्
असि|are (you, to a friend)|हो (त्वम् के साथ)|v2:asa~
च|and|और|x
अपि|also, too|भी|x
वा|or|या|x
# s2-6
पर्वतः|mountain|पर्वत, पहाड़|m
उन्नतः|tall, high|ऊँचा|adj
नूतनः|new|नया|adj
पुरातनः|old, ancient|पुराना|adj
विशालः|large, vast|विशाल, बड़ा|adj
मधुरः|sweet|मीठा|adj
शीतलः|cool|ठंडा|adj
उत्तमः|excellent|उत्तम, बहुत अच्छा|adj
# s2-7
एकम्|one|एक|p:एक.n
द्वे|two|दो|p:द्वि.n
त्रीणि|three|तीन|p:त्रि.n
चत्वारि|four|चार|p:चतुर्.n
पञ्च|five|पाँच|x
षट्|six|छह|x
सप्त|seven|सात|x
अष्ट|eight|आठ|x
नव|nine|नौ|x
दश|ten|दस|x
कति|how many|कितने|x
सन्ति|are (many)|हैं (अनेक)|v2:asa~
# s3-1
पठति|reads, studies|पढ़ता है|v1:paWa~
गच्छति|goes|जाता है|v1:ga\\mx~
वदति|speaks|बोलता है|v1:vada~
खादति|eats|खाता है|v1:KAdf~
पिबति|drinks|पीता है|v1:pA\\
लिखति|writes|लिखता है|v6:liKa~
पश्यति|sees|देखता है|v1:df\\Si~r
# s3-2
करोति|does, makes|करता है|v8:qukf\\Y
हसति|laughs|हँसता है|v1:hase~
धावति|runs|दौड़ता है|v1:DAvu~^
क्रीडति|plays|खेलता है|v1:krIqf~
गायति|sings|गाता है|v1:gE\\
जानाति|knows|जानता है|v9:jYA\\
# s3-3
तौ|they two (men)|वे दो (पुल्लिंग)|p:तद्.m
ते|they (men)|वे (पुल्लिंग)|p:तद्.m
ताः|they (women)|वे (स्त्रीलिंग)|p:तद्.f
स्तः|are (two)|हैं (दो)|v2:asa~
अश्वः|horse|घोड़ा|m
मयूरः|peacock|मोर|m
महिला|woman, lady|महिला|f
नृत्यति|dances|नाचता है|v4:nftI~
# s3-4
आवाम्|we two|हम दो|p:अस्मद्
वयम्|we|हम सब|p:अस्मद्
युवाम्|you two|तुम दो|p:युष्मद्
यूयम्|you all|तुम सब|p:युष्मद्
मिलति|meets|मिलता है|v6:mila~^
चलति|walks, moves|चलता है|v1:cala~
नमति|bows to|प्रणाम करता है|v1:Ra\\ma~
# s3-5
कुत्र|where|कहाँ|x
अत्र|here|यहाँ|x
तत्र|there|वहाँ|x
सर्वत्र|everywhere|सब जगह|x
कदा|when|कब|x
अद्य|today|आज|x
श्वः|tomorrow|कल (आने वाला)|x
ह्यः|yesterday|कल (बीता हुआ)|x
अधुना|now|अब|x
प्रातः|in the morning|सुबह|x
सायम्|in the evening|शाम को|x
# s3-6
किन्तु|but|लेकिन|x
यतः|because|क्योंकि|x
एव|only, indeed|ही|x
शीघ्रम्|quickly|जल्दी|x
मन्दम्|slowly, softly|धीरे|x
उच्चैः|loudly|ज़ोर से|x
सदा|always|हमेशा|x
सम्यक्|well, properly|अच्छी तरह|x
बहु|much, a lot|बहुत|x
# s4-1
कविः|poet|कवि|m
साधुः|holy man|साधु|m
वायुः|wind|वायु, हवा|m
अग्निः|fire|अग्नि, आग|m
मतिः|mind, intellect|बुद्धि|f
पृथिवी|earth|पृथ्वी, धरती|f
लेखनी|pen|कलम|f
वानरः|monkey|बंदर|m
# s4-2
ग्रामः|village|गाँव|m
विद्यालयः|school|विद्यालय, स्कूल|m
पत्रम्|letter (to post)|पत्र, चिट्ठी|n
चित्रम्|picture|चित्र, तस्वीर|n
दुग्धम्|milk|दूध|n
ओदनः|cooked rice|भात|m
मार्गः|road, way|मार्ग, रास्ता|m
नयति|takes, leads|ले जाता है|v1:RI\\Y
पृच्छति|asks|पूछता है|v6:pra\\Ca~
# s4-3
सह|together with|के साथ|x
विना|without|के बिना|x
हस्तः|hand|हाथ|m
नेत्रम्|eye|आँख|n
पादः|foot|पैर|m
मुखम्|mouth, face|मुँह, चेहरा|n
यानम्|vehicle|वाहन, गाड़ी|n
आनन्दः|joy|आनन्द, खुशी|m
मत्स्यः|fish|मछली|m
जीवति|lives, is alive|जीता है|v1:jIva~
# s4-4
यच्छति|gives|देता है|v1:dA\\R
नमः|salutation to|को नमस्कार|x
शिवः|Shiva|शिव|m
गणेशः|Ganesha|गणेश|m
धनम्|money, wealth|धन|n
मोदकः|modaka (a sweet)|मोदक|m
रोचते|is pleasing to|अच्छा लगता है|v1:ruca~\\
पठनम्|reading, study|पढ़ना, पढ़ाई|n
सुखम्|happiness|सुख|n
मह्यम्|to me, for me|मुझे, मेरे लिए|p:अस्मद्
# s4-5
पतति|falls|गिरता है|v1:patx~
आगच्छति|comes|आता है|v1:ga\\mx~:AN
आनयति|brings|लाता है|v1:RI\\Y:AN
कुतः|from where|कहाँ से|x
पर्णम्|leaf|पत्ता|n
आकाशः|sky|आकाश, आसमान|m
मेघः|cloud|बादल|m
कूपः|well (for water)|कुआँ|m
समुद्रः|sea|समुद्र|m
दूरे|far away|दूर|x
# s4-6
तस्य|his|उसका (पुरुष का)|p:तद्.m
तस्याः|her|उसका (स्त्री का)|p:तद्.f
तव|your (to a friend)|तुम्हारा|p:युष्मद्
कस्य|whose|किसका|p:किम्.m
दशरथः|Dasharatha (Rama's father)|दशरथ (राम के पिता)|m
भारतम्|India|भारत|n
देशः|country|देश|m
भाषा|language|भाषा|f
संस्कृतम्|Sanskrit|संस्कृत|n
वर्णः|colour, letter|रंग, अक्षर|m
# s4-7
वसति|dwells, lives in|रहता है|v1:va\\sa~
तिष्ठति|stands, stays|खड़ा है, रुकता है|v1:zWA\\
उपविशति|sits down|बैठता है|v6:vi\\Sa~:upa
सिंहः|lion|सिंह, शेर|m
उद्यानम्|garden|उद्यान, बगीचा|n
तडागः|pond|तालाब|m
आसनम्|seat|आसन|n
पात्रम्|vessel, pot|बर्तन|n
उपरि|above, on top of|के ऊपर|x
अधः|below|के नीचे|x
# s4-8
हे|O (calling someone)|हे, अरे|x
वत्सः|dear child|बच्चा, वत्स|m
भक्तः|devotee|भक्त|m
ईश्वरः|God, lord|ईश्वर|m
रक्षति|protects|रक्षा करता है|v1:rakza~
# s5-1
परिवारः|family|परिवार|m
पिता|father|पिता|rm:पितृ
माता|mother|माता, माँ|rf:मातृ
भ्राता|brother|भाई|rm:भ्रातृ
भगिनी|sister|बहन|f
पितामहः|grandfather (father's father)|दादा|m
पितामही|grandmother (father's mother)|दादी|f
मातुलः|uncle (mother's brother)|मामा|m
पुत्री|daughter|बेटी|f
पत्नी|wife|पत्नी|f
कथा|story|कथा, कहानी|f
ज्येष्ठः|elder, eldest|बड़ा (उम्र में)|adj
# s5-2
अन्नम्|food|भोजन, अन्न|n
रोटिका|flatbread, roti|रोटी|f
शाकम्|vegetable|सब्ज़ी|n
आम्रम्|mango|आम|n
लवणम्|salt|नमक|n
शर्करा|sugar|चीनी|f
पाकशाला|kitchen|रसोई|f
द्वारम्|door|दरवाज़ा|n
पिपासा|thirst|प्यास|f
पचति|cooks|पकाता है|v1:qupa\\ca~^z
इच्छति|wants|चाहता है|v6:izu~
# s5-3
समयः|time|समय|m
पञ्चवादनम्|five o'clock|पाँच बजे|n
सप्तवादनम्|seven o'clock|सात बजे|n
दिनम्|day|दिन|n
रात्रिः|night|रात|f
सप्ताहः|week|सप्ताह, हफ़्ता|m
मासः|month|महीना|m
वर्षम्|year|वर्ष, साल|n
द्वादश|twelve|बारह|x
उत्तिष्ठति|gets up|उठता है|v1:zWA\\:ud
सोमवासरः|Monday|सोमवार|m
मङ्गलवासरः|Tuesday|मंगलवार|m
बुधवासरः|Wednesday|बुधवार|m
गुरुवासरः|Thursday|गुरुवार|m
शुक्रवासरः|Friday|शुक्रवार|m
शनिवासरः|Saturday|शनिवार|m
रविवासरः|Sunday|रविवार|m
# s5-4
कृपया|please|कृपया|x
मा|do not|मत|x
क्षम्यताम्|sorry, excuse me|क्षमा कीजिए|x
पाठः|lesson|पाठ|m
चिन्ता|worry|चिन्ता|f
शृणोति|hears, listens|सुनता है|v1:Sru\\
प्रविशति|enters|प्रवेश करता है|v6:vi\\Sa~:pra
स्मरति|remembers|याद करता है|v1:smf\\
विस्मरति|forgets|भूलता है|v1:smf\\:vi
# s5-5
आसीत्|was|था|v2:asa~
आसन्|were|थे|v2:asa~
पुरा|long ago|पुराने समय में|x
एकदा|once, one day|एक बार, एक दिन|x
अनन्तरम्|after that|उसके बाद|x
गतवान्|went (a man)|गया|x
गतवती|went (a woman)|गई|x
काकः|crow|कौआ|m
घटः|pot, pitcher|घड़ा|m
राजा|king|राजा|nm:राजन्
# s5-6
भवति|becomes, happens|होता है|v1:BU
परश्वः|the day after tomorrow|परसों (आने वाला)|x
अवश्यम्|certainly|ज़रूर|x
यदि|if|यदि, अगर|x
तर्हि|then, in that case|तो|x
परीक्षा|exam|परीक्षा|f
उत्सवः|festival|उत्सव, त्योहार|m
कार्यम्|work, task|कार्य, काम|n
# s5-7
आपणः|shop|दुकान|m
मूल्यम्|price|मूल्य, दाम|n
कियत्|how much|कितना|x
शतम्|hundred|सौ|n
रूप्यकम्|rupee|रुपया|n
वस्त्रम्|cloth, garment|वस्त्र, कपड़ा|n
शाटिका|sari|साड़ी|f
क्रीणाति|buys|खरीदता है|v9:qukrI\\Y
अधिकः|too much, more|ज़्यादा|adj
रक्तः|red|लाल|adj
श्वेतः|white|सफ़ेद|adj
कृष्णः|black|काला|adj
नीलः|blue|नीला|adj
पीतः|yellow|पीला|adj
हरितः|green|हरा|adj
# s6-1
हिमम्|snow|बर्फ़|n
आलयः|abode, dwelling|निवास-स्थान|m
हिमालयः|the Himalaya|हिमालय|m
उदयः|rising|उदय, उगना|m
सूर्योदयः|sunrise|सूर्योदय|m
इन्द्रः|Indra|इन्द्र|m
# s6-2
इति|thus (closes a quotation)|ऐसा (कथन के अन्त में)|x
आदिः|beginning|आरम्भ|m
इत्यादि|and so on|इत्यादि, वगैरह|x
सदैव|always, without fail|सदा ही|x
अत्यन्तम्|extremely|अत्यन्त, बेहद|x
# s6-3
जगत्|world|जगत, संसार|p:जगत्.n
नाथः|lord, protector|नाथ, स्वामी|m
जगन्नाथः|lord of the world|जगत का स्वामी|m
सज्जनः|good person|भला व्यक्ति|m
# s6-4
जयते|wins, triumphs|जीतता है|x
वसुधा|earth (giver of wealth)|वसुधा, धरती|f
कुटुम्बकम्|household|कुटुम्ब, कुनबा|n
अहिंसा|non-violence|अहिंसा|f
परमः|highest|परम, सबसे ऊँचा|adj
लभते|obtains|पाता है|v1:qula\\Ba~\\z
श्रद्धावान्|one who has faith|श्रद्धा रखने वाला|x
# s6-5
सर्वे|all (people)|सब लोग|p:सर्व.m
सुखिनः|happy (many)|सुखी (अनेक)|x
तमः|darkness|अंधकार, अँधेरा|p:तमस्.n
ज्योतिः|light (brightness)|ज्योति, प्रकाश|x
मृत्युः|death|मृत्यु|m
अमृतम्|immortality|अमृत, अमरता|n
गमय|lead (someone)|ले चलो|x
# s6-6
विनयः|humility|विनय, विनम्रता|m
ददाति|gives, grants|देता है, प्रदान करता है|v3:qudA\\Y
उद्यमः|effort|उद्यम, मेहनत|m
मनोरथः|wish, daydream|मन की इच्छा|m
मृगः|deer, wild animal|हिरन, जंगली पशु|m
सुप्तः|asleep|सोया हुआ|adj
# s6-7
श्लोकः|verse|श्लोक|m
छन्दः|metre|छन्द|p:छन्दस्.n
लघु|light (not heavy), short|लघु, हल्का|x
अक्षरम्|syllable|अक्षर|n
वक्रः|curved|टेढ़ा, घुमावदार|adj
# s6-8
कर्म|action|कर्म|p:कर्मन्.n
अधिकारः|right, claim|अधिकार|m
कदाचन|ever, at any time|कभी भी|x
हेतुः|cause, motive|हेतु, कारण|m
सङ्गः|attachment|आसक्ति, लगाव|m
अकर्म|inaction|कर्म न करना|p:अकर्मन्.n
`;

export const WORDS = {};      // Sanskrit -> { sa, en, hi, gram, lesson }
export const BY_LESSON = {};  // lesson id -> [Sanskrit, …]
let lesson = '';
for (const line of RAW.trim().split('\n')) {
  if (line[0] === '#') { lesson = line.slice(2).trim(); BY_LESSON[lesson] = []; continue; }
  const [sa, en, hi, gram] = line.split('|');
  if (WORDS[sa]) throw new Error('Word listed twice: ' + sa);
  WORDS[sa] = { sa, en, hi, gram, lesson };
  BY_LESSON[lesson].push(sa);
}
// Readers of Devanagari cover the script words in two lessons instead of six.
BY_LESSON.k1 = ['e3', 'e4', 'e5', 'e6', 'e7'].flatMap(l => BY_LESSON[l]);
BY_LESSON.k2 = [...BY_LESSON.e8];

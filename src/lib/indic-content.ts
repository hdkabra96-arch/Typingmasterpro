import { IndicLang } from "./indic-layouts";

export interface IndicDrill {
  id: string;
  title: string;
  tip: string;
  phoneticHint: string;
  text: string;
}

export interface IndicPassage {
  id: string;
  title: string;
  text: string;
}

export const INDIC_DRILLS: Record<IndicLang, IndicDrill[]> = {
  hi: [
    {
      id: "hi-d1",
      title: "1. मुख्य व्यंजन (Core Consonants)",
      tip: "InScript: k=क, l=त, h=प, j=र. Keep right fingers anchored on J, K, L, ;",
      phoneticHint: "ka ta pa ra ma na sa la",
      text: "क त प र म न स ल कर मत पर मन नर सर मल कम",
    },
    {
      id: "hi-d2",
      title: "2. आ, इ, ई की मात्राएँ (Common Matras)",
      tip: "InScript: e=ा, f=ि, r=ी. Always type consonant first, then the matra.",
      phoneticHint: "naam kaam din raat paani kiran",
      text: "नाम काम दिन रात पानी किरण समय मिला सारा",
    },
    {
      id: "hi-d3",
      title: "3. उ, ऊ, ए, ओ की मात्राएँ (Vowels)",
      tip: "InScript: g=ु, t=ू, s=े, a=ो. Focus on steady accuracy before speed.",
      phoneticHint: "subah khel phool soch dost khoob",
      text: "सुबह खेल फूल सोच दोस्त खूब रोज मेल कोमल",
    },
    {
      id: "hi-d4",
      title: "4. हल्ंत और संयुक्ताक्षर (Conjuncts)",
      tip: "InScript: d=् (halant). Join letters smoothly like प्र, नमस्ते, भारत.",
      phoneticHint: "namaste bharat prayaas shakti vidya",
      text: "नमस्ते भारत प्रयास शक्ति विद्या धर्म कार्य सत्य",
    },
    {
      id: "hi-d5",
      title: "5. सरल वाक्य (Everyday Sentences)",
      tip: "Keep your eyes on the screen and type calmly at a steady rhythm.",
      phoneticHint: "aaj ka din bahut achchha hai",
      text: "आज का दिन बहुत अच्छा है। समय पर अभ्यास करने से गति बढ़ती है।",
    },
  ],
  gu: [
    {
      id: "gu-d1",
      title: "1. મુખ્ય વ્યંજન (Core Consonants)",
      tip: "InScript: k=ક, l=ત, h=પ, j=ર. Right hand rests on J, K, L, ;",
      phoneticHint: "ka ta pa ra ma na sa la",
      text: "ક ત પ ર મ ન સ લ કર મત પર મન નર સર મલ કમ",
    },
    {
      id: "gu-d2",
      title: "2. આ, ઇ, ઈ ની માત્રાઓ (Common Matras)",
      tip: "InScript: e=ા, f=િ, r=ી. Type consonant first, then the matra.",
      phoneticHint: "naam kaam din raat paani kiran",
      text: "નામ કામ દિન રાત પાણી કિરણ સમય માળા સારા",
    },
    {
      id: "gu-d3",
      title: "3. ઉ, ઊ, એ, ઓ ની માત્રાઓ (Vowels)",
      tip: "InScript: g=ુ, t=ૂ, s=ે, a=ો. Keep wrists relaxed and shoulders calm.",
      phoneticHint: "subah khel phool soch dost",
      text: "સવાર ખેલ ફૂલ સોચ દોસ્ત ખૂબ રોજ મેળ કોમળ",
    },
    {
      id: "gu-d4",
      title: "4. જોડાક્ષર અને હલંત (Conjuncts)",
      tip: "InScript: d=્ (halant). Join consonants smoothly like નમસ્તે, ગુજરાત.",
      phoneticHint: "namaste gujarat shakti vidya satya",
      text: "નમસ્તે ગુજરાત પ્રયાસ શક્તિ વિદ્યા ધર્મ કાર્ય સત્ય",
    },
    {
      id: "gu-d5",
      title: "5. સરળ વાક્યો (Everyday Sentences)",
      tip: "Focus on clean accuracy first — speed rises naturally each day.",
      phoneticHint: "kem cho aaj no divas saras che",
      text: "કેમ છો આજનો દિવસ સરસ છે. નિયમિત અભ્યાસથી ગતિ વધે છે.",
    },
  ],
};

export const INDIC_PASSAGES: Record<IndicLang, IndicPassage[]> = {
  hi: [
    {
      id: "hi-p1",
      title: "नियमित अभ्यास",
      text: "किसी भी नई कला को सीखने के लिए धैर्य और नियमित अभ्यास सबसे जरूरी है। प्रतिदिन केवल दस मिनट शांत मन से टाइपिंग करने से उंगलियों को हर कुंजी की सही जगह याद हो जाती है।",
    },
    {
      id: "hi-p2",
      title: "सुबह की शुरुआत",
      text: "सुबह की हल्की धूप जब कमरे में आती है तो मन अपने आप शांत और ताजा हो जाता है। उस समय किया गया काम अधिक साफ और जल्दी पूरा होता है।",
    },
    {
      id: "hi-p3",
      title: "सटीकता पहले",
      text: "तेज गति से पहले हमेशा शुद्धता पर ध्यान देना चाहिए। जब गलतियां कम होती हैं तो हाथ अपने आप लय में चलते हैं और गति धीरे धीरे बढ़ जाती है।",
    },
    {
      id: "hi-p4",
      title: "किताबों का महत्व",
      text: "अच्छी किताबें मनुष्य की सबसे सच्ची मित्र होती हैं। वे हमें नए विचार सिखाती हैं और हर कठिन परिस्थिति में सही रास्ता दिखाती हैं।",
    },
    {
      id: "hi-p5",
      title: "समय का सदुपयोग",
      text: "समय एक अनमोल धन है जो एक बार जाने के बाद वापस नहीं आता। इसलिए हमें अपने हर दिन की शुरुआत स्पष्ट लक्ष्य और सकारात्मक सोच के साथ करनी चाहिए।",
    },
  ],
  gu: [
    {
      id: "gu-p1",
      title: "નિયમિત અભ્યાસ",
      text: "કોઈપણ નવી કુશળતા શીખવા માટે ધીરજ અને નિયમિત અભ્યાસ સૌથી મહત્વપૂર્ણ છે. દરરોજ માત્ર દસ મિનિટ શાંત મનથી ટાઇપિંગ કરવાથી આંગળીઓને દરેક કીની સાચી જગ્યા યાદ રહી જાય છે.",
    },
    {
      id: "gu-p2",
      title: "સવારની શરૂઆત",
      text: "સવારનો કોમળ તડકો જ્યારે રૂમમાં આવે છે ત્યારે મન આપમેળે તાજું અને પ્રફુલ્લિત થઈ જાય છે. તે સમયે કરેલું કામ વધુ સારું અને ઝડપથી પૂર્ણ થાય છે.",
    },
    {
      id: "gu-p3",
      title: "ચોકસાઈ પ્રથમ",
      text: "ઝડપ કરતાં હંમેશા ચોકસાઈ પર વધુ ધ્યાન આપવું જોઈએ. જ્યારે ભૂલો ઓછી થાય છે ત્યારે હાથ આપમેળે લયમાં ચાલે છે અને ગતિ કુદરતી રીતે વધે છે.",
    },
    {
      id: "gu-p4",
      title: "પુસ્તકોનું મહત્વ",
      text: "સારા પુસ્તકો માણસના સૌથી સાચા મિત્રો છે. તેઓ આપણને નવા વિચારો શીખવે છે અને જીવનના દરેક પડાવમાં સાચો માર્ગ બતાવે છે.",
    },
    {
      id: "gu-p5",
      title: "સમયનો સદુપયોગ",
      text: "સમય એ અમૂલ્ય સંપત્તિ છે જે એકવાર વીતી ગયા પછી પાછી આવતી નથી. તેથી આપણે દરેક દિવસની શરૂઆત સ્પષ્ટ ધ્યેય અને સકારાત્મક વિચાર સાથે કરવી જોઈએ.",
    },
  ],
};

// Bol vocabulary. Edit phrases here only.
// Each phrase: [symbol, Urdu, Roman Urdu, English, Hindi-script text].
// The Hindi-script text is spoken only when the device has no Urdu voice
// (spoken Urdu and Hindi sound almost the same for these everyday phrases).
// A phrase's id comes from its English text, so keep English stable once people use the board.

const RAW = [
  { id: 'needs', ur: 'ضروریات', en: 'Needs', items: [
    ['💧', 'مجھے پانی چاہیے', 'mujhe pani chahiye', 'I need water', 'मुझे पानी चाहिए'],
    ['🍲', 'مجھے بھوک لگی ہے', 'mujhe bhook lagi hai', 'I am hungry', 'मुझे भूख लगी है'],
    ['🚻', 'مجھے واش روم جانا ہے', 'mujhe washroom jana hai', 'I need the washroom', 'मुझे वॉशरूम जाना है'],
    ['💊', 'مجھے دوائی چاہیے', 'mujhe dawai chahiye', 'I need my medicine', 'मुझे दवाई चाहिए'],
    ['🛏️', 'مجھے آرام کرنا ہے', 'mujhe aaram karna hai', 'I want to rest', 'मुझे आराम करना है'],
    ['🔄', 'میری کروٹ بدل دیں', 'meri karwat badal dein', 'Please turn me over', 'मेरी करवट बदल दें'],
    ['🥶', 'مجھے ٹھنڈ لگ رہی ہے', 'mujhe thand lag rahi hai', 'I feel cold', 'मुझे ठंड लग रही है'],
    ['🥵', 'مجھے گرمی لگ رہی ہے', 'mujhe garmi lag rahi hai', 'I feel hot', 'मुझे गर्मी लग रही है'],
    ['🕌', 'مجھے نماز پڑھنی ہے', 'mujhe namaz parhni hai', 'I want to pray', 'मुझे नमाज़ पढ़नी है'],
    ['🌀', 'پنکھا چلا دیں', 'pankha chala dein', 'Turn on the fan', 'पंखा चला दें'],
    ['📺', 'ٹی وی لگا دیں', 'TV laga dein', 'Turn on the TV', 'टीवी लगा दें'],
    ['🚪', 'مجھے باہر جانا ہے', 'mujhe bahar jana hai', 'I want to go outside', 'मुझे बाहर जाना है']
  ] },
  { id: 'pain', ur: 'درد اور جسم', en: 'Pain and body', items: [
    ['😖', 'مجھے درد ہو رہا ہے', 'mujhe dard ho raha hai', 'I am in pain', 'मुझे दर्द हो रहा है'],
    ['🤕', 'میرے سر میں درد ہے', 'mere sar mein dard hai', 'My head hurts', 'मेरे सर में दर्द है'],
    ['🤢', 'میرے پیٹ میں درد ہے', 'mere pait mein dard hai', 'My stomach hurts', 'मेरे पेट में दर्द है'],
    ['🦷', 'میرے دانت میں درد ہے', 'mere daant mein dard hai', 'My tooth hurts', 'मेरे दांत में दर्द है'],
    ['🦵', 'میری ٹانگ میں درد ہے', 'meri taang mein dard hai', 'My leg hurts', 'मेरी टांग में दर्द है'],
    ['🫁', 'سانس لینے میں مشکل ہے', 'saans lene mein mushkil hai', 'It is hard to breathe', 'सांस लेने में मुश्किल है'],
    ['🤮', 'مجھے الٹی آ رہی ہے', 'mujhe ulti aa rahi hai', 'I feel like vomiting', 'मुझे उल्टी आ रही है'],
    ['😵', 'مجھے چکر آ رہے ہیں', 'mujhe chakkar aa rahe hain', 'I feel dizzy', 'मुझे चक्कर आ रहे हैं'],
    ['🟡', 'تھوڑا درد', 'thora dard', 'A little pain', 'थोड़ा दर्द'],
    ['🔴', 'بہت زیادہ درد', 'bohat zyada dard', 'A lot of pain', 'बहुत ज़्यादा दर्द'],
    ['🩺', 'ڈاکٹر کو بلائیں', 'doctor ko bulayein', 'Call the doctor', 'डॉक्टर को बुलाएं'],
    ['🧑‍⚕️', 'نرس کو بلائیں', 'nurse ko bulayein', 'Call the nurse', 'नर्स को बुलाएं']
  ] },
  { id: 'feelings', ur: 'احساسات', en: 'Feelings', items: [
    ['😊', 'میں خوش ہوں', 'main khush hoon', 'I am happy', 'मैं ख़ुश हूँ'],
    ['😢', 'میں اداس ہوں', 'main udaas hoon', 'I am sad', 'मैं उदास हूँ'],
    ['😟', 'مجھے ڈر لگ رہا ہے', 'mujhe dar lag raha hai', 'I am scared', 'मुझे डर लग रहा है'],
    ['😠', 'مجھے غصہ آ رہا ہے', 'mujhe ghussa aa raha hai', 'I am angry', 'मुझे ग़ुस्सा आ रहा है'],
    ['😴', 'مجھے تھکاوٹ ہو رہی ہے', 'mujhe thakawat ho rahi hai', 'I feel tired', 'मुझे थकावट हो रही है'],
    ['😣', 'مجھے بے چینی ہو رہی ہے', 'mujhe bechaini ho rahi hai', 'I feel restless', 'मुझे बेचैनी हो रही है'],
    ['😕', 'مجھے سمجھ نہیں آیا', 'mujhe samajh nahin aaya', 'I did not understand', 'मुझे समझ नहीं आया'],
    ['❤️', 'مجھے آپ سے پیار ہے', 'mujhe aap se pyar hai', 'I love you', 'मुझे आप से प्यार है']
  ] },
  { id: 'people', ur: 'لوگ', en: 'People', items: [
    ['👩', 'امی کو بلائیں', 'ammi ko bulayein', 'Call my mother', 'अम्मी को बुलाएं'],
    ['👨', 'ابو کو بلائیں', 'abbu ko bulayein', 'Call my father', 'अब्बू को बुलाएं'],
    ['👧', 'بہن کو بلائیں', 'behan ko bulayein', 'Call my sister', 'बहन को बुलाएं'],
    ['👦', 'بھائی کو بلائیں', 'bhai ko bulayein', 'Call my brother', 'भाई को बुलाएं'],
    ['🧑‍🏫', 'استاد کو بلائیں', 'ustad ko bulayein', 'Call the teacher', 'उस्ताद को बुलाएं'],
    ['📞', 'فون کر دیں', 'phone kar dein', 'Please make a call for me', 'फ़ोन कर दें'],
    ['🙋', 'کوئی میرے پاس آئے', 'koi mere paas aaye', 'Someone come to me', 'कोई मेरे पास आए'],
    ['🚶', 'مجھے اکیلا چھوڑ دیں', 'mujhe akela chhor dein', 'Please leave me alone', 'मुझे अकेला छोड़ दें']
  ] },
  { id: 'quick', ur: 'جوابات', en: 'Quick replies', items: [
    ['✅', 'ہاں', 'haan', 'Yes', 'हाँ'],
    ['❌', 'نہیں', 'nahin', 'No', 'नहीं'],
    ['🤷', 'شاید', 'shayad', 'Maybe', 'शायद'],
    ['👍', 'ٹھیک ہے', 'theek hai', 'Okay', 'ठीक है'],
    ['🙏', 'شکریہ', 'shukriya', 'Thank you', 'शुक्रिया'],
    ['✋', 'رکیں', 'rukein', 'Wait / stop', 'रुकें'],
    ['🔁', 'دوبارہ بولیں', 'dobara bolein', 'Say it again', 'दोबारा बोलें'],
    ['⏳', 'ابھی نہیں', 'abhi nahin', 'Not now', 'अभी नहीं'],
    ['👋', 'السلام علیکم', 'assalam o alaikum', 'Hello', 'अस्सलाम ओ अलैकुम'],
    ['🤝', 'خدا حافظ', 'Khuda hafiz', 'Goodbye', 'ख़ुदा हाफ़िज़']
  ] }
];

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const CATEGORIES = RAW.map((c) => ({
  id: c.id,
  ur: c.ur,
  en: c.en,
  items: c.items.map(([sym, ur, ro, en, hi]) => ({ id: slug(en), cat: c.id, sym, ur, ro, en, hi }))
}));

export const BY_ID = new Map(CATEGORIES.flatMap((c) => c.items.map((i) => [i.id, i])));

export const HELP = { id: 'help', cat: 'help', sym: '🆘', ur: 'مدد کریں', ro: 'madad karein', en: 'Please help me', hi: 'मदद करें' };
export const YES = BY_ID.get('yes');
export const NO = BY_ID.get('no');

// Shown in "Most used" until the person has their own history.
export const MOST_USED_DEFAULT = [
  'i-need-water', 'i-need-the-washroom', 'i-am-in-pain', 'yes',
  'no', 'call-my-mother', 'i-need-my-medicine', 'thank-you'
];

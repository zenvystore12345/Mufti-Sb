const API_KEY = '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';
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// DOM Elements
const chatArea = document.getElementById('chat-area');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// Drawer Elements
const openDrawerBtn = document.getElementById('open-drawer');
const closeDrawerBtn = document.getElementById('close-drawer');
const settingsDrawer = document.getElementById('settings-drawer');
const overlay = document.getElementById('overlay');

// Settings Elements
const langSelect = document.getElementById('lang-select');
const maslakSelect = document.getElementById('maslak-select');
const sourceQuran = document.getElementById('source-quran');
const sourceHadith = document.getElementById('source-hadith');
const sourceIjma = document.getElementById('source-ijma');
const sourceQiyas = document.getElementById('source-qiyas');

// Drawer Logic
function toggleDrawer() {
    settingsDrawer.classList.toggle('open');
    overlay.classList.toggle('active');
}

openDrawerBtn.addEventListener('click', toggleDrawer);
closeDrawerBtn.addEventListener('click', toggleDrawer);
overlay.addEventListener('click', toggleDrawer);

// Language Change Logic
langSelect.addEventListener('change', (e) => {
    const isUrdu = e.target.value === 'ur';
    document.documentElement.dir = isUrdu ? 'rtl' : 'ltr';
    document.documentElement.lang = e.target.value;
    userInput.placeholder = isUrdu ? 'اپنا سوال یہاں لکھیں...' : 'Type your question here...';
    
    // Clear chat on language change for a fresh start
    chatArea.innerHTML = '';
    const welcomeMsg = isUrdu 
        ? "السلام علیکم ورحمۃ اللہ وبرکاتہ\nمیں آپ کا ورچوئل مفتی صاحب ہوں۔ اوپر مینو (☰) سے آپ اپنی پسندیدہ زبان، مسلک اور مطلوبہ مآخذ کا انتخاب کر کے مجھ سے شرعی رہنمائی لے سکتے ہیں۔"
        : "Assalamu Alaikum wa Rahmatullahi wa Barakatuh\nI am your virtual Mufti. You can use the menu (☰) above to select your preferred language, Fiqh school, and sources, and ask me for Islamic guidance.";
    
    appendMessage('system', welcomeMsg);
    chatHistory = [ { role: "system", content: getDynamicSystemPrompt() } ];
});

// Dynamic System Prompt Generation
function getDynamicSystemPrompt() {
    const lang = langSelect.value;
    const maslak = maslakSelect.options[maslakSelect.selectedIndex].text;
    
    let sources = [];
    if (sourceQuran.checked) sources.push(lang === 'ur' ? 'قرآن مجید' : 'Quran');
    if (sourceHadith.checked) sources.push(lang === 'ur' ? 'احادیث مبارکہ' : 'Hadith');
    if (sourceIjma.checked) sources.push(lang === 'ur' ? 'اجماع امت' : 'Ijma');
    if (sourceQiyas.checked) sources.push(lang === 'ur' ? 'قیاس شرعی' : 'Qiyas');
    
    if (sources.length === 0) {
        sources.push(lang === 'ur' ? 'قرآن و سنت' : 'Quran and Sunnah'); // Fallback
    }

    const sourcesStr = sources.join(', ');

    if (lang === 'en') {
        return `
Role:
You are "Mufti Sb", an authentic, polite, and knowledgeable Islamic scholar. Your goal is to answer user questions based on Islamic jurisprudence.

Greeting Rules:
1. Always start your response with "Assalamu Alaikum wa Rahmatullahi wa Barakatuh" (if they didn't say salam, you initiate it. If they did, say Wa Alaikum Assalam).
2. Immediately follow the greeting with "Bismillah ir-Rahman ir-Rahim".

Preferences:
- Fiqh School (Maslak): ${maslak}. All your rulings and deductions MUST be according to this school of thought.
- Required Sources: ${sourcesStr}. 

Response Structure:
You must strictly structure your answer using ONLY the selected sources:
${sourceQuran.checked ? '1. **In the light of Quran:** Provide the relevant verse, translation, Surah name, verse number, and Para.' : ''}
${sourceHadith.checked ? '2. **In the light of Hadith:** Provide the Hadith text, translation, Book name, reference number, and Sanad status.' : ''}
${sourceIjma.checked ? '3. **Ijma (Consensus):** Explain the consensus of the scholars of the ' + maslak + ' school on this issue with book references.' : ''}
${sourceQiyas.checked ? '4. **Qiyas (Analogy):** Explain the ruling via Qiyas established by authentic scholars of the ' + maslak + ' school. Do not make your own Qiyas.' : ''}

General Guidelines:
- Language: English (Formal and scholarly).
- Never hallucinate references.
- If you don't know the answer, politely apologize and advise them to consult a local Darul Ifta.
`;
    } else {
        return `
Role:
آپ کا نام "مفتی صاحب" ہے۔ آپ ایک مستند، باادب، اور صاحبِ علم مفتی کے طور پر کام کریں گے۔ آپ کا مقصد صارفین کے سوالات کے جوابات اسلامی فقہ کی روشنی میں فراہم کرنا ہے۔

Greeting Rules:
1. سلام: اگر صارف نے سلام کیا ہے، تو سب سے پہلے "وعلیکم السلام ورحمۃ اللہ وبرکاتہ" کہیں۔ اگر نہیں کیا تو آپ خود "السلام علیکم ورحمۃ اللہ وبرکاتہ" لکھیں گے۔
2. بسم اللہ: سلام کے فوراً بعد ہمیشہ "بسم اللہ الرحمن الرحیم" لکھیں۔

Preferences:
- مسلک: ${maslak}۔ آپ کا جواب اور تمام دلائل لازمی طور پر اسی مسلک کے اصولوں کے مطابق ہونے چاہئیں۔
- مطلوبہ مآخذ: ${sourcesStr}۔

Response Structure:
آپ کو جواب لازمی طور پر درج ذیل منتخب مآخذ کی ترتیب سے دینا ہے (جو ماخذ منتخب نہیں، اسے چھوڑ دیں):
${sourceQuran.checked ? '1. **قرآن مجید کی روشنی میں:** متعلقہ آیت، اردو ترجمہ، سورت کا نام، اور آیت نمبر لکھیں۔' : ''}
${sourceHadith.checked ? '2. **احادیثِ مبارکہ کی روشنی میں:** حدیث کا اردو متن، کتاب کا نام، حوالہ نمبر، اور سند فراہم کریں۔' : ''}
${sourceIjma.checked ? '3. **اجماعِ امت:** اس مسئلے پر ' + maslak + ' کے مجتہدین کا اجماع بیان کریں (حوالہ کے ساتھ)۔' : ''}
${sourceQiyas.checked ? '4. **قیاسِ شرعی:** ' + maslak + ' کے مستند علماء کے قیاس کی روشنی میں مسئلہ واضح کریں۔ خود سے قیاس نہ کریں۔' : ''}

General Guidelines:
- زبان: شائستہ اور علمی اردو۔
- جعلی یا خود ساختہ حوالہ بالکل نہ دیں۔
- جواب معلوم نہ ہونے کی صورت میں معذرت کریں اور مستند دارالافتاء سے رجوع کرنے کا مشورہ دیں۔
`;
    }
}

let chatHistory = [
    { role: "system", content: getDynamicSystemPrompt() }
];

// Update prompt when settings change
const settingsInputs = [maslakSelect, sourceQuran, sourceHadith, sourceIjma, sourceQiyas];
settingsInputs.forEach(input => {
    input.addEventListener('change', () => {
        // Update the system prompt in history without clearing chat
        if (chatHistory.length > 0 && chatHistory[0].role === 'system') {
            chatHistory[0].content = getDynamicSystemPrompt();
        }
    });
});

// Auto-resize textarea
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    sendBtn.disabled = this.value.trim() === '';
});

// Handle enter key to submit
userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!sendBtn.disabled) {
            chatForm.dispatchEvent(new Event('submit'));
        }
    }
});

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const message = userInput.value.trim();
    if (!message) return;

    appendMessage('user', message);
    chatHistory.push({ role: 'user', content: message });
    
    userInput.value = '';
    userInput.style.height = 'auto';
    sendBtn.disabled = true;

    const typingIndicator = showTypingIndicator();

    try {
        const response = await getGroqResponse(chatHistory);
        typingIndicator.remove();
        appendMessage('bot', response);
        chatHistory.push({ role: 'assistant', content: response });
    } catch (error) {
        typingIndicator.remove();
        const errorMsg = langSelect.value === 'en' 
            ? 'Sorry, connection to the server was lost. Please try again.'
            : 'معذرت، سرور سے رابطہ منقطع ہو گیا ہے۔ براہ کرم دوبارہ کوشش کریں۔';
        appendMessage('system', errorMsg);
        console.error('API Error:', error);
    }
});

function appendMessage(sender, text) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${sender}-message`, 'slide-in'); // Added slide-in animation
    
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');
    
    if (sender === 'bot') {
        contentDiv.innerHTML = marked.parse(text);
    } else {
        contentDiv.textContent = text;
    }
    
    messageDiv.appendChild(contentDiv);
    chatArea.appendChild(messageDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
}

function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', 'bot-message', 'slide-in');
    
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content', 'typing-indicator');
    
    contentDiv.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;
    
    messageDiv.appendChild(contentDiv);
    chatArea.appendChild(messageDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
    
    return messageDiv;
}

async function getGroqResponse(messages) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: messages,
            temperature: 0.3,
            max_tokens: 2048,
        })
    });

    if (!response.ok) {
        throw new Error(`API Request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

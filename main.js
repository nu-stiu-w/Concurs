
function myFunction(x) {
    x.classList.toggle("change")
}

function myFunction2(x) {
   var element = document.body;
   element.classList.toggle("dark-mode");
}

/* FAQ */
const faqs = [
    {
        "question": "Cum sunt generate planurile de studiu?",
        "answer": "Asistentul nostru AI va analizeaza personalitatea, iar bazat pe aceasta si materiile respective, va creeaza niste sesiuni echilibrate de lucru, cu tot cu pauze."
    },
    {
        "question": "Cum poate EdTech sa ma ajute sa invat?",
        "answer": "Asistentul AI va genereaza planuri de studiu, sfaturi si metode de a va motiva sa invatati eficient."
    },
    {
        "question": "Cum v-a venit ideea de a crea EdTech?",
        "answer": "Am vrut sa cream o platforma ce ii ajuta pe studentii care intampina dificultati in cursurile scolare sa inteleaga lectiile mai bine."
    },
    {
        "question": "Asistentul AI ma poate ajuta la toate materiile?",
        "answer": "Da, asistentul AI va ofera explicatii pe intelesul tuturor referitoare la orice materie"
    },
    {
        "question": "Cum pot fi sigura ca acest site ma va ajuta?",
        "answer": "Peste 10.000 de elevi au observat o schimbare brusca, pozitiva nu doar in activitatea scolara, dar si in cunostiintele personale dupa folosirea site ului nostru."
    }
];

const faqUl = document.getElementById('faq-ul');

faqs.forEach(faq => {
    const li = document.createElement('li');
    li.classList.add('faq-li');

    li.innerHTML = `
    <details class="open:shadow-lg p-6">
      <summary class="text-sm text-slate-900 font-semibold relative cursor-pointer">
        ${faq.question}
      </summary>
      <article class="mt-3 text-sm">
        <p>${faq.answer}</p>
      </article>
    </details>
  `;

    faqUl.appendChild(li);
});



// 1. Definim istoricul cu un "System Prompt" conform cerinței 2 din fișă
let conversationHistory = [
    { 
        role: "system", 
        content: "Ești asistentul virtual al start-up-ului nostru tech. Ești prietenos, concis și răspunzi doar în limba română." 
    }
];

async function sendMessageToAI() {
    const inputField = document.getElementById('chat-input');
    const userText = inputField.value.trim();
    const chatMessages = document.getElementById('chat-messages');
    const typingIndicator = document.getElementById('typing-indicator');

    // Validare: nu trimitem mesaje goale (Cerința 3.2 din fișă)
    if (userText === "") return;

    // Afișăm mesajul utilizatorului în interfață
    renderMessage(userText, 'user');
    inputField.value = ""; // Golește input-ul

    // Adăugăm în istoric
    conversationHistory.push({ role: "user", content: userText });

    // Activăm indicatorul de scriere și dezactivăm butonul (Cerința 2.3)
    typingIndicator.classList.remove('hidden');
    document.getElementById('send-btn').disabled = true;

    try {
        // Cererea către Ollama (folosind tinyllama pentru a evita eroarea de RAM)
        const response = await fetch('http://localhost:11434/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'tinyllama', // <--- AM SCHIMBAT AICI
                messages: conversationHistory,
                temperature: 0.7,
                max_tokens: 400
            })
        });

        if (!response.ok) throw new Error('Eroare la serverul AI');

        const data = await response.json();
        const aiReply = data.choices[0].message.content;

        // Salvează răspunsul în istoric pentru context
        conversationHistory.push({ role: "assistant", content: aiReply });

        // Afișează răspunsul AI (cu innerText pentru securitate - Cerința 1.4)
        renderMessage(aiReply, 'assistant');

    } catch (error) {
        // Gestionare erori în UI (Cerința 3.1)
        renderMessage("Asistentul nu este disponibil momentan. Încearcă din nou.", 'error');
        console.error(error);
    } finally {
        // Ascundem indicatorul și reactivăm butonul
        typingIndicator.classList.add('hidden');
        document.getElementById('send-btn').disabled = false;
    }
}

// Funcție utilitară pentru a afișa bulele de chat
function renderMessage(text, type) {
    const chatMessages = document.getElementById('chat-messages');

    if (!chatMessages) {
        console.warn("Widget-ul de chat nu a fost găsit pe această pagină.");
        return; 
    }



    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', type);
    messageDiv.innerText = text; // Securitate împotriva XSS
    chatMessages.appendChild(messageDiv);


    
    // Auto-scroll la ultimul mesaj
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Ascultăm click-ul pe buton
document.getElementById('send-btn').addEventListener('click', sendMessageToAI);

// Permitem trimiterea mesajului și cu tasta ENTER
document.getElementById('chat-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessageToAI();
});
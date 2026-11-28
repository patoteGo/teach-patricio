/* Português — glossary, single source of truth.
   Rendered by reference/glossary (cards + search) and used by course.js for
   hover tooltips on the first mention of each term in a lesson.
   match: case-insensitive phrases to find in lesson text (both languages).
   lesson: 1-based index into nav.js pages[] (links the card back). */
window.GLOSSARY = [
	{ term: "Falso amigo / false friend", match: ["falsos amigos", "falso amigo", "false friends", "false friend"], lesson: 1,
		pt: "Palavra que parece igual nas duas línguas e significa outra coisa (polvo, roxo, escova).", en: "A word that looks the same in both languages and means something else (polvo, roxo, escova)." },
	{ term: "Interferência linguística", match: ["interferência linguística", "linguistic interference", "interferência", "interference"], lesson: 1,
		pt: "Quando o cérebro reusa a outra língua sem avisar porque a palavra certa falta.", en: "When the brain reuses the other language without telling you because the right word is missing." },
	{ term: "Portuñol", match: ["portuñol"], lesson: 1,
		pt: "A mistura de espanhol e português que o brasileiro entende e, por isso, raramente corrige.", en: "The Spanish-Portuguese mix Brazilians understand and therefore rarely correct." },
	{ term: "Acomodação consentida", match: ["acomodação consentida", "consented accommodation"], lesson: 1,
		pt: "O interlocutor entende e acomoda o erro em vez de corrigir (Rojas, UnB 2006).", en: "The listener understands and accommodates the error instead of correcting it (Rojas, UnB 2006)." },
	{ term: "Fossilização", match: ["fossiliza", "fossilização", "fossilizes", "fossilization"], lesson: 1,
		pt: "Erro que vira hábito permanente porque ninguém corrige.", en: "An error that becomes a permanent habit because nobody corrects it." },
	{ term: "Recuperação / retrieval", match: ["recuperação", "retrieval"], lesson: 1,
		pt: "Tirar a resposta da memória sem pistas; é o esforço que fixa.", en: "Pulling the answer from memory without clues; the effort is what makes it stick." },
	{ term: "Repetição espaçada", match: ["repetição espaçada", "spaced repetition", "espaçamento", "spacing"], lesson: 1,
		pt: "Revisar em intervalos crescentes (dia 1, 3, 7) em vez de reler de uma vez.", en: "Reviewing at growing intervals (day 1, 3, 7) instead of rereading all at once." },
	{ term: "Vogal átona", match: ["átonas", "átona", "unstressed"], lesson: 2,
		pt: "Vogal sem acento tônico; o PT brasileiro a reduz (\"dedo\" → \"dêdu\").", en: "A vowel without stress; Brazilian PT reduces it (\"dedo\" → \"dêdu\")." },
	{ term: "Palatalização", match: ["palataliza", "palatalizes", "palatalização"], lesson: 2,
		pt: "T e D antes de i viram \"tch\" e \"dj\": tia → tchia, dia → djia.", en: "T and D before i become \"tch\" and \"dj\": tia → tchia, dia → djia." },
	{ term: "Vogal nasal", match: ["vogais nasais", "vogal nasal", "nasal vowel", "nasaliza", "nasalizes"], lesson: 2,
		pt: "Vogal que ressoa no nariz (pão, não, bom); o espanhol não tem.", en: "A vowel that resonates in the nose (pão, não, bom); Spanish has none." },
	{ term: "Vogal aberta / fechada", match: ["aberta/fechada", "open/closed"], lesson: 2,
		pt: "A abertura da vogal tônica muda o sentido: avó (aberta) × avô (fechada).", en: "Stressed-vowel openness changes meaning: avó (open) × avô (closed)." },
	{ term: "Sotaque", match: ["sotaque", "accent"], lesson: 2,
		pt: "O som que entrega a língua materna, mesmo com vocabulário certo.", en: "The sound that gives away your native language, even with the right vocabulary." },
];

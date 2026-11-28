/* EP Software — glossary, single source of truth.
   Rendered by reference/glossary (cards + search) and used by course.js for
   hover tooltips on the first mention of each term in a lesson.
   match: case-insensitive phrases to find in lesson text (both languages).
   lesson: 1-based index into nav.js pages[] (links the card back). */
window.GLOSSARY = [
	{ term: "Slop", match: ["slop"], lesson: 1,
		pt: "Software feito pra uma necessidade imaginada, sem uma pessoa real por trás.", en: "Software built for an imagined need, with no real person behind it." },
	{ term: "Descoberta / discovery", match: ["descoberta", "discovery"], lesson: 1,
		pt: "Entrevista para entender o processo e o bloqueio real de alguém antes de escrever código.", en: "An interview to understand someone's process and real blocker before writing code." },
	{ term: "The Mom Test", match: ["the mom test", "mom test"], lesson: 1,
		pt: "Livro de Rob Fitzpatrick: pergunte sobre o passado, nunca sobre o futuro.", en: "Rob Fitzpatrick's book: ask about the past, never the future." },
	{ term: "Mentira educada / polite lie", match: ["mentira educada", "polite lies", "polite lie"], lesson: 1,
		pt: "O \"sim\" gentil a uma pergunta sobre o futuro (\"você usaria?\"), que não revela comportamento real.", en: "The kind \"yes\" to a question about the future (\"would you use it?\"), revealing no real behavior." },
	{ term: "Gargalo do lado da demanda", match: ["lado da demanda", "demand side"], lesson: 1,
		pt: "Sem clientes, o bloqueio está em ser achada, receber a 1ª mensagem, cotar e fechar, não em gerenciar pedidos.", en: "With no customers, the blocker is being found, getting the 1st message, quoting and closing, not managing orders." },
	{ term: "Pele no jogo / skin in the game", match: ["pele no jogo", "skin in the game"], lesson: 1,
		pt: "Sinal de seriedade: ela já fez, investiu ou recebeu algo.", en: "A seriousness signal: she has already done, invested in or received something." },
	{ term: "SSR", match: ["ssr"], lesson: 1,
		pt: "Server-side rendering: o Astro (Node) monta o HTML no servidor a cada request.", en: "Server-side rendering: Astro (Node) builds the HTML on the server on every request." },
	{ term: "Middleware", match: ["middleware"], lesson: 1,
		pt: "Os portões do pipeline .NET que toda requisição atravessa, em ordem (ExceptionHandler, CORS, Authentication...).", en: "The .NET pipeline gates every request passes through, in order (ExceptionHandler, CORS, Authentication...)." },
	{ term: "CORS", match: ["cors"], lesson: 1,
		pt: "Regra do navegador para chamadas entre origens diferentes; o proxy do Vite (dev) ou um reverse proxy (prod) evita o problema.", en: "The browser's rule for cross-origin calls; the Vite proxy (dev) or a reverse proxy (prod) sidesteps it." },
	{ term: "Mesma origem / same origin", match: ["mesma origem", "same origin"], lesson: 1,
		pt: "Mesmo domínio + porta; só assim o cookie do navegador viaja sozinho.", en: "Same domain + port; only then does the browser cookie travel on its own." },
	{ term: "Controller", match: ["controller"], lesson: 1,
		pt: "Recebe a rota e chama o serviço; sem regra de negócio.", en: "Receives the route and calls the service; no business rules." },
	{ term: "Service", match: ["service", "serviço"], lesson: 1,
		pt: "Camada Application com a regra de negócio; depende de interfaces, não de implementações.", en: "The Application-layer business logic; depends on interfaces, not implementations." },
	{ term: "Camadas / Clean Architecture", match: ["camadas", "layers"], lesson: 1,
		pt: "Core ← Application ← Infrastructure ← Api: as dependências apontam pra dentro; o Core não depende de ninguém.", en: "Core ← Application ← Infrastructure ← Api: dependencies point inward; Core depends on nobody." },
	{ term: "EF Core", match: ["ef core"], lesson: 1,
		pt: "O ORM do .NET usado na Infrastructure para falar com o SQLite.", en: "The .NET ORM used in Infrastructure to talk to SQLite." },
	{ term: "401", match: ["401"], lesson: 1,
		pt: "Resposta \"não autenticado\": geralmente o cookie não chegou ao .NET.", en: "\"Unauthenticated\" response: usually the cookie didn't reach .NET." },
];

/* Lob (interview) — glossary, single source of truth.
   Rendered by reference/glossary (cards + search) and used by course.js for
   hover tooltips on the first mention of each term in a lesson.
   match: case-insensitive phrases to find in lesson text (both languages).
   lesson: 1-based index into nav.js pages[] (links the card back). */
window.GLOSSARY = [
	{ term: "Lob", match: ["Lob"], lesson: 1,
		pt: "Empresa que automatiza mala direta: criar, validar endereço, rotear, imprimir, rastrear e entregar correspondência física.",
		en: "Company that automates direct mail: create, validate addresses, route, print, track, and deliver physical mail." },
	{ term: "Frontdoor", match: ["Frontdoor"], lesson: 1,
		pt: "Time interno da Lob, dono da API voltada ao cliente e de parte da interface. Não é a empresa Frontdoor, Inc.",
		en: "Lob's internal team that owns the customer-facing API and part of the interface. Not the company Frontdoor, Inc." },
	{ term: "SQS", match: ["SQS"], lesson: 1,
		pt: "Amazon Simple Queue Service: fila gerenciada da AWS. Padrões a revisar: consumidores, idempotência e DLQ.",
		en: "Amazon Simple Queue Service: AWS's managed queue. Patterns to review: consumers, idempotency, and DLQ." },
	{ term: "DLQ", match: ["DLQ", "dead-letter queue"], lesson: 1,
		pt: "Dead-letter queue: fila para onde vão as mensagens que falharam depois de N tentativas, para inspeção e reprocessamento.",
		en: "Dead-letter queue: where messages go after failing N times, so they can be inspected and replayed." },
	{ term: "Idempotência", match: ["idempotência", "idempotency"], lesson: 1,
		pt: "Processar a mesma mensagem duas vezes dá o mesmo resultado que processar uma vez. Essencial com retries.",
		en: "Processing the same message twice gives the same result as processing it once. Essential with retries." },
	{ term: "Presigned URL", match: ["presigned URLs", "presigned URL"], lesson: 1,
		pt: "URL temporária e assinada do S3 que permite um upload ou download direto sem expor credenciais.",
		en: "A temporary, signed S3 URL that allows a direct upload or download without exposing credentials." },
	{ term: "Feature flag", match: ["feature flag"], lesson: 1,
		pt: "Chave em runtime que liga ou desliga um comportamento sem novo deploy; preserva a reversibilidade de uma mudança.",
		en: "A runtime switch that turns a behavior on or off without a new deploy; keeps a change reversible." },
	{ term: "Rapport", match: ["rapport"], lesson: 1,
		pt: "Conexão inicial com o entrevistador nos primeiros minutos, antes do pitch.",
		en: "The initial connection with the interviewer in the first minutes, before the pitch." },
];

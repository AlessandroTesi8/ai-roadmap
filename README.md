# Roadmap dell'AI

Una mappa ad albero per studiare l'AI, dalla matematica ai modelli di oggi. Ogni nodo è un corso, un argomento o un paper; aprendolo si vede tutto quello che contiene.

Per ora i nodi sono due corsi dell'Università di Pisa, Computer Vision e Human Language Technologies, con videolezioni interattive, esperimenti, quiz e ripasso. Sono appunti personali di studio, non materiale ufficiale dei corsi.

## Come è fatta

- `index.html`, `roadmap.js`, `roadmap.css`: l'albero, stile NeetCode, senza dipendenze.
- `roadmap.json`: i nodi. Ognuno dichiara in `requires` da quali nodi dipende, e la posizione si calcola da sola: aggiungere un nodo basta ad agganciarlo all'albero.
- `cv/`, `hlt/`: i corsi, costruiti con Lectio. I progressi restano nel browser.

**Crediti:** le lezioni sono realizzate con [Lectio](https://github.com/fabiopsh/lectio-framework), il framework per videolezioni di Fabio Piscitelli. Esperimenti, quiz, ripasso e roadmap sono estensioni di Alessandro Tesi. La voce è sintetica (Gemini TTS).

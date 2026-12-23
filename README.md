# Roadmap dell'AI

Una mappa ad albero per studiare l'AI, dalla matematica ai modelli di oggi. Ogni nodo è un corso, un argomento o un paper; aprendolo si vede tutto quello che contiene.

Per ora i nodi sono:

- **Computer Vision**, **Human Language Technologies** e **Data Mining**, tre corsi dell'Università di Pisa, con videolezioni interattive, esperimenti, quiz e ripasso. Sono appunti personali di studio, non materiale ufficiale dei corsi.
- **Machine Learning**, le videolezioni di Fabio Piscitelli, collegate dal suo sito.
- **Ottimizzatori**, un nodo specializzato che dipende da Machine Learning: discesa del gradiente e momentum, Adam e AdamW, Muon, e il record di Fermion Research su modded-nanogpt. Le fonti sono articoli e post pubblici (Kingma & Ba, Loshchilov & Hutter, Keller Jordan, Fermion Research).

## Come è fatta

- `index.html`, `roadmap.js`, `roadmap.css`: l'albero, stile NeetCode, senza dipendenze.
- `roadmap.json`: i nodi. Ognuno dichiara in `requires` da quali nodi dipende, e la posizione si calcola da sola: aggiungere un nodo basta ad agganciarlo all'albero.
- `cv/`, `hlt/`, `dm/`, `ottimizzatori/`: i corsi, costruiti con Lectio. I progressi restano nel browser.

**Crediti:** le lezioni sono realizzate con [Lectio](https://github.com/fabiopsh/lectio-framework), il framework per videolezioni di Fabio Piscitelli. Esperimenti, quiz, ripasso e roadmap sono estensioni di Alessandro Tesi. La voce è sintetica (Gemini TTS).

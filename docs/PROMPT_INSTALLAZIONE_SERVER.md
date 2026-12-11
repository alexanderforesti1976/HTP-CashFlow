# Istruzioni per la sessione Claude Code che porta l'app sul server HTP (10.0.0.220) e la gestisce SOLO li'

Decisione di Alex (CEO, 11/12/2026): "non voglio piu' niente online". Da ora l'app "cash flow / conto economico" di High Tech Project S.r.l. vive e si modifica SOLO sul server aziendale 10.0.0.220, in locale. Niente GitHub Pages, niente Firebase, niente servizi esterni per l'app e per i dati.
Rispondi in italiano, breve e diretto, un passo alla volta.

## Punto di partenza
- Repository `alexanderforesti1976/HTP-CashFlow` (oggi pubblico su GitHub; ramo `main`). Ti viene dato anche come file `HTP-CashFlow.bundle` (`git clone HTP-CashFlow.bundle`): usa quello, e' completo di storia.
- App = cartella `nuova/` (pagine `index.html`, `ce.html`, `motore.js`, `dati.json`, `note.json`, `aggiornamento.json`). Test: `node tools/test_motore.js` (deve dare TEST OK). Regole di lavoro e storia delle decisioni: `CLAUDE.md` e `docs/REVISIONI.md` (leggerli per intero).
- Oggi i parametri modificati nella pagina si salvano su Firebase Realtime Database (`nuova/index.html`: `DBS`, `dbGet`, `salva`). Va sostituito.

## Cosa fare, in ordine
1. Verificare 10.0.0.220: sistema operativo, cosa e' installato (web server, Python, Node, git), se e' raggiungibile da telefono fuori ufficio (VPN, indirizzo pubblico con password o solo rete interna). Chiedere ad Alex solo cio' che non si ricava dalla macchina.
2. Clonare il repository dal bundle in una cartella locale del server (repository git SOLO locale, nessun remoto) e servire `nuova/` come sito (web server a scelta, il piu' semplice per quel sistema).
3. Sostituire Firebase con un servizio di salvataggio sul server: stesse operazioni della pagina (GET e PUT di un JSON con campi `P`, `ts`, `cosa`), file su disco, copia giornaliera con data conservata almeno 30 giorni, su un disco o una cartella diversa dalla cartella dell'app. In `nuova/index.html` cambiare `DBS` verso il servizio locale. Non toccare formule, parametri, dati.
4. Proteggere tutto con utente e password. Mai committare password.
5. Provare: aprire la pagina, cambiare un parametro (CIG), ricaricare e verificare che si salvi, rimettere il valore di prima; `node tools/test_motore.js` = TEST OK.
6. Da questo momento si lavora solo qui: quando Alex passa dati nuovi (ordini aperti, bilanci, fatture), applicare gli stessi passi di `CLAUDE.md` (`tools/ordini_to_dati.py`, `tools/aggiorna_nuova.py`, test, riga in `docs/REVISIONI.md`, commit nel repository locale). Copia di sicurezza periodica dell'intero repository fuori dal server.
7. SOLO dopo che Alex ha provato la nuova app e ha detto di spegnere la vecchia, e solo con il suo OK esplicito per ciascun punto: (a) rendere privato o cancellare il repository su GitHub e disattivare GitHub Pages, (b) cancellare dal Firebase `htp-tools` i percorsi `htp_cashflow_nuova` e `htp_cashflow/nuova` (lo fa Alex dalla console). Sono azioni irreversibili: prima verificare di avere il bundle e una copia del repository.

## Regole del progetto (sintesi, il testo completo e' in CLAUDE.md)
- Non cambiare formule, percentuali o parametri di calcolo senza l'ok esplicito di Alex ("applica"); "guarda/leggi/cerca" = solo leggere.
- Mai nomi di dipendenti o dati personali nei file dell'app; mai password nel repository.
- Ogni modifica a dati, parametri, formule o conclusioni si registra in `docs/REVISIONI.md` con una riga nuova (mai riscrivere le vecchie).
- Mai scrivere "utile" da solo: dire se e' risultato operativo, utile ante imposte (dopo TFM) o utile netto (dopo TFM, IRES e IRAP).
- Non esiste CIG nel 2026: parte a gennaio 2027.

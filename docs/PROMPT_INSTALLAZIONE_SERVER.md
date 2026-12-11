# Istruzioni per la sessione Claude Code che installa l'app sul server HTP (10.0.0.220)

Contesto: l'app "cash flow / conto economico" di High Tech Project S.r.l. e' oggi pubblicata su GitHub Pages
(https://alexanderforesti1976.github.io/HTP-CashFlow/nuova/index.html, repository pubblico `alexanderforesti1976/HTP-CashFlow`, ramo `main`, cartella `nuova/`).
Alex (CEO) vuole spostarla sul server aziendale 10.0.0.220 per sicurezza dei dati e dei salvataggi. Rispondi in italiano, breve e diretto, un passo alla volta.

## Problemi da risolvere (perche' si sposta)
1. `nuova/dati.json` (ricavi, costi, cassa, clienti e fornitori) e' oggi pubblico su internet.
2. I parametri modificati nella pagina si salvano su Firebase Realtime Database (`htp-tools-default-rtdb.europe-west1.firebasedatabase.app`, percorsi `htp_cashflow_nuova.json` e `htp_cashflow/nuova.json`) con regole aperte: chiunque conosca l'indirizzo puo' leggerlo e, probabilmente, scriverlo. Il codice e' in `nuova/index.html` (funzioni `dbGet`, `salva`, `DBS`).

## Cosa fare
1. Verificare il sistema su 10.0.0.220 (Windows, Linux, NAS), cosa e' gia' installato (web server, Python, Node) e se e' raggiungibile da telefono fuori ufficio (VPN o indirizzo pubblico). Chiedere ad Alex solo cio' che non si ricava dalla macchina.
2. Clonare il repository e copiare sul server la cartella `nuova/` come sito statico. La pagina carica `motore.js`, `dati.json`, `note.json`, `aggiornamento.json` con percorsi relativi.
3. Sostituire Firebase con un piccolo servizio di salvataggio sul server: stesse due operazioni della pagina (GET e PUT di un JSON con campi `P`, `ts`, `cosa`), file su disco, copia giornaliera con data, conservare almeno 30 giorni. In `nuova/index.html` cambiare `DBS` perche' punti al servizio del server. Non toccare formule, parametri, dati.
4. Proteggere tutto con utente e password (HTTP basic o equivalente), mai committare password nel repository.
5. Provare: aprire la pagina, cambiare un parametro (CIG), ricaricare e verificare che si salvi, poi rimettere il valore di prima; `node tools/test_motore.js` deve dare TEST OK.
6. Aggiornamenti futuri: lo script `python3 tools/aggiorna_nuova.py "cosa"` e il commit su `main` restano il metodo di Claude cloud; sul server servira' un modo semplice per scaricare la versione nuova (per esempio `git pull` programmato ogni ora o uno script).
7. NON spegnere ne' cancellare la versione su GitHub Pages: la decide Alex dopo aver provato la nuova.

## Regole del progetto (da `CLAUDE.md` del repository, leggerlo per intero)
- Non cambiare formule, percentuali o parametri di calcolo senza l'ok esplicito di Alex.
- Mai nomi di dipendenti o dati personali nel repository (e' pubblico).
- Ogni modifica va registrata in `docs/REVISIONI.md` (riga nuova, mai riscrivere le vecchie).
- Alex dice "applica" quando vuole una modifica; "guarda/leggi" = solo leggere.

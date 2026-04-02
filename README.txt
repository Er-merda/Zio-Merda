======================================================
  MODELLO 730 – Dichiarazione dei Redditi 2025
  Applicazione locale – Guida all'avvio
======================================================

REQUISITI
---------
- Node.js versione 18 o superiore
  Scarica da: https://nodejs.org

  Verifica che sia installato aprendo il terminale e digitando:
    node --version


AVVIO IN 2 PASSI
----------------

PASSO 1 – Apri il terminale nella cartella del progetto

  • Su Mac/Linux: tasto destro sulla cartella → "Apri nel Terminale"
    oppure da terminale: cd /percorso/alla/cartella

  • Su Windows: apri la cartella, digita "cmd" nella barra degli indirizzi

PASSO 2 – Avvia l'app con un solo comando

  Su Mac / Linux:
    chmod +x start.sh stop.sh
    ./start.sh

  Su Windows:
    Doppio click su start.bat
    oppure da cmd: start.bat


L'app si apre automaticamente su:
  http://localhost:8000


ARRESTO DELL'APPLICAZIONE
--------------------------
Per fermare il server in modo sicuro, apri un secondo terminale nella
cartella del progetto e lancia:

  Su Mac / Linux:
    ./stop.sh

  Su Windows:
    Premi CTRL+C nella finestra del terminale dove gira start.bat

In alternativa, su Mac/Linux puoi sempre premere CTRL+C direttamente
nel terminale dove è in esecuzione start.sh.


NOTE
----
- Al primo avvio ci vorranno 1-2 minuti per compilare l'app.
  Le esecuzioni successive saranno molto più veloci.

- Il database è locale (file modello730.db nella cartella del progetto).
  I tuoi dati non lasciano mai il tuo computer.

- Non è richiesta alcuna configurazione aggiuntiva, nessun servizio esterno,
  nessuna variabile d'ambiente, nessun account.

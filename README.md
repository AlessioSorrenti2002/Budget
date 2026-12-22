# EasyBudget — il budget facile

Ogni stipendio sai quanto mettere da parte e quanto puoi spendere, senza registrare le spese.
Metti da parte, prima di spendere: un solo **Bonifico fatto** il giorno di paga, poi spendi tranquillo.

## Aprire in VS Code

1. Apri questa cartella in VS Code.
2. Tasto destro su `index.html` → **Open with Live Server** (estensione Live Server).
   In alternativa apri `index.html` direttamente nel browser: niente build, niente installazione.

## Aggiornare

Da VS Code fai **Pull** (Source Control → Pull) per ricevere l'ultima versione,
poi ricarica la pagina (Live Server si ricarica da solo).
In fondo a ogni schermata trovi il marker discreto
«EasyBudget · versione VS Code 22 dicembre» per verificare che la copia sia aggiornata.

## Sezioni

- **Primo accesso** (6 step) — Chi sei? · Quanto entra? · Quando l'hai ricevuto? ·
  Spese fisse · Per cosa metti da parte? · Quanto risparmiare?
- **Dashboard** — quanto metti da parte, quanto puoi spendere, Bonifico fatto
  (o «Questo mese meno» / «Salta questo mese»), obiettivo principale,
  **Nella vita succede** (Imprevisto: il piano si ricalcola), le quattro card e Fine mese con lo storico dei cicli.
- **Stipendio** — 1 · Lo stipendio (importo, giorno di paga, ciclo, donut interattivo) e
  2 · Le quattro sezioni: Risparmio, Conto emergenza, Svaghi (percentuali del resto dopo le spese fisse,
  con conto di destinazione) e Beni primari (spese fisse modificabili).
- **Obiettivi** — totale, righe ordinate per scadenza, dettagli modificabili,
  obiettivo principale che riceve il bonifico, nuovo obiettivo con preset.
- **Impostazioni** — Chi sei (Single/Coppia/Famiglia), Lingua Italiano/Deutsch/English,
  esporta i dati in JSON, rifai il primo accesso, cancella tutto.
  Il tema chiaro/scuro si cambia dal pulsante in alto a destra.

## Dati

Niente registrazione, niente tracciamento: i numeri restano **solo tuoi**,
salvati nel `localStorage` del browser (chiave `easybudget-state`, tema in `tema`).
Se cancelli i dati del sito, riparti da zero: per sicurezza esporta il JSON dalle Impostazioni.

## File

- `index.html` — pagina, font Manrope/Sora, tema applicato prima del primo paint.
- `style.css` — colori chiaro/scuro, layout, animazioni.
- `app.js` — la versione eseguibile (vanilla JS), quella caricata da `index.html`.
- `app.ts` — la sorgente TypeScript equivalente e tipizzata della stessa logica
  (stato `BudgetState`, calcoli, onboarding, sezioni, obiettivi, lingua, tema).
  Se modifichi uno dei due file, riporta la modifica anche nell'altro,
  oppure ricompila con `tsc app.ts --target es2020 --lib dom,es2020`.

# Budget Stipendio — primo progetto

Sito gratuito, niente store, niente server. I dati restano sul tuo computer.

## Come aprirlo in VS Code

1. Estrai lo zip e metti la cartella `budget-stipendio` dove vuoi (es. Documenti).
2. Apri VS Code → **File → Apri cartella** → scegli `budget-stipendio`.
3. Per vederlo: doppio clic su `index.html`, oppure in VS Code installa
   l'estensione **Live Server**, clic destro su `index.html` →
   **Open with Live Server**. Così si aggiorna da solo quando salvi.

## I 4 file

| File | A cosa serve |
|---|---|
| `index.html` | Struttura: titoli, campi, risultati |
| `style.css` | Aspetto: colori verdi, carattere grosso, centrato |
| `app.ts` | Logica in TypeScript: da leggere e modificare |
| `app.js` | Stessa logica, è quella che esegue il browser |

## Esercizio 1 (5 minuti)

1. Apri il sito: stipendio 2.000 €, obbligatorie 1.023 €, PAC 260 €,
   emergenza 200 € → restante **517 €**, cioè **16,68 € al giorno**,
   tasso di risparmio **23,0%**.
2. Cambia i numeri nei campi e guarda i risultati aggiornarsi.
3. In `index.html` cambia il valore iniziale dello stipendio
   (`value="2000"`), salva e ricarica: hai modificato il sito.

## Esercizio 2 (quando vuoi)

In `app.ts` e `app.js`, cambia `GIORNI_PERIODO` da 31 a 30 e guarda
come cambia il "al giorno". Poi rimettilo a 31: il tuo periodo vero.

## Prossimo passo insieme

Aggiungere le spese giornaliere (es. pranzo in trasferta) e il
"quanto posso spendere oggi fino al prossimo stipendio".
Dimmi "fatto" quando lo hai aperto e lo costruiamo.

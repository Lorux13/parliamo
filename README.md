# Parliamo! 🦖🇮🇹

App per bambini (7 anni circa) per imparare a **parlare** italiano anche senza saper leggere:
immagini, voce, ripetizione con il microfono e frasi costruite con tessere colorate.

## Cosa contiene
- **350 parole ed espressioni**, ognuna con un'icona non ambigua, in 21 categorie (saluti, persone, gatti, dinosauri, Lego e giochi, basket e sport, cibo, colori, numeri 1–20, corpo, casa, vestiti, natura, animali, veicoli, scuola, emozioni, aggettivi, azioni…).
- **12 mondi, 108 tappe** che si sbloccano una dopo l'altra.
- **Motore grammaticale**: genera frasi sempre nuove e corrette (articoli il/lo/la/l'/i/gli/le, plurali irregolari, accordo degli aggettivi, 17 azioni coniugate, preposizioni articolate).
- **7 livelli di frase**: chi fa → chi fa cosa → com'è → frasi con aggettivi → plurali e numeri → io/tu e "mi piace" → dove (sopra/sotto/dentro).
- **Attività**: ascolta e ripeti, trova l'immagine, memory, dillo tu, ascolta la frase (karaoke), quale disegno?, costruisci la frase, dilla tu.
- **Ripasso intelligente** delle parole sbagliate più spesso.
- **Album di adesivi**, stelle, mascotte.
- **Area genitori** (protetta da una moltiplicazione): progressi, **registrazione della voce del papà** per ogni parola, impostazioni voce.
- Funziona **offline** e si installa come app su Android.

## Struttura
```
index.html              pagina principale
css/app.css             grafica
js/app.js               schermate (inizio, mappa, tappe, premi, album, genitori)
js/activities.js        le 8 attività
js/ui.js                componenti (scene, tessere, microfono, effetti)
js/audio.js             sintesi vocale, registrazioni (IndexedDB), effetti sonori
js/store.js             salvataggio progressi
js/data/words.js        VOCABOLARIO  ← qui si aggiungono parole
js/data/grammar.js      grammatica, verbi, generatore di frasi
js/data/curriculum.js   mondi e tappe
sw.js                   funzionamento offline
```

## Aggiungere parole
In `js/data/words.js` ogni nome è `"parola|genere|emoji[|plurale]"`, per esempio
`'gatto|m|🐱'`, `'uovo|m|🥚|uova:f'`, `'pane|m|🍞|-'` (senza plurale), `'re|m|🤴|='` (invariabile).
Le nuove parole entrano automaticamente nelle tappe.

## Aggiornare l'app pubblicata
Dopo ogni modifica cambia `VERSION` in `sw.js` (es. `parliamo-v2`) così il tablet scarica la nuova versione.

## Pubblicazione (GitHub Pages)
Repository → Settings → Pages → Branch `main`, cartella `/ (root)` → Save.
L'app sarà su `https://<utente>.github.io/<repository>/`.

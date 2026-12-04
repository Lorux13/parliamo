// Vocabolario dell'app.
// Formati:
//  nome:      "parola|genere|emoji[|plurale]"
//             genere: m, f, mp (solo plurale maschile), fp (solo plurale femminile)
//             plurale: omesso = regole automatiche, "=" invariabile, "-" senza plurale,
//                      "uova:f" plurale irregolare (con eventuale cambio di genere)
//  frase:     "testo|emoji"
//  aggettivo: "m|f|mp|fp|emoji[|colore]"  ("=" ripete la forma maschile singolare)
//  verbo:     "infinito|emoji"

export const CATEGORIES = [
  { id: 'saluti', name: 'Saluti', icon: '👋', color: '#ff8a65', type: 'phrase', items: [
    'ciao|👋', 'buongiorno|🌅', 'buonanotte|🌜', 'grazie|🙏', 'per favore|🥺', 'prego|😊',
    'sì|👍', 'no|👎', 'scusa|😅', 'evviva!|🎉', 'aiuto!|🆘', 'ti voglio bene|🥰',
    'come stai?|🙂', 'sto bene|😄', 'ho fame|🤤', 'ho sete|🚰', 'ho sonno|🥱', 'mi piace|😍',
    'non mi piace|🤢', 'arrivederci|🖐️', 'a domani|📅', 'buon appetito|🍽️', 'bravo!|👏', 'andiamo!|🏃‍♂️',
  ]},
  { id: 'persone', name: 'Persone', icon: '👨‍👩‍👦', color: '#f06292', type: 'noun', items: [
    'mamma|f|👩', 'papà|m|👨|=', 'bambino|m|👦', 'bambina|f|👧', 'neonato|m|👶', 'nonno|m|👴',
    'nonna|f|👵', 'maestra|f|👩‍🏫', 'dottore|m|👨‍⚕️', 'pompiere|m|👨‍🚒', 'poliziotto|m|👮', 'cuoco|m|👨‍🍳|cuochi',
    'contadino|m|👨‍🌾', 'astronauta|m|🧑‍🚀|astronauti', 're|m|🤴|=', 'regina|f|👸', 'pirata|m|🏴‍☠️|pirati', 'mago|m|🧙|maghi',
    'supereroe|m|🦸', 'fantasma|m|👻|fantasmi', 'amico|m|🧑‍🤝‍🧑|amici', 'pagliaccio|m|🤡|pagliacci',
  ]},
  { id: 'gatti', name: 'Gatti e animali di casa', icon: '🐱', color: '#ffb74d', type: 'noun', items: [
    'gatto|m|🐱', 'cane|m|🐶', 'coniglio|m|🐰|conigli', 'criceto|m|🐹', 'topo|m|🐭', 'pesce|m|🐟',
    'pesciolino|m|🐠', 'pappagallo|m|🦜', 'tartaruga|f|🐢', 'cavallo|m|🐴', 'uccellino|m|🐦', 'gomitolo|m|🧶',
    'ciotola|f|🥣', 'zampa|f|🐾', 'gatto nero|m|🐈‍⬛|gatti neri', 'cagnolino|m|🐕‍🦺',
  ]},
  { id: 'dinosauri', name: 'Dinosauri', icon: '🦖', color: '#66bb6a', type: 'noun', items: [
    'dinosauro|m|🦕', 'tirannosauro|m|🦖', 'uovo|m|🥚|uova:f', 'vulcano|m|🌋', 'osso|m|🦴|ossa:f', 'lucertola|f|🦎',
    'coccodrillo|m|🐊', 'drago|m|🐉|draghi', 'meteorite|m|☄️', 'roccia|f|🪨|rocce', 'palma|f|🌴', 'teschio|m|💀|teschi',
    'museo|m|🏛️', 'fuoco|m|🔥|fuochi', 'pianta|f|🌿', 'caverna|f|🕳️',
  ]},
  { id: 'frutta', name: 'Frutta e verdura', icon: '🍎', color: '#ef5350', type: 'noun', items: [
    'mela|f|🍎', 'pera|f|🍐', 'banana|f|🍌', 'arancia|f|🍊|arance', 'limone|m|🍋', 'fragola|f|🍓',
    'uva|f|🍇|-', 'anguria|f|🍉', 'ciliegia|f|🍒|ciliegie', 'pesca|f|🍑|pesche', 'ananas|m|🍍|=', 'kiwi|m|🥝|=',
    'carota|f|🥕', 'pomodoro|m|🍅', 'patata|f|🥔', 'mais|m|🌽|-', 'broccolo|m|🥦', 'insalata|f|🥬',
    'cetriolo|m|🥒', 'peperone|m|🫑', 'fungo|m|🍄|funghi', 'cipolla|f|🧅', 'cocco|m|🥥|cocchi', 'avocado|m|🥑|=',
  ]},
  { id: 'cibo', name: 'Cibo', icon: '🍕', color: '#ffa726', type: 'noun', items: [
    'pane|m|🍞|-', 'pizza|f|🍕', 'pasta|f|🍝|-', 'formaggio|m|🧀|formaggi', 'gelato|m|🍦', 'torta|f|🎂',
    'biscotto|m|🍪', 'cioccolato|m|🍫|-', 'caramella|f|🍬', 'lecca-lecca|m|🍭|=', 'latte|m|🥛|-', 'acqua|f|💧|-',
    'succo|m|🧃|succhi', 'panino|m|🥪', 'hamburger|m|🍔|=', 'patatine|fp|🍟', 'pollo|m|🍗', 'miele|m|🍯|-',
    'burro|m|🧈|-', 'riso|m|🍚|-', 'zuppa|f|🍲', 'ciambella|f|🍩', 'popcorn|m|🍿|=', 'cornetto|m|🥐',
    'frittella|f|🥞', 'tè|m|🍵|-',
  ]},
  { id: 'colori', name: 'Colori', icon: '🎨', color: '#ab47bc', type: 'adj', items: [
    'rosso|rossa|rossi|rosse|🔴|#e53935', 'giallo|gialla|gialli|gialle|🟡|#fdd835', 'blu|=|=|=|🔵|#1e63d6',
    'verde|=|verdi|verdi|🟢|#43a047', 'arancione|=|arancioni|arancioni|🟠|#fb8c00', 'viola|=|=|=|🟣|#8e24aa',
    'rosa|=|=|=|🌸|#f48fb1', 'nero|nera|neri|nere|⚫|#212121', 'bianco|bianca|bianchi|bianche|⚪|#fafafa',
    'marrone|=|marroni|marroni|🟤|#795548', 'grigio|grigia|grigi|grigie|🐘|#9e9e9e', 'azzurro|azzurra|azzurri|azzurre|💧|#4fc3f7',
  ]},
  { id: 'numeri', name: 'Numeri', icon: '🔢', color: '#26c6da', type: 'number', items: [] },
  { id: 'corpo', name: 'Il corpo', icon: '🖐️', color: '#ec407a', type: 'noun', items: [
    'occhio|m|👁️|occhi', 'orecchio|m|👂|orecchie:f', 'naso|m|👃', 'bocca|f|👄|bocche', 'dente|m|🦷', 'lingua|f|👅',
    'mano|f|✋|mani', 'piede|m|🦶', 'gamba|f|🦵', 'braccio|m|💪|braccia:f', 'cuore|m|❤️', 'cervello|m|🧠',
    'testa|f|🗣️', 'capelli|mp|💇', 'unghie|fp|💅', 'pancia|f|🤰|pance',
  ]},
  { id: 'casa', name: 'La casa', icon: '🏠', color: '#8d6e63', type: 'noun', items: [
    'casa|f|🏠', 'porta|f|🚪', 'finestra|f|🪟', 'letto|m|🛏️', 'divano|m|🛋️', 'sedia|f|🪑',
    'lampadina|f|💡', 'vasca|f|🛁|vasche', 'doccia|f|🚿|docce', 'gabinetto|m|🚽', 'televisione|f|📺', 'telefono|m|📱',
    'chiave|f|🔑', 'orologio|m|⏰|orologi', 'specchio|m|🪞|specchi', 'candela|f|🕯️', 'scopa|f|🧹', 'spazzolino|m|🪥',
    'sapone|m|🧼', 'regalo|m|🎁', 'palloncino|m|🎈', 'ombrello|m|☂️', 'scatola|f|📦', 'cesto|m|🧺',
  ]},
  { id: 'vestiti', name: 'Vestiti', icon: '👕', color: '#5c6bc0', type: 'noun', items: [
    'maglietta|f|👕', 'pantaloni|mp|👖', 'vestito|m|👗', 'scarpa|f|👟', 'stivale|m|👢', 'calzino|m|🧦',
    'cappello|m|🧢', 'giacca|f|🧥|giacche', 'sciarpa|f|🧣', 'guanto|m|🧤', 'occhiali|mp|👓', 'costume|m|🩱',
    'corona|f|👑', 'borsa|f|👜', 'cappello da cowboy|m|🤠|cappelli da cowboy', 'cravatta|f|👔',
  ]},
  { id: 'giochi', name: 'Lego e giochi', icon: '🧱', color: '#e53935', type: 'noun', items: [
    'mattoncino|m|🧱', 'castello|m|🏰', 'robot|m|🤖|=', 'razzo|m|🚀', 'orsacchiotto|m|🧸', 'palla|f|🏐',
    'puzzle|m|🧩|=', 'aquilone|m|🪁', 'trenino|m|🚂', 'macchinina|f|🏎️', 'dado|m|🎲', 'pastelli|mp|🖍️',
    'videogioco|m|🎮|videogiochi', 'pennello|m|🖌️', 'tamburo|m|🥁', 'chitarra|f|🎸', 'tromba|f|🎺', 'ponte|m|🌉',
    'yo-yo|m|🪀|=', 'magia|f|🪄|magie', 'tesoro|m|💎', 'bolla|f|🫧',
  ]},
  { id: 'sport', name: 'Basket e sport', icon: '🏀', color: '#fb8c00', type: 'noun', items: [
    'basket|m|🏀|-', 'calcio|m|⚽|-', 'tennis|m|🎾|-', 'nuoto|m|🏊|-', 'sci|m|🎿|=', 'pattini|mp|⛸️',
    'karate|m|🥋|-', 'canestro|m|🥅', 'coppa|f|🏆', 'medaglia|f|🥇', 'campione|m|🏅', 'corsa|f|🏃',
    'ping pong|m|🏓|-', 'bowling|m|🎳|-', 'bicicletta|f|🚲', 'skateboard|m|🛹|=', 'fischietto|m|📣', 'squadra|f|🤝',
  ]},
  { id: 'natura', name: 'Natura e tempo', icon: '🌈', color: '#29b6f6', type: 'noun', items: [
    'sole|m|☀️', 'luna|f|🌙', 'stella|f|⭐', 'nuvola|f|☁️', 'pioggia|f|🌧️|piogge', 'neve|f|❄️|-',
    'arcobaleno|m|🌈', 'fiore|m|🌼', 'albero|m|🌳', 'foglia|f|🍃|foglie', 'mare|m|🌊', 'montagna|f|⛰️',
    'spiaggia|f|🏖️|spiagge', 'vento|m|💨', 'fulmine|m|⚡', 'erba|f|🌱|-', 'mondo|m|🌍', 'conchiglia|f|🐚|conchiglie',
    'tulipano|m|🌷', 'girasole|m|🌻', 'cactus|m|🌵|=', 'isola|f|🏝️',
  ]},
  { id: 'selvatici', name: 'Animali della giungla e del mare', icon: '🦁', color: '#ffca28', type: 'noun', items: [
    'leone|m|🦁', 'tigre|f|🐯', 'elefante|m|🐘', 'giraffa|f|🦒', 'scimmia|f|🐵|scimmie', 'orso|m|🐻',
    'panda|m|🐼|=', 'zebra|f|🦓', 'lupo|m|🐺', 'volpe|f|🦊', 'serpente|m|🐍', 'ippopotamo|m|🦛',
    'rinoceronte|m|🦏', 'canguro|m|🦘', 'koala|m|🐨|=', 'gorilla|m|🦍|=', 'gufo|m|🦉', 'aquila|f|🦅',
    'pinguino|m|🐧', 'delfino|m|🐬', 'balena|f|🐳', 'squalo|m|🦈', 'polpo|m|🐙', 'granchio|m|🦀|granchi',
  ]},
  { id: 'fattoria', name: 'Fattoria e piccoli animali', icon: '🐮', color: '#9ccc65', type: 'noun', items: [
    'mucca|f|🐮|mucche', 'maiale|m|🐷', 'pecora|f|🐑', 'capra|f|🐐', 'gallina|f|🐔', 'pulcino|m|🐤',
    'anatra|f|🦆', 'rana|f|🐸', 'ape|f|🐝', 'farfalla|f|🦋', 'formica|f|🐜|formiche', 'ragno|m|🕷️',
    'lumaca|f|🐌|lumache', 'coccinella|f|🐞', 'riccio|m|🦔|ricci', 'scoiattolo|m|🐿️', 'gallo|m|🐓', 'verme|m|🪱',
  ]},
  { id: 'veicoli', name: 'Veicoli', icon: '🚀', color: '#42a5f5', type: 'noun', items: [
    'macchina|f|🚗', 'autobus|m|🚌|=', 'treno|m|🚆', 'aereo|m|✈️|aerei', 'nave|f|🚢', 'barca|f|⛵|barche',
    'moto|f|🏍️|=', 'camion|m|🚚|=', 'trattore|m|🚜', 'elicottero|m|🚁', 'ambulanza|f|🚑', 'taxi|m|🚕|=',
    'monopattino|m|🛴', 'macchina della polizia|f|🚓|macchine della polizia', 'camion dei pompieri|m|🚒|=', 'semaforo|m|🚦',
    'strada|f|🛣️', 'disco volante|m|🛸|dischi volanti',
  ]},
  { id: 'citta', name: 'Scuola e città', icon: '🏫', color: '#7e57c2', type: 'noun', items: [
    'scuola|f|🏫', 'libro|m|📖', 'quaderno|m|📓', 'matita|f|✏️', 'penna|f|🖊️', 'forbici|fp|✂️',
    'righello|m|📏', 'zaino|m|🎒', 'computer|m|💻|=', 'mappa|f|🗺️', 'lettera|f|✉️', 'campanella|f|🔔',
    'parco|m|🏞️|parchi', 'ospedale|m|🏥', 'negozio|m|🏪|negozi', 'chiesa|f|⛪|chiese', 'città|f|🏙️|=', 'stazione|f|🚉',
    'circo|m|🎪|circhi', 'tenda|f|⛺', 'carrello|m|🛒', 'fontana|f|⛲',
  ]},
  { id: 'emozioni', name: 'Emozioni', icon: '😀', color: '#ffd54f', type: 'adj', items: [
    'felice|=|felici|felici|😀', 'triste|=|tristi|tristi|😢', 'arrabbiato|arrabbiata|arrabbiati|arrabbiate|😠',
    'stanco|stanca|stanchi|stanche|🥱', 'spaventato|spaventata|spaventati|spaventate|😱', 'sorpreso|sorpresa|sorpresi|sorprese|😮',
    'malato|malata|malati|malate|🤒', 'innamorato|innamorata|innamorati|innamorate|😍', 'buffo|buffa|buffi|buffe|🤪',
    'tranquillo|tranquilla|tranquilli|tranquille|😌',
  ]},
  { id: 'aggettivi', name: 'Com\'è?', icon: '📏', color: '#4db6ac', type: 'adj', items: [
    'grande|=|grandi|grandi|🐶|big', 'piccolo|piccola|piccoli|piccole|🐶|small', 'caldo|calda|caldi|calde|🥵',
    'freddo|fredda|freddi|fredde|🥶', 'veloce|=|veloci|veloci|🏎️', 'lento|lenta|lenti|lente|🐌',
    'buono|buona|buoni|buone|😋', 'sporco|sporca|sporchi|sporche|💩', 'pulito|pulita|puliti|pulite|✨',
    'forte|=|forti|forti|🏋️', 'bello|bella|belli|belle|🌟', 'nuovo|nuova|nuovi|nuove|🆕',
  ]},
  { id: 'azioni', name: 'Azioni', icon: '🏃', color: '#ff7043', type: 'verb', items: [
    'mangiare|😋', 'bere|🥤', 'dormire|😴', 'correre|🏃', 'saltare|🤸', 'nuotare|🏊‍♂️',
    'volare|🕊️', 'ballare|💃', 'cantare|🎤', 'ridere|😂', 'piangere|😭', 'camminare|🚶',
    'leggere|📚', 'disegnare|🎨', 'costruire|🏗️', 'guardare|👀', 'giocare|🎲', 'lanciare|🤾',
    'abbracciare|🤗', 'cercare|🔍', 'lavare|🧽', 'guidare|🚘', 'aprire|📭', 'suonare|🎶',
    'ruggire|🦖', 'miagolare|😺',
  ]},
];

export const NUMBERS = [
  'zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci',
  'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove', 'venti',
];

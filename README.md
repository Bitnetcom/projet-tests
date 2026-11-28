# Projet de tests : widget web + appli desktop

## Installation (Node.js 18+ requis)
    npm install
    npx playwright install

## Lancer les tests
    npm test                 # tout sauf Firefox : Chrome, Safari, mobile, tablette, desktop
    npm run test:web         # widget + intégration : Chrome, Safari (WebKit), mobile, tablette
    npm run test:chrome      # Chrome seul (le plus rapide)
    npm run test:firefox     # Firefox, optionnel
    npm run test:desktop     # appli Electron sur l'OS courant
    npm run report           # ouvre le rapport HTML

## Voir la démo à la main
    npm run serve            # puis http://localhost:4000/widget/index.html
    npm run app              # lance l'appli desktop

## Contenu
- widget/   : widget de démonstration (À REMPLACER par ton widget)
- hosts/    : faux sites clients (script, iframe, CSS agressif, deux instances)
- desktop/  : appli Electron de démonstration (À REMPLACER par ton appli)
- tests/    : web.spec.js (SC-01 à SC-07), integration.spec.js (INT-01 à INT-05), desktop.spec.js (DESK-01 à DESK-03)
- .github/workflows/tests.yml : exécution automatique sur Windows, macOS et Linux

## Adapter à ton appli
1. Remplace les libellés (« Nom », « Enregistrer »…) dans les tests par ceux de ton interface.
2. Pointe `desktop/main.cjs` (ou les args de `electron.launch`) vers ton appli.
3. Garde un scénario par parcours critique, nommé avec son ID.

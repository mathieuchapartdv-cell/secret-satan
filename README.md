# Secret Satan

Appli web installable (PWA) de Secret Santa entre amis, avec Satan caché parmi les joueurs.
Elle fonctionne sur Android et iPhone, sans compte : chaque joueur choisit son prénom et un code PIN.

## Ce que fait l'appli

- **Tirage au sort** : chaque joueur peut exclure une seule personne, et une option évite les échanges réciproques.
- **Satan tiré au sort** : à la création de la partie, l'appli tire Satan au hasard parmi tous les joueurs, créateur compris. Le Satan tiré l'apprend dans « Mon rôle » et entre dans l'onglet Satan avec son propre code PIN. L'appli n'affiche jamais son nom.
- **Les pactes** : jusqu'au tirage, les joueurs vendent leur âme à Satan, avec une offrande, pour choisir à qui ils offrent, éviter quelqu'un de plus ou savoir qui leur offre. Satan accepte ou refuse en secret. Seul le pacte « savoir qui m'offre » reste possible après le tirage.
- **Bluff** : Satan est aussi un joueur. Il peut signer un pacte lui-même, et le registre l'affichera comme n'importe quel joueur.
- **Ouverture des enveloppes** : après le tirage, les enveloppes restent scellées. Satan choisit la date et l'heure d'ouverture, ou les ouvre quand il veut.
- **Interversions** : après le tirage et jusqu'à une date limite (le dimanche 13 décembre à 23h59 par défaut), Satan peut intervertir les Secret Satan de deux joueurs. Les deux joueurs sont prévenus, et l'interversion est notée au registre. Les exclusions restent respectées.
- **Épier** : Satan peut regarder à qui offre un joueur. Le joueur est prévenu (« Satan vous a épié ») et une ligne s'ajoute au registre.
- **Coup d'éclat** : une seule fois, le jour J (après la date limite), Satan choisit une action visible par tous :
  - intervertir le Secret Satan de deux personnes ;
  - obliger une personne à échanger son cadeau avec le joueur de son choix, avant l'ouverture ;
  - obliger une ou deux personnes à attendre une heure avant d'ouvrir leur cadeau.
- **Exorciste** : un joueur tiré au sort au moment du tirage, jamais Satan.
- **Le Procès en 4 étapes**, le jour J après les cadeaux, avec un téléphone posé au milieu de la table :
  1. L'Exorciste accuse quelqu'un. S'il se trompe, Satan reste caché.
  2. Délibération : Satan est-il coupable ? S'il l'est, ceux qui lui ont vendu leur âme aussi.
  3. Lecture du registre.
  4. Le groupe accuse quelqu'un.
  - Satan démasqué et coupable : il choisit un gage, ou deux s'il a fait son coup d'éclat. Ses damnés en choisissent un chacun.
  - Satan pas trouvé : Satan et ses damnés gagnent, et ceux dont le pacte a été refusé choisissent un gage chacun.

- **Langues** : français et italien. Le sélecteur FR / IT est en haut de chaque écran, et le choix est mémorisé sur chaque téléphone. Les traductions sont dans `i18n.js`.

## Règles du jeu

- **À lire sur GitHub** : [REGLES.md](REGLES.md) (français) et [REGOLE.md](REGOLE.md) (italien).
- **En PDF**, à envoyer aux joueurs : [Regles du jeu - Secret Satan.pdf](Regles%20du%20jeu%20-%20Secret%20Satan.pdf) et [Regole del gioco - Secret Satan.pdf](Regole%20del%20gioco%20-%20Secret%20Satan.pdf).
- **Dans l'appli** : bouton « Règles » en haut de chaque écran, avec un sommaire et un lien vers le PDF, dans la langue choisie.

Pour modifier les règles, éditez `REGLES.md` et `REGOLE.md`, puis régénérez l'écran de l'appli avec `python tools/build-rules.py` (module `markdown` requis : `pip install markdown`).

## Essayer tout de suite (mode démo)

Sans configuration, l'appli tourne en mode démo : tout reste sur un seul appareil.
Pour tester sur votre PC, lancez un petit serveur dans ce dossier puis ouvrez http://localhost:8000 :

```
python -m http.server 8000
```

Ouvrir `index.html` en double-cliquant ne suffit pas, car les modules JavaScript exigent un serveur.

## Mise en ligne : environ 15 minutes, gratuit

### Étape 1 : créer la base Firebase

1. Allez sur https://console.firebase.google.com et connectez-vous avec votre compte Google.
2. Créez un projet, par exemple `secret-satan`. Google Analytics n'est pas utile.
3. Dans le menu, ouvrez **Firestore Database** et créez une base. Choisissez une région en Europe (par exemple `eur3` ou `europe-west`) et le mode **production**.
4. Dans l'onglet **Règles** de Firestore, remplacez tout par le contenu du fichier `firestore.rules`, puis publiez.

Le forfait gratuit (Spark) suffit : aucune carte bancaire n'est demandée.

### Étape 2 : relier l'appli à Firebase

1. Dans les paramètres du projet (roue dentée), section **Vos applications**, ajoutez une application **Web** (icône `</>`). L'hébergement Firebase n'est pas nécessaire.
2. Firebase affiche un objet `firebaseConfig`. Copiez-le dans `config.js`, à la place de `null` :

```js
export const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "secret-satan-xxxx.firebaseapp.com",
  projectId: "secret-satan-xxxx",
  storageBucket: "secret-satan-xxxx.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};
```

La clé `apiKey` n'est pas un secret : elle est faite pour être dans le code d'une appli web.

### Étape 3 : héberger sur GitHub Pages

1. Créez un dépôt **public** sur GitHub, par exemple `secret-satan`.
2. Envoyez-y tous les fichiers de ce dossier, avec `index.html` à la racine :

```
git init
git add .
git commit -m "Secret Satan"
git branch -M main
git remote add origin https://github.com/VOTRE-PSEUDO/secret-satan.git
git push -u origin main
```

3. Sur GitHub : **Settings > Pages**, source **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis enregistrez.
4. Une à deux minutes plus tard, l'appli est en ligne sur `https://VOTRE-PSEUDO.github.io/secret-satan/`.

Netlify marche aussi : glissez-déposez le dossier sur https://app.netlify.com/drop.

### Étape 4 : jouer

1. Ouvrez l'appli et choisissez **Créer une partie**. Entrez votre prénom, les autres prénoms, la liste des gages et la fin des interversions. Satan est tiré au sort à ce moment-là.
2. Connectez-vous avec votre prénom et créez votre code PIN, comme tout le monde.
3. Envoyez le lien de la partie depuis l'onglet Moi, avec « Partager le lien ». Astuce : faites-le envoyer par quelqu'un d'autre.
4. Chacun installe l'appli :
   - **Android (Chrome)** : menu ⋮ puis « Installer l'application ».
   - **iPhone (Safari)** : bouton Partager puis « Sur l'écran d'accueil ».
5. Le joueur tiré au sort voit « Tu es Satan » dans « Mon rôle ». Dans l'onglet **Satan**, avec son code PIN, il traite les pactes, lance le tirage, choisit la date d'ouverture des enveloppes, intervertit, épie, lance son coup d'éclat le jour J, puis ouvre le Procès.

### Un vrai fichier APK (facultatif)

Une fois l'appli en ligne, https://www.pwabuilder.com peut générer un APK Android à partir de son adresse.

## À savoir

- **Sécurité** : les rôles secrets sont brouillés, pas chiffrés. Un ami développeur qui fouille la base Firestore pourrait tricher.
- **Code PIN oublié** : Satan peut le réinitialiser depuis son espace.
- **Code PIN de Satan oublié** : Satan est le seul à pouvoir réinitialiser les codes PIN. S'il oublie le sien, personne ne peut le lui rendre : qu'il le note bien.
- **Heure limite** : elle suit l'horloge de chaque téléphone.
- **Mise à jour** : modifiez les fichiers puis renvoyez-les sur GitHub. Les téléphones récupèrent la nouvelle version à la prochaine ouverture.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page et styles |
| `app.js` | Toute la logique : tirage, pactes, interversions, coup d'éclat, Procès, synchronisation |
| `rules.js` | Règles affichées dans l'appli, générées depuis `REGLES.md` et `REGOLE.md` |
| `i18n.js` | Traductions de l'interface (français → italien) |
| `config.js` | Configuration Firebase, à remplir |
| `firestore.rules` | Règles de sécurité à coller dans Firebase |
| `manifest.webmanifest`, `sw.js`, `icons/` | Ce qui rend l'appli installable |

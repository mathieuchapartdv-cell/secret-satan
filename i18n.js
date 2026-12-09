// Traduction de l'interface : français (langue source) -> italien.
// Chaque texte affiché est cherché tel quel dans le dictionnaire ; sinon, les
// morceaux de phrase connus (autour des prénoms et des dates) sont remplacés.

const KEY = "ss-lang";
let lang = "fr";
try { lang = localStorage.getItem(KEY) || ((navigator.language || "").toLowerCase().startsWith("it") ? "it" : "fr"); } catch (e) {}
if (lang !== "it") lang = "fr";

export const getLang = () => lang;
export const locale = () => (lang === "it" ? "it-IT" : "fr-FR");
export function setLang(l) {
  lang = l === "it" ? "it" : "fr";
  try { localStorage.setItem(KEY, lang); } catch (e) {}
  document.documentElement.lang = lang;
}
document.documentElement.lang = lang;

/* [français, italiano] */
const IT = [
  // Navigation, en-tête
  ["Moi", "Io"], ["Pactes", "Patti"], ["Procès", "Processo"], ["Satan", "Satana"],
  ["Changer de joueur", "Cambia giocatore"], ["Mes parties", "Le mie partite"], ["Joueur :", "Giocatore:"],
  ["Tirage au sort, Satan caché parmi vous et pactes secrets.", "Sorteggio, Satana nascosto tra voi e patti segreti."],
  ["Pactes ouverts", "Patti aperti"], ["Satan peut intervertir", "Satana può scambiare"], ["Jour J", "Giorno X"],
  ["Procès en cours", "Processo in corso"], ["Partie terminée", "Partita finita"], ["Partie terminée.", "Partita finita."],
  ["Mode démo : les données restent sur cet appareil. Configurez Firebase pour jouer à plusieurs.", "Modalità demo: i dati restano su questo dispositivo. Configura Firebase per giocare in più persone."],
  ["Synchronisé en direct entre les téléphones.", "Sincronizzato in tempo reale tra i telefoni."],
  ["Oups", "Ops"], ["Retour", "Indietro"], ["Connexion à la partie…", "Connessione alla partita…"],
  ["Partie introuvable. Vérifiez le lien.", "Partita non trovata. Controlla il link."],
  ["Connexion impossible (", "Connessione impossibile ("],
  ["). Vérifiez votre réseau ou la configuration Firebase.", "). Controlla la rete o la configurazione di Firebase."],
  ["Firebase injoignable : mode démo.", "Firebase non raggiungibile: modalità demo."],
  ["Copiez ce texte", "Copia questo testo"],
  ["La copie automatique a échoué : touchez longuement le texte pour le copier.", "La copia automatica non è riuscita: tieni premuto il testo per copiarlo."],
  ["Fermer", "Chiudi"], ["Copié", "Copiato"], ["Confirmer ?", "Confermi?"],
  ["Activez JavaScript pour utiliser l'appli.", "Attiva JavaScript per usare l'app."],

  // Accueil
  ["Rejoindre une partie", "Unisciti a una partita"], ["Collez le lien ou le code reçu.", "Incolla il link o il codice ricevuto."],
  ["Lien ou code de la partie", "Link o codice della partita"], ["Rejoindre", "Entra"], ["Ouvrir", "Apri"],
  ["Lien ou code invalide.", "Link o codice non valido."],
  ["Créer une partie", "Crea una partita"], ["Créer une nouvelle partie", "Crea una nuova partita"],
  ["Nom de la soirée", "Nome della serata"], ["Budget par cadeau", "Budget per regalo"], ["Date de l'échange", "Data dello scambio"],
  ["ex. samedi 20 décembre", "es. sabato 20 dicembre"], ["Fin des interversions de Satan", "Fine degli scambi di Satana"],
  ["Votre prénom", "Il tuo nome"], ["Les autres joueurs (un prénom par ligne)", "Gli altri giocatori (un nome per riga)"],
  ["Liste des gages (un par ligne)", "Lista delle penitenze (una per riga)"],
  ["Éviter les échanges réciproques (A offre à B et B offre à A)", "Evita gli scambi reciproci (A regala a B e B regala ad A)"],
  ["Éviter les échanges réciproques", "Evita gli scambi reciproci"],
  ["Créer la partie", "Crea la partita"], ["Annuler", "Annulla"],
  ["Installer l'appli", "Installa l'app"],
  ["Android (Chrome) : menu ⋮ puis « Installer l'application ». iPhone (Safari) : bouton Partager puis « Sur l'écran d'accueil ».", "Android (Chrome): menu ⋮ poi «Installa app». iPhone (Safari): pulsante Condividi poi «Aggiungi alla schermata Home»."],
  ["Indiquez votre prénom.", "Indica il tuo nome."], ["Ajoutez au moins 2 autres joueurs.", "Aggiungi almeno altri 2 giocatori."],
  ["Deux joueurs ont le même prénom : ajoutez une initiale.", "Due giocatori hanno lo stesso nome: aggiungi un'iniziale."],
  ["Mot de passe : 4 caractères minimum.", "Password: almeno 4 caratteri."], ["Indiquez la fin des interversions.", "Indica la fine degli scambi."],
  ["Indiquez au moins 2 gages : Satan démasqué peut devoir en choisir deux.", "Indica almeno 2 penitenze: Satana smascherato potrebbe doverne scegliere due."],
  ["Création impossible :", "Creazione impossibile:"], ["Partie créée. Connectez-vous avec votre prénom.", "Partita creata. Accedi con il tuo nome."],

  // Connexion
  ["Qui es-tu ?", "Chi sei?"], ["Choisis ton prénom. La première fois, tu crées ton code PIN.", "Scegli il tuo nome. La prima volta crei il tuo PIN."],
  ["Déjà inscrit", "Già iscritto"], ["Pas encore inscrit", "Non ancora iscritto"], ["Ton code PIN", "Il tuo PIN"],
  ["Choisis un code PIN d'au moins 4 chiffres. Il protège ton tirage.", "Scegli un PIN di almeno 4 cifre. Protegge la tua estrazione."],
  ["Nouveau code PIN", "Nuovo PIN"], ["Confirme le code", "Conferma il PIN"], ["Entrer", "Entra"], ["Ce n'est pas moi", "Non sono io"],
  ["Code oublié ? Satan peut le réinitialiser.", "PIN dimenticato? Satana può reimpostarlo."],
  ["Le code PIN doit faire 4 à 8 chiffres.", "Il PIN deve avere da 4 a 8 cifre."], ["Les deux codes ne correspondent pas.", "I due PIN non coincidono."],
  ["Code incorrect.", "PIN errato."],

  // Moi
  ["Coup d'éclat de Satan !", "Colpo di scena di Satana!"], ["C'est toi.", "Sei tu."],
  ["Avant l'ouverture des cadeaux, échange ton cadeau avec le joueur de ton choix.", "Prima dell'apertura dei regali, scambia il tuo regalo con il giocatore che vuoi."],
  ["Tu ne pourras ouvrir ton cadeau qu'à", "Potrai aprire il tuo regalo solo alle"],
  ["L'heure est passée : tu peux ouvrir ton cadeau.", "L'ora è passata: puoi aprire il tuo regalo."],
  ["Satan a modifié ton tirage", "Satana ha modificato la tua estrazione"], ["(coup d'éclat)", "(colpo di scena)"],
  ["Rouvre ton enveloppe : tu n'offres plus à la même personne.", "Riapri la busta: non fai più il regalo alla stessa persona."],
  ["Satan vous a épié.", "Satana ti ha spiato."], ["Il sait à qui vous offrez votre cadeau.", "Sa a chi fai il regalo."],
  ["Le tirage n'a pas encore eu lieu", "L'estrazione non è ancora avvenuta"],
  ["En attendant, tu peux vendre ton âme à Satan dans l'onglet Pactes.", "Nel frattempo puoi vendere l'anima a Satana nella scheda Patti."],
  ["joueurs inscrits sur", "giocatori iscritti su"], ["joueur inscrit sur", "giocatore iscritto su"],
  ["Je ne veux pas offrir à (une seule personne)", "Non voglio fare il regalo a (una sola persona)"],
  ["Personne, tout le monde me va", "Nessuno, mi va bene chiunque"],
  ["Ton Secret Satan", "Il tuo Secret Satan"], ["Ouvre l'enveloppe à l'abri des regards.", "Apri la busta lontano da occhi indiscreti."],
  ["Tu offres un cadeau à", "Fai il regalo a"], ["Refermer", "Richiudi"], ["Ouvrir mon enveloppe", "Apri la mia busta"],
  ["Budget :", "Budget:"], ["· Échange :", "· Scambio:"],
  ["Attention : jusqu'au", "Attenzione: fino a"], [", Satan peut encore intervertir les tirages.", ", Satana può ancora scambiare le estrazioni."],
  ["Pas de tirage pour toi", "Nessuna estrazione per te"],
  ["Tu as été ajouté après le tirage. Préviens Satan… ou n'importe qui, puisque personne ne sait qui c'est.", "Sei stato aggiunto dopo l'estrazione. Avvisa Satana… o chiunque, visto che nessuno sa chi è."],
  ["Ton pacte a payé :", "Il tuo patto ha funzionato:"], ["c'est", "è"], ["qui t'offre un cadeau.", "che ti fa il regalo."],
  ["Ton pacte a payé. Ouvre ton enveloppe pour savoir qui t'offre un cadeau.", "Il tuo patto ha funzionato. Apri la busta per sapere chi ti fa il regalo."],
  ["Mission secrète : tu es l'Exorciste", "Missione segreta: sei l'Esorcista"],
  ["Personne ne le sait, pas même Satan. Enquête discrètement : qui est Satan ? Au Procès, tu accuseras en premier. Si tu le trouves, il est démasqué devant tout le monde.", "Nessuno lo sa, nemmeno Satana. Indaga con discrezione: chi è Satana? Al Processo accuserai per primo. Se lo trovi, sarà smascherato davanti a tutti."],
  ["Inviter les autres", "Invita gli altri"], ["N'importe qui peut envoyer le lien : ça ne trahit personne.", "Chiunque può inviare il link: non tradisce nessuno."],
  ["Partager le lien de la partie", "Condividi il link della partita"],

  // Coup d'éclat (textes partagés)
  ["Satan a interverti les Secret Satan de", "Satana ha scambiato i Secret Satan di"],
  ["doit échanger son cadeau avec le joueur de son choix, avant l'ouverture.", "deve scambiare il suo regalo con il giocatore che vuole, prima dell'apertura."],
  ["doivent attendre une heure avant d'ouvrir leur cadeau, jusqu'à", "devono aspettare un'ora prima di aprire il loro regalo, fino alle"],
  ["doit attendre une heure avant d'ouvrir son cadeau, jusqu'à", "deve aspettare un'ora prima di aprire il suo regalo, fino alle"],
  ["Satan a effacé", "Satana ha cancellato"], ["lignes du registre. Elles comptent toujours, mais vous ne les lirez pas.", "righe dal registro. Contano ancora, ma non le leggerete."],
  ["ligne du registre. Elles comptent toujours, mais vous ne les lirez pas.", "riga dal registro. Conta ancora, ma non la leggerete."],

  // Pactes
  ["Vendre son âme", "Vendere l'anima"], ["Ton âme ne se vend qu'à Satan.", "La tua anima si vende solo a Satana."],
  ["Il est l'un d'entre vous et personne ne sait qui. Ton pacte lui parvient directement : il accepte ou refuse en secret.", "È uno di voi e nessuno sa chi. Il tuo patto gli arriva direttamente: lo accetta o lo rifiuta in segreto."],
  ["Tu peux signer autant de pactes que tu veux. Si un autre damné convoite la même faveur, c'est la guerre : surenchéris, Satan choisira le plus offrant.", "Puoi firmare tutti i patti che vuoi. Se un altro dannato vuole lo stesso favore, è guerra: rilancia, Satana sceglierà il miglior offerente."],
  ["Les offrandes des pactes acceptés se paient le jour J, une fois Satan révélé. Tout est noté dans un registre, lu au Procès.", "Le offerte dei patti accettati si pagano il giorno X, quando Satana sarà rivelato. Tutto è annotato in un registro, letto al Processo."],
  ["Partager les règles", "Condividi le regole"], ["Pacte", "Patto"], ["Les pactes sont fermés.", "I patti sono chiusi."],
  ["Ce que je demande", "Cosa chiedo"], ["Choisir à qui j'offre", "Scegliere a chi faccio il regalo"],
  ["Éviter quelqu'un en plus de mon exclusion", "Evitare qualcuno oltre alla mia esclusione"], ["Savoir qui m'offre mon cadeau", "Sapere chi mi fa il regalo"],
  ["Le joueur à qui je veux offrir", "Il giocatore a cui voglio fare il regalo"], ["Le joueur à éviter", "Il giocatore da evitare"],
  ["Mon offrande à Satan", "La mia offerta a Satana"], ["ex. une boîte de chocolats", "es. una scatola di cioccolatini"],
  ["Tirage fait : seul le pacte « savoir qui m'offre » est encore possible.", "Estrazione fatta: è ancora possibile solo il patto «sapere chi mi fa il regalo»."],
  ["Vendre mon âme à Satan", "Vendi la mia anima a Satana"], ["Mes pactes (", "I miei patti ("], ["Aucun pour l'instant.", "Nessuno per ora."],
  ["offrande :", "offerta:"], ["Offrande :", "Offerta:"],
  ["En attente", "In attesa"], ["Refusé", "Rifiutato"], ["Accepté", "Accettato"], ["Accepté mais impossible", "Accettato ma impossibile"],
  ["Battu par un plus offrant", "Superato da un'offerta migliore"], ["Battu", "Superato"],
  ["Guerre de damnés : quelqu'un d'autre convoite aussi", "Guerra tra dannati: anche qualcun altro vuole"], ["Surenchérir", "Rilancia"],
  ["Offrir à", "Fare il regalo a"], ["Ne pas offrir à", "Non fare il regalo a"],
  ["offrir à", "fare il regalo a"], ["ne pas offrir à", "non fare il regalo a"], ["savoir qui lui offre son cadeau", "sapere chi gli fa il regalo"],
  ["Quelle offrande accompagne ton âme ?", "Quale offerta accompagna la tua anima?"], ["Pacte signé. Satan répondra en secret.", "Patto firmato. Satana risponderà in segreto."],

  // Registre
  ["a vendu son âme à Satan pour", "ha venduto l'anima a Satana per"], ["a tenté de vendre son âme à Satan pour", "ha tentato di vendere l'anima a Satana per"],
  [", et Satan a accepté (mais c'était impossible à appliquer).", ", e Satana ha accettato (ma era impossibile da applicare)."],
  [", et Satan a accepté.", ", e Satana ha accettato."], [", et Satan a refusé.", ", e Satana ha rifiutato."],
  [", mais Satan a cédé la faveur à un plus offrant.", ", ma Satana ha ceduto il favore a un'offerta migliore."],
  [", et Satan n'a jamais répondu.", ", e Satana non ha mai risposto."],
  ["a épié le tirage de", "ha spiato l'estrazione di"], ["a interverti les Secret Satan de", "ha scambiato i Secret Satan di"],
  ["Coup d'éclat :", "Colpo di scena:"], ["Registre vierge : personne n'a rien tenté.", "Registro vuoto: nessuno ha tentato nulla."],

  // Procès
  ["Le Procès", "Il Processo"],
  ["Il s'ouvrira le jour J, après l'ouverture des cadeaux. Il se joue téléphone posé au milieu de la table, en 4 étapes :", "Si aprirà il giorno X, dopo l'apertura dei regali. Si gioca con un telefono al centro del tavolo, in 4 fasi:"],
  ["L'Exorciste accuse.", "L'Esorcista accusa."], ["S'il trouve Satan, celui-ci est démasqué. Sinon il reste caché.", "Se trova Satana, è smascherato. Altrimenti resta nascosto."],
  ["Délibération.", "Deliberazione."], ["Satan est-il coupable ? S'il l'est, ceux qui lui ont vendu leur âme aussi.", "Satana è colpevole? Se lo è, lo sono anche quelli che gli hanno venduto l'anima."],
  ["Lecture du registre.", "Lettura del registro."], ["Accusation du groupe.", "Accusa del gruppo."],
  ["Démasqué et coupable : Satan et ses damnés ont un gage (deux pour Satan s'il a fait un coup d'éclat). Pas trouvé : Satan et ses damnés gagnent, et ceux dont le pacte a été refusé ont un gage.", "Smascherato e colpevole: Satana e i suoi dannati hanno una penitenza (due per Satana se ha fatto un colpo di scena). Non trovato: Satana e i suoi dannati vincono, e chi ha avuto il patto rifiutato ha una penitenza."],
  ["1. L'Exorciste accuse", "1. L'Esorcista accusa"], ["Qui est l'Exorciste secret ?", "Chi è l'Esorcista segreto?"],
  ["Révéler l'Exorciste", "Rivela l'Esorcista"], ["L'Exorciste est", "L'Esorcista è"], ["Qui est Satan, selon l'Exorciste ?", "Chi è Satana, secondo l'Esorcista?"],
  ["Accuser", "Accusa"], ["Exorcisé !", "Esorcizzato!"], ["est Satan. Il est démasqué.", "è Satana. È smascherato."],
  ["Raté.", "Sbagliato."], ["n'est pas Satan. Satan reste caché.", "non è Satana. Satana resta nascosto."],
  ["Étape suivante", "Fase successiva"], ["Voir la sentence", "Vedi la sentenza"],
  ["2. Délibération", "2. Deliberazione"], ["Discutez : Satan", "Discutete: Satana"], [", qui qu'il soit,", ", chiunque sia,"],
  ["est-il coupable ? S'il l'est, ceux qui lui ont vendu leur âme le sont aussi.", "è colpevole? Se lo è, lo sono anche quelli che gli hanno venduto l'anima."],
  ["Coupable", "Colpevole"], ["Innocent", "Innocente"], ["Verdict :", "Verdetto:"], ["coupable", "colpevole"], ["innocent", "innocente"],
  ["3. Lecture du registre", "3. Lettura del registro"], ["4. Accusation", "4. Accusa"],
  ["L'Exorciste a déjà démasqué Satan :", "L'Esorcista ha già smascherato Satana:"],
  ["Le groupe désigne la personne qu'il pense être Satan.", "Il gruppo indica la persona che pensa sia Satana."], ["Accusé", "Accusato"],
  ["Démasqué !", "Smascherato!"], ["est bien Satan.", "è proprio Satana."],
  ["La sentence", "La sentenza"], ["Satan était…", "Satana era…"],
  ["Coupables :", "Colpevoli:"], ["(Satan) choisit", "(Satana) sceglie"], ["gages", "penitenze"], ["gage", "penitenza"],
  [": son coup d'éclat se paie", ": il suo colpo di scena si paga"], ["Ses damnés (", "I suoi dannati ("], [") choisissent un gage chacun.", ") scelgono una penitenza ciascuno."],
  ["Démasqué mais acquitté.", "Smascherato ma assolto."], ["Le groupe a jugé Satan innocent : pas de gage.", "Il gruppo ha giudicato Satana innocente: nessuna penitenza."],
  ["Satan et ses damnés l'emportent !", "Satana e i suoi dannati vincono!"],
  [" et ceux qui lui ont vendu leur âme (", " e quelli che gli hanno venduto l'anima ("], ["n'ont pas été démasqués.", "non sono stati smascherati."],
  ["Un gage chacun pour ceux dont le pacte a été refusé :", "Una penitenza ciascuno per chi ha avuto il patto rifiutato:"],
  ["Aucun pacte refusé : pas de gage.", "Nessun patto rifiutato: nessuna penitenza."],
  ["Les gages", "Le penitenze"], ["Les offrandes des pactes acceptés sont maintenant à payer à", "Le offerte dei patti accettati ora vanno pagate a"],
  ["Le grand déballage", "Il grande disvelamento"], ["Qui offrait à qui, après toutes les interversions.", "Chi faceva il regalo a chi, dopo tutti gli scambi."],
  ["Tout révéler", "Rivela tutto"], ["personne", "nessuno"],

  // Espace de Satan
  ["Espace de Satan", "Spazio di Satana"],
  ["Mot de passe", "Password"], ["Mot de passe incorrect.", "Password errata."],
  ["joueurs inscrits.", "giocatori iscritti."], ["pacte(s) en attente.", "patto/i in attesa."],
  ["Au tirage, les exclusions sont respectées et les pactes acceptés appliqués si possible. Un Exorciste est désigné en secret. Les pactes ferment, sauf « savoir qui m'offre ».", "All'estrazione le esclusioni sono rispettate e i patti accettati applicati se possibile. Un Esorcista viene scelto in segreto. I patti si chiudono, tranne «sapere chi mi fa il regalo»."],
  ["Lancer le tirage", "Avvia l'estrazione"], ["3 joueurs minimum.", "Minimo 3 giocatori."],
  ["Tirage fait le", "Estrazione fatta il"], ["pacte(s) impossible(s) à appliquer.", "patto/i impossibile/i da applicare."],
  ["Tous les pactes acceptés ont été appliqués.", "Tutti i patti accettati sono stati applicati."], ["Un échange réciproque n'a pas pu être évité.", "Non è stato possibile evitare uno scambio reciproco."],
  ["Interversions possibles jusqu'au", "Scambi possibili fino a"],
  ["Période d'interversion terminée. C'est le jour J :", "Periodo degli scambi finito. È il giorno X:"],
  ["coup d'éclat utilisé.", "colpo di scena usato."], ["ton coup d'éclat t'attend.", "il tuo colpo di scena ti aspetta."],
  ["Ouvrir le Procès", "Apri il Processo"], ["Annuler le tirage", "Annulla l'estrazione"],
  ["Le Procès est en cours : n'importe quel joueur le fait avancer dans l'onglet Procès.", "Il Processo è in corso: qualsiasi giocatore lo fa avanzare nella scheda Processo."],
  ["Recommencer le Procès", "Ricomincia il Processo"], ["Revenir avant le Procès", "Torna a prima del Processo"],
  ["Verrouiller l'espace", "Blocca lo spazio"], ["Pactes en attente (", "Patti in attesa ("], ["Rien pour l'instant.", "Niente per ora."],
  ["veut", "vuole"], ["Guerre avec", "Guerra con"], [". Accepter celui-ci fait perdre les autres.", ". Accettare questo fa perdere gli altri."],
  ["Accepter", "Accetta"], ["Refuser", "Rifiuta"],
  ["Pour brouiller les pistes, tu peux aussi signer un pacte toi-même dans l'onglet Pactes : le registre t'affichera comme un joueur.", "Per confondere le acque puoi anche firmare un patto tu stesso nella scheda Patti: il registro ti mostrerà come un giocatore."],
  ["Intervertir deux Secret Satan", "Scambia due Secret Satan"],
  ["Les deux joueurs échangent la personne à qui ils offrent. Ils sont prévenus (« Satan a modifié ton tirage ») et l'interversion est notée au registre.", "I due giocatori si scambiano la persona a cui fanno il regalo. Vengono avvisati («Satana ha modificato la tua estrazione») e lo scambio è annotato nel registro."],
  ["Premier joueur", "Primo giocatore"], ["Second joueur", "Secondo giocatore"], ["Intervertir", "Scambia"],
  ["Ton coup d'éclat", "Il tuo colpo di scena"],
  ["Une seule fois, le jour J, avant l'ouverture des cadeaux. Tout le monde le verra. Si tu es démasqué et jugé coupable, tu choisiras", "Una sola volta, il giorno X, prima dell'apertura dei regali. Tutti lo vedranno. Se sei smascherato e giudicato colpevole, sceglierai"],
  ["deux gages", "due penitenze"], ["au lieu d'un.", "invece di una."],
  ["Action", "Azione"], ["Intervertir le Secret Satan de deux personnes", "Scambiare il Secret Satan di due persone"],
  ["Une personne doit échanger son cadeau avec le joueur de son choix", "Una persona deve scambiare il suo regalo con il giocatore che vuole"],
  ["Une ou deux personnes attendent une heure avant d'ouvrir leur cadeau", "Una o due persone aspettano un'ora prima di aprire il loro regalo"],
  ["Effacer jusqu'à 5 lignes du registre", "Cancellare fino a 5 righe dal registro"],
  ["Personne visée", "Persona presa di mira"], ["Deuxième personne", "Seconda persona"], ["Deuxième personne (facultatif)", "Seconda persona (facoltativa)"],
  ["Personne", "Nessuno"],
  ["Coche jusqu'à 5 lignes. Elles disparaîtront du registre lu au Procès : moins d'indices pour te démasquer. Elles comptent toujours dans la sentence. Tout le monde saura que Satan a effacé des lignes.", "Spunta fino a 5 righe. Spariranno dal registro letto al Processo: meno indizi per smascherarti. Contano comunque nella sentenza. Tutti sapranno che Satana ha cancellato delle righe."],
  ["Le registre est vide : rien à effacer.", "Il registro è vuoto: niente da cancellare."],
  ["Lancer le coup d'éclat", "Lancia il colpo di scena"], ["Coup d'éclat lancé :", "Colpo di scena lanciato:"],
  ["Épier", "Spiare"], ["La personne épiée est prévenue (« Satan vous a épié ») et une ligne s'ajoute au registre.", "La persona spiata viene avvisata («Satana ti ha spiato») e una riga si aggiunge al registro."],
  ["À qui offre", "A chi fa il regalo"], ["offre à", "fa il regalo a"],
  ["Pactes traités (", "Patti gestiti ("], ["Changer", "Cambia"], ["Aucun.", "Nessuno."],
  ["Joueurs (", "Giocatori ("], ["Inscrit", "Iscritto"], ["· n'offrira pas à", "· non farà il regalo a"],
  ["Réinitialiser le PIN", "Reimposta il PIN"], ["Retirer", "Rimuovi"], ["Ajouter un prénom", "Aggiungi un nome"], ["Ajouter", "Aggiungi"],
  ["Ce prénom est déjà pris.", "Questo nome è già preso."],
  ["Réglages", "Impostazioni"], ["Budget", "Budget"], ["Date", "Data"], ["Fin des interversions", "Fine degli scambi"],
  ["Enregistrer", "Salva"], ["Réglages enregistrés.", "Impostazioni salvate."], ["Gardez au moins 2 gages.", "Tieni almeno 2 penitenze."],

  // Messages d'action
  ["Tirage effectué. Chacun peut ouvrir son enveloppe.", "Estrazione fatta. Ognuno può aprire la sua busta."],
  ["Impossible de trouver un tirage avec ces exclusions. Demandez à quelqu'un d'en changer.", "Impossibile trovare un'estrazione con queste esclusioni. Chiedi a qualcuno di cambiarla."],
  ["La période d'interversion est terminée.", "Il periodo degli scambi è finito."],
  ["C'est fait :", "Fatto:"], ["ont échangé leur Secret Satan.", "si sono scambiati il Secret Satan."], ["et", "e"],
  ["Choisis deux joueurs différents.", "Scegli due giocatori diversi."], ["Ces joueurs n'ont pas de tirage.", "Questi giocatori non hanno un'estrazione."],
  ["devrait s'offrir un cadeau à lui-même.", "dovrebbe fare un regalo a se stesso."], ["Ça irait contre l'exclusion de", "Andrebbe contro l'esclusione di"],
  ["Choisis deux personnes différentes.", "Scegli due persone diverse."], ["Coche au moins une ligne à effacer.", "Spunta almeno una riga da cancellare."],
  ["5 lignes au maximum.", "Massimo 5 righe."], ["5 lignes au maximum", "Massimo 5 righe"],
  ["Coup d'éclat lancé. Tout le monde le voit dans l'onglet Moi.", "Colpo di scena lanciato. Tutti lo vedono nella scheda Io."],
  ["Mon rôle secret", "Il mio ruolo segreto"], ["Regarde-le à l'abri des regards.", "Guardalo lontano da occhi indiscreti."], ["Voir mon rôle", "Vedi il mio ruolo"], ["Cacher", "Nascondi"],
  ["Tu n'as pas de rôle secret. Ouvre l'œil quand même : Satan est parmi vous.", "Non hai un ruolo segreto. Tieni comunque gli occhi aperti: Satana è tra voi."],
  ["Ton tirage a changé avant l'ouverture des enveloppes.", "La tua estrazione è cambiata prima dell'apertura delle buste."],
  ["Les enveloppes sont encore scellées.", "Le buste sono ancora sigillate."], ["Satan ouvrira les enveloppes le", "Satana aprirà le buste il"],
  ["Satan n'a pas encore décidé quand ouvrir les enveloppes.", "Satana non ha ancora deciso quando aprire le buste."],
  ["Ouverture des enveloppes", "Apertura delle buste"], ["Enveloppes ouvertes depuis le", "Buste aperte dal"], ["Ouverture programmée le", "Apertura programmata il"],
  ["Enveloppes scellées : aucune date choisie.", "Buste sigillate: nessuna data scelta."],
  ["C'est toi qui décides quand chacun découvre son Secret Satan. Les interversions restent possibles jusqu'au", "Sei tu a decidere quando ognuno scopre il suo Secret Satan. Gli scambi restano possibili fino a"],
  [", même après l'ouverture.", ", anche dopo l'apertura."], ["Date d'ouverture", "Data di apertura"], ["Programmer", "Programma"], ["Ouvrir maintenant", "Apri ora"], ["Annuler la date", "Annulla la data"],
  ["Choisis une date d'ouverture.", "Scegli una data di apertura."], ["Enveloppes ouvertes.", "Buste aperte."], ["Ouverture programmée.", "Apertura programmata."],
  ["Enveloppes ouvertes. Chacun peut découvrir son Secret Satan.", "Buste aperte. Ognuno può scoprire il suo Secret Satan."],
  ["Date annulée : les enveloppes restent scellées.", "Data annullata: le buste restano sigillate."],
  ["Tirage effectué. Les enveloppes restent scellées jusqu'à la date que tu choisiras.", "Estrazione fatta. Le buste restano sigillate fino alla data che sceglierai."],
  ["Satan sera tiré au sort parmi tous les joueurs, toi compris. Personne ne saura qui c'est.", "Satana sarà sorteggiato tra tutti i giocatori, te compreso. Nessuno saprà chi è."],
  ["Tu es Satan", "Sei Satana"],
  ["Le sort t'a désigné. Garde le secret : accepte ou refuse les pactes, lance le tirage, choisis quand ouvrir les enveloppes, puis sème le chaos. Tout se passe dans l'onglet Satan, avec ton code PIN.", "La sorte ha scelto te. Mantieni il segreto: accetta o rifiuta i patti, avvia l'estrazione, scegli quando aprire le buste, poi semina il caos. Tutto avviene nella scheda Satana, con il tuo PIN."],
  ["Tu n'es pas Satan. L'Exorciste sera désigné au tirage : reviens voir ton rôle à ce moment-là.", "Non sei Satana. L'Esorcista sarà scelto all'estrazione: torna a vedere il tuo ruolo in quel momento."],
  ["Tout le monde voit cet onglet, mais seul Satan peut y entrer. Il confirme avec son code PIN.", "Tutti vedono questa scheda, ma solo Satana può entrare. Conferma con il suo PIN."],
  ["Accès refusé : seul Satan peut entrer ici.", "Accesso negato: solo Satana può entrare qui."],
  ["Garder la personne qui m'offre mon cadeau", "Tenere la persona che mi fa il regalo"],
  ["garder la personne qui lui offre son cadeau", "tenere la persona che gli fa il regalo"],
  ["Tirage fait : jusqu'au", "Estrazione fatta: fino a"],
  [", Satan peut encore intervertir pour te faire offrir à qui tu veux, ou te garantir la personne qui t'offre.", ", Satana può ancora scambiare per farti fare il regalo a chi vuoi, o garantirti la persona che ti fa il regalo."],
  ["La période d'interversion est finie : seul le pacte « savoir qui m'offre » est encore possible.", "Il periodo degli scambi è finito: è ancora possibile solo il patto «sapere chi mi fa il regalo»."],
  ["a vendu son âme pour garder la personne qui lui offre son cadeau.", "ha venduto l'anima per tenere la persona che gli fa il regalo."],
  ["Ce joueur n'a pas de tirage.", "Questo giocatore non ha un'estrazione."],
  ["Pacte accepté, mais impossible à appliquer :", "Patto accettato, ma impossibile da applicare:"],
  ["Pacte honoré :", "Patto onorato:"], ["offre maintenant à", "ora fa il regalo a"],
  ["Pour honorer un pacte,", "Per onorare un patto,"],
  ["Accepter intervertira automatiquement les tirages pour honorer ce pacte.", "Accettare scambierà automaticamente le estrazioni per onorare questo patto."],
  ["Trop tard pour l'appliquer : la période d'interversion est finie.", "Troppo tardi per applicarlo: il periodo degli scambi è finito."],
  ["Accepter t'empêchera ensuite de changer la personne qui lui offre son cadeau.", "Accettare ti impedirà poi di cambiare la persona che gli fa il regalo."],
  ["La période d'interversion est terminée.", "Il periodo degli scambi è finito."],
  ["Règles", "Regole"], ["Fermer les règles", "Chiudi le regole"], ["Sommaire", "Indice"], ["Télécharger le PDF", "Scarica il PDF"],
  ["Retour au jeu", "Torna al gioco"], ["Haut de page", "Torna su"],
  ["Erreur :", "Errore:"],
  ["n'est pas Satan.", "non è Satana."], ["Satan et ceux qui lui ont vendu leur âme (", "Satana e quelli che gli hanno venduto l'anima ("],
  ["Satan n'a pas été démasqué.", "Satana non è stato smascherato."], ["1 gage", "1 penitenza"], ["2 gages", "2 penitenze"],
  ["Satan, qui qu'il soit,", "Satana, chiunque sia,"], ["(Satan)", "(Satana)"]
];

const EXACT = new Map(IT);
const LETTER = "A-Za-zÀ-ÖØ-öø-ÿ'’";
const FRAGS = IT.filter(([f]) => f.trim().length >= 6)
  .sort((a, b) => b[0].length - a[0].length)
  .map(([f, t]) => {
    const k = f.trim(), q = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pre = new RegExp(`^[${LETTER}]`).test(k) ? `(?<![${LETTER}])` : "", post = new RegExp(`[${LETTER}]$`).test(k) ? `(?![${LETTER}])` : "";
    return [new RegExp(pre + q + post, "g"), t.trim()];
  });

/* Traduit une chaîne (exacte, sinon par morceaux) */
export function T(s) {
  if (lang === "fr" || s == null) return s;
  const str = String(s), core = str.trim();
  if (!core) return str;
  if (EXACT.has(core)) return str.replace(core, EXACT.get(core));
  let out = str;
  for (const [re, t] of FRAGS) out = out.replace(re, t);
  return out;
}

/* Traduit tout un bloc de page déjà affiché */
export function translate(root) {
  if (lang === "fr" || !root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement && n.parentElement.closest("[data-noi18n],script,style,textarea") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) { const t = T(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
  root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(e => {
    for (const a of ["placeholder", "aria-label", "title"]) if (e.hasAttribute(a)) e.setAttribute(a, T(e.getAttribute(a)));
  });
}

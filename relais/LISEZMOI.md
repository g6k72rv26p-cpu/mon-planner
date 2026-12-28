# Relier ton calendrier iCloud

Compte environ 15 minutes, de préférence sur un ordinateur. Le relais lit tes calendriers et les donne à Mon planner. Il ne peut rien modifier.

**Ne mets jamais tes liens ni ton code dans ce dossier : il est public.**

## 1. Obtenir le lien de chaque calendrier
Sur l'iPhone, dans l'app **Calendrier** :
1. Touche « Calendriers », puis le « i » à côté du calendrier voulu.
2. Active « Calendrier public », puis touche « Partager le lien » et « Copier ». Il commence par `webcal://`.

Toute personne qui a ce lien peut lire ce calendrier. Désactiver « Calendrier public » coupe l'accès.
Un calendrier partagé par quelqu'un d'autre, ou un compte Google ou Outlook, n'a pas cette option.

## 2. Créer un code d'accès
Dans Mon planner : **Réglages**, « Calendrier iCloud », **Créer un code**. Copie-le et garde-le dans ton gestionnaire de mots de passe.

## 3. Créer le relais
1. Crée un compte gratuit sur [cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Dans « Workers & Pages », crée un Worker (modèle « Hello World »), nomme-le par exemple `agenda`, puis déploie-le.
3. Ouvre « Edit code », efface tout, colle le contenu de [`calendrier.mjs`](calendrier.mjs) et déploie.
4. Dans les réglages du Worker (« Settings », « Variables and Secrets »), ajoute deux variables de type **Secret** :
   - `CODE` : le code de l'étape 2 ;
   - `CALENDRIERS` : tes liens `webcal://…`, séparés par une espace ou un retour à la ligne.
5. Déploie, puis copie l'adresse du Worker. Elle finit par `workers.dev`.

Les noms des menus de Cloudflare peuvent changer un peu.

## 4. Relier
Dans **Réglages** de Mon planner, colle l'adresse et le code, puis touche « Relier ». À refaire sur chaque appareil.

## En cas de souci
- **« Code refusé »** : le code de l'application et le secret `CODE` doivent être identiques.
- **« Pas fini de régler »** : un des deux secrets manque, ou le code fait moins de 20 caractères.
- **« iCloud n'a pas donné tes calendriers »** : vérifie que « Calendrier public » est actif et que le lien est entier.
- **Un rendez-vous tarde** : Apple met parfois un moment à mettre à jour le lien public.

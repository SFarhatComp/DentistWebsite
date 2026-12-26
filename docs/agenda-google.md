# Brancher Google Agenda sur la prise de rendez-vous

> Depuis décembre 2026, les plages prises viennent de **l'agenda d'Ethos**
> (`src/lib/agenda-ethos.ts`, adresse `/hooks/occupations`), sans aucune
> variable à configurer. Une demande du site y devient aussitôt un rendez-vous
> « À confirmer ». Google Agenda, décrit ici, reste un ajout facultatif.

Le site fait trois choses avec Google Agenda, chacune facultative :

| Rôle | Variable Netlify | Droit à donner au compte de service |
|---|---|---|
| Retirer les créneaux déjà pris | `GOOGLE_CALENDAR_ID` | Voir uniquement les disponibilités (lecture) |
| Définir les plages offertes en ligne | `GOOGLE_PLAGES_CALENDAR_ID` | Voir tous les détails des événements |
| Inscrire chaque demande reçue « [À SAISIR] » | `GOOGLE_DEMANDES_CALENDAR_ID` | Apporter des modifications aux événements |

Sans aucune configuration, le site propose les plages du fichier
`src/lib/plages-en-ligne.ts` (par défaut : les heures d'ouverture, jours
fériés exclus) et la demande est confirmée par téléphone.

## Ce que le site lit, et ce qu'il ne lit pas

- Agenda de la clinique : API **FreeBusy** seulement — début et fin, jamais
  de titre, de nom ni de description. Les rendez-vous nominatifs ne peuvent
  pas fuir par le site, même si quelqu'un appelle l'API directement.
- Agenda des plages : seulement le début et la fin de chaque événement.
- Agenda des demandes : le site y écrit ; il n'en lit que les périodes
  occupées.

## Étape 1 — Projet Google Cloud et API

1. <https://console.cloud.google.com/> avec le compte `direction@studiodefacto.ca`.
2. Créer un projet `studio-defacto-site`.
3. « API et services » > « Bibliothèque » > **Google Calendar API** > **Activer**.

## Étape 2 — Compte de service et clé

1. « API et services » > « Identifiants » > **Créer des identifiants** >
   **Compte de service**, nom `site-web`, aucun rôle.
2. Ouvrir le compte > onglet **Clés** > **Ajouter une clé** > **JSON**.
   Le fichier téléchargé est un secret : il ne va jamais dans le dépôt.

> Si l'organisation Google Workspace bloque la création de clés
> (« iam.disableServiceAccountKeyCreation »), un administrateur doit lever
> cette contrainte pour ce projet dans « IAM et administration » > « Règles
> d'administration ».

## Étape 3 — Créer et partager les agendas

Dans Google Agenda (`direction@`) :

1. **Agenda des plages** (recommandé) : « Autres agendas » > **+** >
   **Créer un agenda**, nom « Plages web ». Y dessiner des événements
   (récurrents au besoin) couvrant exactement les heures qu'on veut offrir en
   ligne. Exemple : « Web » chaque mardi 13 h – 17 h. Le titre n'a pas
   d'importance.
2. **Agenda des demandes** : créer « Demandes web ». Chaque demande y
   arrivera comme événement orange « [À SAISIR] Nom — Motif », que la
   routine de concordance Dentitek reprend ensuite.
3. Pour chacun de ces agendas et pour `direction@studiodefacto.ca` :
   Paramètres > **Partager avec des personnes en particulier** > ajouter le
   `client_email` du fichier JSON, avec le droit du tableau ci-dessus.
4. Noter l'**ID de l'agenda** (Paramètres > « Intégrer l'agenda »), de la
   forme `xxxx@group.calendar.google.com`.

Les agendas des plages et des demandes ne doivent pas être listés dans
`GOOGLE_CALENDAR_ID` comme agendas occupés… sauf celui des demandes, qui est
de toute façon ajouté automatiquement aux périodes occupées.

## Étape 4 — Variables Netlify

Netlify > le site > **Site configuration** > **Environment variables** :

| Variable | Valeur |
|---|---|
| `GOOGLE_SA_EMAIL` | `client_email` du JSON |
| `GOOGLE_SA_PRIVATE_KEY` | `private_key` du JSON, collé tel quel (cocher « Contains secret values ») |
| `GOOGLE_CALENDAR_ID` | `direction@studiodefacto.ca` |
| `GOOGLE_PLAGES_CALENDAR_ID` | ID de « Plages web » |
| `GOOGLE_DEMANDES_CALENDAR_ID` | ID de « Demandes web » |
| `NETLIFY_WEBHOOK_SECRET` | une longue chaîne aléatoire (voir étape 5) |

## Étape 5 — Webhook signé

Netlify > **Forms** > **Form notifications** > **Add notification** >
**Outgoing webhook** :

- Événement : *New form submission*, tous les formulaires.
- URL : `https://studiodefacto.ca/api/form-notification`
- **JWS secret token** : la même valeur que `NETLIFY_WEBHOOK_SECRET`.

Sans signature valide, le site n'écrit jamais dans l'agenda. Une fois la
variable définie, il refuse aussi l'envoi de courriel aux requêtes non
signées.

Penser aussi à activer **Forms > Enable form detection** sur le nouveau
compte Netlify, puis redéployer.

## Vérifier

- <https://studiodefacto.ca/api/disponibilites?motif=examen> :
  `"source": "agenda"` = tout est lu. `"motifRepli": "non-configure"` = une
  variable manque. `"agenda-illisible"` = un agenda n'est pas partagé avec
  le compte de service (détail dans les journaux de fonctions Netlify).
- <https://studiodefacto.ca/api/form-notification> : `signature_configured`
  et `calendar_write_configured` doivent valoir `true`.

## Changer les plages sans Google

Modifier `PLAGES_PAR_JOUR`, `DELAI_MINIMAL_HEURES` (18 h par défaut),
`HORIZON_JOURS` (21) ou `FERMETURES_PONCTUELLES` dans
`src/lib/plages-en-ligne.ts`. Les jours fériés du Québec sont calculés
automatiquement.

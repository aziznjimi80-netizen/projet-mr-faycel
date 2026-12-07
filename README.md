# EV Tunisia — Application React

## Prérequis
- Node.js (version LTS)
- npm

## Installation
1. Décompresser le dossier `ev-tunisia`.
2. Ouvrir le dossier dans VS Code.
3. Ouvrir le terminal dans ce dossier.
4. Exécuter :

```bash
npm install
npm run dev
```

5. Ouvrir l'adresse affichée par Vite (généralement http://localhost:5173).

## Utilisation
- Sur la page de connexion, choisir Utilisateur, Gestionnaire de borne ou Administrateur.
- Cliquer sur « Continuer » : le mode démonstration ne vérifie pas les identifiants.
- Utiliser les boutons de rôle en haut pour changer d'espace.
- Gestionnaire : rechercher, filtrer, réserver, marquer une borne disponible ou occupée.
- Administrateur : consulter les statistiques et exporter le rapport CSV.
- Utilisateur : consulter les marqueurs sur la carte, rechercher et filtrer les bornes.

## Technologies
React JS, JavaScript, CSS3, Vite, Leaflet et React-Leaflet.

## Important
Les 24 bornes et leurs coordonnées sont des données fictives de démonstration, définies dans `src/data/stations.js`. La carte utilise les tuiles OpenStreetMap et nécessite une connexion Internet. L'authentification et la base de données ne sont pas connectées dans cette version front-end.

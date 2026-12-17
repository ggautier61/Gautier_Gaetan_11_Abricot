# Abricot — Application de gestion de tâches

Application web développée avec [Next.js](https://nextjs.org) dans le cadre de ma formation Développeur IA (OpenClassrooms).

## Procédure d'installation

### 1. Prérequis

- [Node.js](https://nodejs.org/) version 20 ou supérieure (`npm` est inclus avec Node.js)
- Le backend Abricot lancé en local (par défaut sur `http://localhost:8000`)

### 2. Récupérer le projet

Cloner le dépôt puis se placer dans le dossier du projet :

```bash
git clone <URL_DU_DEPOT>
cd Abricot
```

> Remplacer `<URL_DU_DEPOT>` par l'URL du dépôt Git du projet.

### 3. Installer les dépendances

```bash
npm install
```

### 4. Configurer les variables d'environnement

Le projet contient un fichier **`.env.example`** qui sert de modèle. Il liste les variables d'environnement nécessaires, sans contenir de secrets.

Copier ce fichier pour créer votre configuration locale `.env.local` :

```bash
# Windows (PowerShell)
Copy-Item .env.example .env.local

# macOS / Linux
cp .env.example .env.local
```

Puis ouvrir `.env.local` et renseigner les valeurs :

| Variable | Description | Exemple |
| --- | --- | --- |
| `API_URL` | URL du backend Abricot | `http://localhost:8000` |
| `SESSION_SECRET` | Chaîne secrète d'au moins 32 caractères (sert à sécuriser la session) | `ma-chaine-secrete-aleatoire-de-32-caracteres` |
| `AI_API_KEY` | *(Optionnel)* Clé API pour la génération de tâches par IA | votre clé API |
| `AI_MODEL` | *(Optionnel)* Modèle IA utilisé | `gemini-3.5-flash-lite` |
| `AI_EMBEDDING_MODEL` | *(Optionnel)* Modèle d'embedding utilisé | `gemini-embedding-001` |

> Le fichier `.env.local` est ignoré par Git : vos secrets restent en local.

### 5. Lancer l'application

```bash
npm run dev
```

### 6. Vérifier que l'application fonctionne

- Ouvrir [http://localhost:3000](http://localhost:3000) dans le navigateur : la page d'accueil s'affiche.
- La documentation Swagger du backend est disponible sur [http://localhost:8000/api-docs](http://localhost:8000/api-docs) (lorsque le backend est lancé).

## Commandes utiles

```bash
npm run dev    # Lancer le serveur de développement
npm run build  # Construire l'application pour la production
npm run start  # Lancer la version de production
npm run lint   # Vérifier le code avec ESLint
```

![Build](https://github.com/equipe-KM-incidents-labo/incidents-labo-frontend/actions/workflows/ci.yml/badge.svg)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=equipe-KM-incidents-labo_incidents-labo-frontend&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=equipe-KM-incidents-labo_incidents-labo-frontend)
# incidents-labo-api — Frontend

Interface React (Vite) permettant de consulter les locaux et postes, signaler des incidents et suivre
leur résolution. Elle consomme l'API REST du dossier `backend/` (aucune donnée simulée/mockée).

## Démarrer le projet

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173`. En développement, les appels vers `/api/...` sont
automatiquement redirigés vers le backend (`http://localhost:8080`) grâce au proxy configuré dans
`vite.config.js` — démarrez donc aussi le backend en parallèle.

## Construire pour la production

```bash
npm run build
```

Les fichiers statiques sont générés dans `dist/`. En production (Kubernetes), c'est l'Ingress qui route
les requêtes `/api` vers le backend et `/` vers ces fichiers statiques — aucune URL de backend n'est
donc codée en dur dans le frontend.

## Déployer sur Kubernetes

Les manifestes autonomes sont dans `k8s/` et le chart Helm dans
`charts/incidents-labo-frontend/`. Ils requièrent un contrôleur Ingress NGINX; le chemin `/api` est
routé vers le Service backend `incidents-labo-backend:8080` et `/` vers le frontend.

Avec les manifestes, créez d'abord le namespace puis appliquez le fichier de ressources:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/frontend.yaml
```

Si l'image GHCR est privée, créez le secret de registre sans enregistrer le jeton dans Git:

```bash
kubectl create secret docker-registry ghcr-pull-secret \
	--namespace incidents-labo \
	--docker-server=ghcr.io \
	--docker-username="$GITHUB_USER" \
	--docker-password="$GHCR_READ_PACKAGES_TOKEN"
```

Avec Helm, `--create-namespace` crée le namespace; le chart crée ConfigMap, Deployment, Service et
Ingress. Remplacez le nom d'hôte et le Service/port du backend selon votre déploiement:

```bash
helm upgrade --install incidents-labo-frontend charts/incidents-labo-frontend \
	--namespace incidents-labo --create-namespace \
	--set image.tag=v1.2.0 \
	--set ingress.host=labos.example.com \
	--set backend.serviceName=incidents-labo-backend \
	--set backend.servicePort=8080 \
	--atomic
```

Pour une image privée, référencez un secret `imagePullSecrets` existant ou activez le Secret du chart
en fournissant son contenu Docker config via un fichier local non versionné. Le TLS est fourni par un
Secret Kubernetes existant indiqué dans les valeurs Helm; aucun certificat ni jeton n'est inclus dans
le dépôt. Pour une image publique utilisée avec les manifestes autonomes, retirez la référence
`imagePullSecrets` à `ghcr-pull-secret` du Deployment.

## Structure

| Dossier | Rôle |
|---|---|
| `src/api` | Client HTTP centralisé (`fetch`) vers l'API REST |
| `src/pages` | Les 5 pages de l'application |
| `src/components` | Composants réutilisables (navigation, états de chargement/erreur) |
| `src/index.css` | Variables de thème et styles globaux — personnalisez-les pour votre identité visuelle |

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Liste des locaux | Affiche tous les locaux |
| `/locaux/:localId/postes` | Postes d'un local | Liste des postes d'un local sélectionné |
| `/incidents` | Liste des incidents | Avec filtres par statut et priorité |
| `/incidents/nouveau` | Signaler un incident | Formulaire de création |
| `/incidents/:id` | Détail d'un incident | Détails + changement de statut |

## Personnalisation attendue

Ce code de base est volontairement simple et **sans bogue injecté** : votre équipe doit se l'approprier
en retravaillant la mise en page, les composants, la navigation et l'identité visuelle (logo, nom,
palette) — voir `ENONCE_PROJET.md` pour les exigences précises.
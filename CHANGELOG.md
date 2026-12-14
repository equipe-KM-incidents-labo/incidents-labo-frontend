# Changelog

Toutes les modifications notables de ce projet seront documentées dans ce fichier.
Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/), et ce projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

## [Unreleased]

## [1.2.1] - 2026-12-13

### Ajouté
- Ajout des manifestes Kubernetes autonomes (`k8s/` : Namespace, ConfigMap, Deployment, Service, Ingress) et du chart Helm (`charts/incidents-labo-frontend/`) pour le déploiement sur AKS.

### Modifié
- Adaptation du pipeline CI/CD GitHub Actions et de la construction Docker pour prendre en charge les architectures multi-plateformes (`linux/amd64` et `linux/arm64`) sur GHCR.

## [1.2.0] - 2026-12-12

### Ajouté
- Assignation automatique d'un technicien à la création d'un incident (**F1 — Assignation automatique**).
- Indication de la mise hors service automatique d'un poste lorsque le seuil configuré d'incidents haute priorité non résolus est atteint (**F4 — Mise hors service automatique**).
- Téléchargement de l'export CSV des incidents depuis la liste (**F5 — Export CSV**).

### Modifié
- Harmonisation du style des cartes avec des angles plus nets, des contours plus visibles, des ombres et un relief au survol.

## [1.1.0] - 2026-12-10

### Ajouté
- Ajout de la vue **F3 — Statistiques par local** dans la barre latérale et le menu mobile.
- Affichage des indicateurs clés par local : nombre d'incidents ouverts, temps moyen de résolution et poste le plus signalé.

## [1.0.0] - 2026-12-09

### Ajouté
- Initialisation du projet et configuration Gitflow.
- Création de l'identité visuelle KM Labos (nom, logo SVG, typographie et palette sobre).
- Intégration de Tailwind CSS et de Motion pour la mise en page et les animations.
- Ajout de la recherche de locaux par bâtiment, du pré-remplissage du poste lors du signalement et de l'assignation de technicien depuis la fiche d'incident.
- Ajout du `Dockerfile` multi-stage (Node 22 + Nginx) et du `.dockerignore`.
- Mise en place du pipeline CI/CD GitHub Actions (lint `oxlint`, build Vite, publication d'image Docker sur GHCR et création automatique de GitHub Release sur tag `v*.*.*`).
- Ajout du badge de statut CI dans le `README.md`.

### Modifié
- Refonte de la mise en page avec barre latérale fixe sur bureau et menu mobile animé.
- Réorganisation des cinq vues existantes (locaux, postes, incidents, signalement et détail).
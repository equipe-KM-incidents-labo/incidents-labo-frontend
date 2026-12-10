# Changelog

Toutes les modifications notables de ce projet seront documentées dans ce fichier.
Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/), et ce projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

## [Unreleased]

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

## [1.1.0] - 2026-12-10

### Ajouté
- Ajout de la vue **F3 — Statistiques par local** dans la barre latérale et le menu mobile.
- Affichage des indicateurs clés par local : nombre d'incidents ouverts, temps moyen de résolution et poste le plus signalé.

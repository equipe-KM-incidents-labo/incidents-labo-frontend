# incidents-labo-frontend Helm chart

Ce chart déploie le frontend statique servi par NGINX et un Ingress qui route `/api` vers le Service
backend et `/` vers le frontend.

## Prérequis

- Kubernetes 1.23 ou plus récent.
- Helm 3.
- Un contrôleur Ingress correspondant à `ingress.className` (NGINX par défaut).
- Un Service backend accessible dans le même namespace, sur le port configuré par
  `backend.serviceName` et `backend.servicePort`.

## Installation

```bash
helm upgrade --install incidents-labo-frontend . \
  --namespace incidents-labo --create-namespace \
  --set image.tag=v1.2.0 \
  --set ingress.host=labos.example.com \
  --set backend.serviceName=incidents-labo-backend \
  --set backend.servicePort=8080 \
  --atomic
```

Pour activer TLS, définir `ingress.tls.enabled=true` et fournir un Secret TLS existant via
`ingress.tls.secretName`.

Pour un package GHCR privé, référencer un Secret existant avec `imagePullSecrets`, ou créer le Secret
du chart en fournissant un Docker config local avec `--set imagePullSecret.create=true` et
`--set-file imagePullSecret.dockerConfigJson=/chemin/vers/config.json`. Ne jamais committer ce fichier
ou un jeton GHCR dans les valeurs du chart.
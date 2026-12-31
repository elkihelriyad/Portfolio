# Riyad El Kihel · Portfolio

**[Visiter le site](https://elkihelriyad.github.io/Portfolio/)** · [Projets](https://elkihelriyad.github.io/Portfolio/#projects) · [Télécharger mon CV](assets/documents/CV_Riyad_El_Kihel.pdf)

Je suis étudiant en génie informatique et intelligence artificielle à l’ENSA de Safi, au Maroc. Je m’intéresse à l’ingénierie des données, en particulier à la façon dont les choix de modélisation influencent la fiabilité d’une application.

[![Accueil du portfolio en thème sombre, avec mon portrait et les technologies que j’utilise](assets/images/accueil.jpg)](https://elkihelriyad.github.io/Portfolio/)

## Deux questions au cœur de mes projets

**Comment éviter que deux patients réservent le même créneau ?**  
Dans **MediLink**, un projet réalisé à six, j’ai travaillé sur la contrainte PostgreSQL qui empêche deux rendez-vous de se chevaucher pour un même médecin. Une consultation peut commencer à l’instant où la précédente se termine.

[![Fiche de MediLink en thème clair, avec un aperçu de la recherche de rendez-vous](assets/images/projets.jpg)](https://elkihelriyad.github.io/Portfolio/#projects)

**Comment modifier une fiche étudiante tout en gardant une liste alphabétique ?**  
Dans l’[annuaire étudiant](https://github.com/elkihelriyad/Projet-Docker) réalisé avec Ahmed Haloubi, Redis conserve un ensemble d’identifiants et une fiche par étudiant. Express lit les fiches en parallèle et les trie par nom. Docker Compose relie les deux services.

## Explorer le site

| Version | Affichage |
| --- | --- |
| [Français](https://elkihelriyad.github.io/Portfolio/fr.html) | Langue par défaut |
| [English](https://elkihelriyad.github.io/Portfolio/en.html) | Version anglaise |
| [العربية](https://elkihelriyad.github.io/Portfolio/ar.html) | Lecture de droite à gauche |

Le site propose des thèmes clair et sombre. Le carrousel des projets se met en pause au survol ou lorsque ses commandes reçoivent le focus. Les animations respectent les préférences de réduction des mouvements.

## Lancer le site en local

Le dépôt contient directement le site statique en HTML, CSS et JavaScript natif. Avec Python 3 installé, exécuter les commandes suivantes, puis ouvrir [localhost:8000](http://localhost:8000/).

```sh
git clone https://github.com/elkihelriyad/Portfolio.git
cd Portfolio
python -m http.server 8000 --bind 127.0.0.1
```

Les pages sont prêtes à servir, sans compilation. Le formulaire de contact utilise Formspree et nécessite une connexion Internet pour envoyer un message.

## Déploiement

GitHub Pages publie la racine de la branche `main`. Les ressources utilisent des chemins relatifs. L’adresse publique conserve le **P** majuscule de [Portfolio](https://elkihelriyad.github.io/Portfolio/).

L’[ancienne version du site](https://elkihelriyad.github.io/ancien-portfolio/) reste accessible dans [son propre dépôt](https://github.com/elkihelriyad/ancien-portfolio).

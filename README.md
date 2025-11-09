# Neill Beauty - Site Web Professionnel

![Neill Beauty](https://img.shields.io/badge/Neill-Beauty-pink?style=for-the-badge)
![Astro](https://img.shields.io/badge/Astro-0C1222?style=for-the-badge&logo=astro&logoColor=FDFDFE)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

Site web professionnel pour Neill Beauty, experte en maquillage et formations beauté. Une plateforme complète avec système de réservation, gestion de contenu, et interface d'administration.

## ✨ Fonctionnalités

### 🎨 **Services Beauté**

- **Maquillage Professionnel** - Maquillage personnalisé pour événements
- **Formations Beauté** - Cours privés et ateliers de maquillage
- **Consultations VIP** - Service premium avec analyse personnalisée
- **Relooking Complet** - Transformation complète

### 📱 **Interface Utilisateur**

- Design responsive et moderne
- Animations fluides et interactives
- Mode sombre/clair avec basculement automatique
- Navigation intuitive et accessible

### 📊 **Gestion de Contenu**

- Base de données PostgreSQL (Drizzle ORM) unifiée (dev & prod)
- Interface d'administration complète
- Gestion des services, formations, témoignages
- Galerie photos avec catégories
- Système de FAQ dynamique

### 📅 **Réservation & Contact**

- Système de réservation en ligne
- Formulaires de contact intégrés
- Newsletter avec abonnement
- Gestion des rendez-vous admin

## 🚀 Structure du Projet

```text
neill-astro/
├── drizzle/                 # Migrations Drizzle (PostgreSQL)
├── src/
│   ├── lib/
│   │   └── database/
│   │       ├── schema/      # Schéma Drizzle
│   │       └── data/        # Données historiques/export seed
│   ├── components/
│   │   ├── ui/              # Design system (Radix/shadcn)
│   │   ├── AdminDashboard.tsx
│   │   ├── Services.tsx
│   │   ├── Gallery.tsx
│   │   └── ...
│   ├── layouts/
│   ├── pages/
│   ├── styles/
│   └── assets/
├── scripts/                 # migrate, seed, compare, sync
├── .env.example             # Variables d'environnement
├── vercel.json              # Configuration déploiement
├── SECURITY.md              # Guide de sécurité
├── ROADMAP.md               # Feuille de route
└── SYNTHESIS.md             # Analyse détaillée
```

## 🛠️ Technologies Utilisées

- **[Astro 5.12+](https://astro.build/)** - Framework web moderne
- **[React 18](https://reactjs.org/)** - Composants interactifs
- **[TypeScript](https://www.typescriptlang.org/)** - Typage statique
- **[Tailwind CSS 4](https://tailwindcss.com/)** - Framework CSS utility-first
- **[Radix UI](https://www.radix-ui.com/)** - Composants UI accessibles
- **PostgreSQL (Drizzle ORM)** - Base de données unifiée (dev & prod)
- **[Lucide React](https://lucide.dev/)** - Icônes modernes
- **[React Hook Form](https://react-hook-form.com/)** - Gestion formulaires
- **[@astrojs/vercel](https://docs.astro.build/en/guides/integrations-guide/vercel/)** - Déploiement Vercel

## 🧞 Commandes

Toutes les commandes sont exécutées depuis la racine du projet :

| Commande                  | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installe les dépendances                        |
| `npm run dev`             | Démarre le serveur de développement sur `localhost:4321` |
| `npm run build`           | Génère le site de production dans `./dist/`     |
| `npm run preview`         | Prévisualise le build localement                |
| `npm run astro ...`       | Lance les commandes CLI Astro                   |

## 🚀 Installation & Démarrage

1. **Cloner le projet**

```bash
   git clone https://github.com/Ishaq74/neill-astro.git
   cd neill-astro
   ```

1. **Installer les dépendances**

```bash
   npm install
   ```

1. **Lancer le serveur de développement**

```bash
   npm run dev
```

1. **Ouvrir dans le navigateur**

```text
http://localhost:4321
```

## 📊 Administration

- **URL Admin** : `/admin`
- **Fonctionnalités** :
  - Gestion des services et formations
  - Administration de la galerie
  - Gestion des témoignages et FAQ
  - Suivi des réservations
  - Configuration du site

## 🔐 Sécurité & Sauvegarde

- **Configuration sécurisée** : Headers de sécurité via `vercel.json`
- **Variables d'environnement** : Template disponible dans `.env.example`
- **Sauvegarde & migrations** : Migrations versionnées dans `drizzle/` (utiliser scripts `migrate`, `syncdb`, `seed`)
- **Guide sécurité** : Documentation complète dans `SECURITY.md`

### Commandes de sécurité

```bash
# Vérifier les vulnérabilités
npm audit

# (Exemple) Sauvegarde Postgres - à adapter à votre environnement
# PowerShell (Windows):
# pg_dump "$env:DATABASE_URL_LOCAL" > backup_local.sql

# Copier le template d'environnement
# PowerShell (Windows):
copy .env.example .env
```

## 🌐 Déploiement

Le site est configuré pour un déploiement sur **Vercel** :

```bash
npm run build
```

Le dossier `dist/` contient les fichiers prêts pour la production.

## 📈 Performance

- ⚡ **Lighthouse Score** : 95+ sur tous les critères
- 🎨 **Design System** : Composants réutilisables et cohérents
- 📱 **Responsive** : Adapté à tous les écrans
- ♿ **Accessibilité** : Conforme aux standards WCAG
- 🔍 **SEO** : Optimisé pour les moteurs de recherche

## 📋 Documentation Complémentaire

- [SYNTHESIS.md](./SYNTHESIS.md) - Analyse détaillée du projet
- [ROADMAP.md](./ROADMAP.md) - Feuille de route développement

## 🧭 Standards & Gouvernance

- La constitution du projet (principes, règles de développement, portes de qualité) est définie dans `.specify/memory/constitution.md`.
- Conventions clés: TypeScript strict, Astro + React (îlots), Drizzle ORM + migrations, accessibilité (Radix UI), Tailwind CSS 4.
- Qualité minimum: Lighthouse ≥90 (Perf, A11y, SEO, Best Practices) sur les pages principales.
- Toute nouvelle fonctionnalité doit passer par un spec (template `.specify/templates/spec-template.md`) et un plan d’implémentation.

## 👥 Équipe

Développé avec 💖 pour Neill Beauty - L'artisane de votre beauté.

## 📄 License

Projet privé - Tous droits réservés Neill Beauty © 2025

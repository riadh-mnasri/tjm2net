# TJM2Net

Simulateur gratuit et bilingue qui répond à une seule question, aussi simplement que possible : **si je gagne tant en brut (CDI) ou tant par jour (freelance), combien me reste-t-il vraiment chaque mois ?**

Copyright (c) 2026 Riadh MNASRI. Tous droits réservés.

**Démo en ligne** : [tjm2net.vercel.app](https://tjm2net.vercel.app)

## Fonctionnalités

- **Mode CDI** : salaire brut annuel → net mensuel, avec statut cadre / non-cadre.
- **Mode Freelance** : TJM (taux journalier moyen) HT → net mensuel, selon 4 statuts juridiques : micro-entreprise, portage salarial, SASU, EURL.
- **Détail du calcul affiché en permanence** : chaque étape (cotisations, charges, impôt) est listée avec son montant, rien n'est caché dans une boîte noire.
- **Impôt sur le revenu optionnel** : en renseignant votre taux moyen d'imposition, le simulateur affiche aussi le net après impôt.
- **Bilingue** : interface complète en français et en anglais.

## Comment le calcul est fait

Aucune formule magique : tout ce qui suit est ce que le simulateur calcule réellement, avec les mêmes taux et dans le même ordre. Les exemples reprennent les valeurs par défaut du simulateur (brut 40 000 €, TJM 500 €, 210 jours facturés) pour que vous puissiez vérifier vous-même.

### CDI : du brut au net

En France, le salaire brut inscrit sur votre contrat n'est jamais ce que vous touchez : l'employeur retient des **cotisations salariales** (retraite, chômage, maladie...) avant de vous verser le reste.

```
Net annuel avant impôt = Brut annuel × (1 − taux de cotisations salariales)
Net mensuel            = Net annuel avant impôt ÷ 12
```

Le taux de cotisations salariales dépend du statut :

| Statut     | Taux retenu | Net / Brut |
| ---------- | ----------- | ---------- |
| Non-cadre  | 23 %        | 77 %       |
| Cadre      | 25 %        | 75 %       |

**Exemple** (40 000 € brut, non-cadre) :

```
40 000 € − 23 % de cotisations (9 200 €) = 30 800 € net annuel avant impôt
30 800 € ÷ 12                            = 2 567 € net mensuel avant impôt
```

Si vous renseignez un taux d'imposition moyen, il est ensuite appliqué sur ce net avant impôt pour obtenir le net après impôt.

### Freelance : du TJM au net

Le calcul se déroule toujours en deux temps : d'abord le **chiffre d'affaires annuel**, puis sa transformation en net selon le statut juridique choisi.

```
Chiffre d'affaires annuel HT = TJM HT × jours facturés dans l'année
```

Le nombre de jours facturés par défaut (210) n'est pas 218 (le nombre de jours ouvrés théoriques en France) : il retire en plus les jours de prospection, de formation et les périodes creuses entre deux missions, pour rester réaliste. Ajustez-le librement.

#### Micro-entreprise

Le régime le plus simple : les cotisations sociales sont un pourcentage fixe du chiffre d'affaires, sans aucune charge déductible.

```
Cotisations sociales    = CA annuel HT × 21,1 %
Net annuel avant impôt  = CA annuel HT − Cotisations sociales
```

**Exemple** (TJM 500 €, 210 jours) :

```
CA annuel HT (500 € × 210 jours)         = 105 000 €
− Cotisations sociales (21,1 % du CA)    = − 22 155 €
= Net annuel avant impôt                 = 82 845 €
÷ 12                                     = 6 904 € net mensuel
```

Pour l'impôt sur le revenu, la base imposable bénéficie d'un abattement forfaitaire de 34 % (régime BNC, prestations de service) avant application du taux moyen d'imposition.

⚠️ La micro-entreprise est plafonnée à **77 700 € de chiffre d'affaires par an** (services, 2025). Au-delà, vous basculez automatiquement au régime réel et cette estimation ne s'applique plus. Le simulateur vous prévient si vous dépassez ce seuil.

#### Portage salarial et SASU : le même moteur que le salariat

En portage salarial comme en SASU (si vous vous versez un salaire), vous êtes **assimilé salarié** : les mêmes charges patronales et salariales qu'un cadre en CDI s'appliquent. Ce qui change, c'est uniquement la façon dont on obtient le « brut » de départ :

```
CA disponible = CA annuel HT − frais en amont
Brut annuel   = CA disponible ÷ (1 + 42 %)     ← charges patronales
Net avant IR  = Brut annuel × (1 − 25 %)       ← cotisations salariales (identique au CDI cadre)
```

Les 42 % de charges patronales et les 25 % de cotisations salariales sont les mêmes taux qu'un salarié cadre classique : c'est cohérent, puisque le portage et la SASU en versement de salaire sont juridiquement une forme de salariat.

**Ce qui diffère entre les deux statuts, c'est le poste « frais en amont » :**

- **Portage salarial** : la société de portage prélève des **frais de gestion**, en général 5 % à 10 % du CA facturé (7 % par défaut ici).
- **SASU** : la société supporte des **charges fixes annuelles** (comptable, assurance RC pro...), en euros, avant tout calcul de salaire (2 500 € par défaut ici).

**Exemple portage** (TJM 500 €, 210 jours, frais de gestion 7 %) :

```
CA annuel HT                                  = 105 000 €
− Frais de gestion (7 %)                      = − 7 350 €
= CA disponible                               = 97 650 €
÷ (1 + 42 % de charges patronales)            = 68 768 € brut annuel
− Cotisations salariales (25 %)               = − 17 192 €
= Net annuel avant impôt                      = 51 576 €
÷ 12                                          = 4 298 € net mensuel
```

**Exemple SASU** (TJM 500 €, 210 jours, charges fixes 2 500 €/an) :

```
CA annuel HT                                  = 105 000 €
− Charges fixes annuelles                     = − 2 500 €
= CA disponible                               = 102 500 €
÷ (1 + 42 % de charges patronales)            = 72 183 € brut annuel
− Cotisations salariales (25 %)               = − 18 046 €
= Net annuel avant impôt                      = 54 137 €
÷ 12                                          = 4 511 € net mensuel
```

#### EURL : le régime du travailleur non salarié (TNS)

En EURL avec un gérant associé unique, vous n'êtes pas salarié mais **travailleur non salarié (TNS)**. Il n'y a plus de séparation charges patronales / charges salariales : une seule cotisation sociale, assise directement sur la rémunération nette elle-même (d'où la division en une seule étape, au lieu de deux) :

```
CA disponible          = CA annuel HT − charges fixes annuelles
Net avant impôt        = CA disponible ÷ (1 + 40 %)   ← cotisations sociales TNS
```

**Exemple** (TJM 500 €, 210 jours, charges fixes 2 500 €/an) :

```
CA annuel HT                                  = 105 000 €
− Charges fixes annuelles                     = − 2 500 €
= CA disponible                               = 102 500 €
÷ (1 + 40 % de cotisations sociales TNS)      = 73 214 € net annuel avant impôt
  (dont 29 286 € de cotisations versées)
÷ 12                                          = 6 101 € net mensuel
```

Pour l'impôt sur le revenu, la base imposable bénéficie d'un abattement forfaitaire de 10 % (frais professionnels), avant application du taux moyen d'imposition.

### Pourquoi micro-entreprise et EURL donnent plus de net que le portage ou la SASU

Ce n'est pas une erreur : c'est la réalité du marché. Micro-entreprise et EURL n'ont pas de charges patronales à payer (respectivement 0 % et fondues dans un taux TNS plus bas que le total patronal + salarial), alors que le portage et la SASU en versement de salaire paient l'intégralité des charges d'un salarié classique. En contrepartie, ces derniers offrent une meilleure couverture sociale (chômage en SASU sous conditions, retraite cadre en portage), ce que ce simulateur ne quantifie pas.

### Ce que ce simulateur ne modélise pas

- Les tranches réelles du barème progressif de l'impôt sur le revenu (seul un taux moyen unique est appliqué).
- Le quotient familial et les autres revenus du foyer fiscal.
- L'ACRE (exonération partielle de charges la première année) et autres dispositifs d'aide à la création d'entreprise.
- La possibilité de se verser des dividendes en SASU ou en EURL à l'IS, fiscalement différents d'un salaire.
- Les spécificités d'une convention collective précise en CDI.

Pour une décision réelle (négociation de TJM, choix de statut), consultez un expert-comptable : ce simulateur donne un ordre de grandeur rapide, pas un bulletin de paie.

## Stack technique

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- TypeScript
- Tailwind CSS v4
- [next-intl](https://next-intl.dev) pour l'interface bilingue français/anglais
- Aucune donnée envoyée à un serveur : tous les calculs se font dans le navigateur

## Démarrage local

```bash
npm install
npm run dev
```

L'application est servie sur [http://localhost:3300](http://localhost:3300).

Aucune variable d'environnement n'est nécessaire.

## Scripts disponibles

| Commande        | Description                                     |
| --------------- | ------------------------------------------------ |
| `npm run dev`   | Serveur de développement (Turbopack, port 3300)  |
| `npm run build` | Build de production                              |
| `npm start`     | Lance le build de production                     |
| `npm run lint`  | Vérifie le code avec ESLint                      |

## Tests

Pas de suite de tests automatisés : la logique de calcul est courte, pure (aucun effet de bord) et centralisée dans `src/lib/calculs.ts`, ce qui la rend facile à relire et à vérifier à la main. Le build (`npm run build`) fait office de garde-fou de type (TypeScript strict) avant chaque déploiement.

## Architecture

```
src/
  app/
    [locale]/
      layout.tsx      en-tête, pied de page, fournisseur i18n
      page.tsx         page unique : le simulateur
  components/
    Simulateur.tsx     composant principal (formulaire + résultat + détail du calcul)
    Header.tsx, Footer.tsx, LocaleSwitcher.tsx
  lib/
    calculs.ts         toute la logique de calcul (CDI, micro, portage/SASU, EURL), pure et testable
  i18n/                 configuration next-intl (routing, navigation, requête)
  proxy.ts              routage des locales (fr/en)
messages/
  fr.json, en.json      tous les textes d'interface, y compris le détail pédagogique du calcul
```

## Déploiement

Déployé sur Vercel, lié au repo GitHub `riadh-mnasri/tjm2net` (déploiement automatique à chaque push sur `main`).

```bash
vercel --prod
```

## Licence

Projet personnel non destiné à la redistribution. Tous droits réservés, Riadh MNASRI.

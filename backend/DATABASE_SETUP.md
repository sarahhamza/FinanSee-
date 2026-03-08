# 🔧 Gestion de la Base de Données - Guide Rapide

## ⚠️ Problème actuel

Vous avez un **conflit entre deux systèmes** :
- **Migrations** (node-pg-migrate) : Crée `invitation_status`
- **Sequelize sync()** : Crée `enum_invitations_status`

Ils ne peuvent **pas coexister**. Vous devez choisir une approche.

---

## 🎯 Solution Rapide (Recommandée pour le développement)

### Étape 1 : Nettoyer la base
```bash
npm run db:clean
```

### Étape 2 : Lancer le serveur
```bash
npm run dev
```

✅ Sequelize créera automatiquement toutes les tables avec `sync({ alter: true })`

---

## 📊 Deux Approches Possibles

### **Approche A : Sequelize sync() (Développement)**

**Avantages :**
- ✅ Simple et automatique
- ✅ Pas de gestion manuelle
- ✅ Idéal pour le développement

**Commandes :**
```bash
npm run db:clean   # Nettoyer
npm run dev        # Démarrer (sync automatique)
```

**Quand utiliser :** Développement uniquement

---

### **Approche B : Migrations (Production)**

**Avantages :**
- ✅ Contrôle total
- ✅ Versioning dans Git
- ✅ Rollback possible
- ✅ Production-ready

**Commandes :**
```bash
npm run db:clean       # Nettoyer
npm run migrate:up     # Appliquer les migrations
NODE_ENV=production npm start  # Démarrer SANS sync()
```

**Quand utiliser :** Production ou si vous voulez un contrôle strict

---

## 🔄 Workflow Recommandé

### Pour le développement local :
```bash
# Une seule fois au début
npm run db:clean
npm run dev
```

Sequelize gère tout automatiquement ✨

### Pour la production :
```bash
# Sur le serveur de production
npm run migrate:up
NODE_ENV=production npm start
```

Les migrations contrôlent tout 🔒

---

## 🆘 Commandes Utiles

| Commande | Description |
|----------|-------------|
| `npm run db:clean` | Nettoyer rapidement la base |
| `npm run db:reset` | Reset complet (avec confirmations) |
| `npm run dev` | Développement avec sync() |
| `npm run migrate:up` | Appliquer les migrations |
| `npm run migrate:down` | Annuler la dernière migration |

---

## 💡 Que faire maintenant ?

**Pour débloquer immédiatement :**

```bash
npm run db:clean
npm run dev
```

Votre serveur démarrera avec les tables créées automatiquement par Sequelize.

**Pour utiliser les migrations (plus tard) :**

1. Modifiez `index.ts` pour désactiver `sync()` en développement
2. Utilisez `npm run migrate:up` au lieu de `sync()`

---

## 📚 Documentation complète

- [Guide des Migrations](../docs/MIGRATIONS_GUIDE.md) - Pour l'approche migrations
- [README Backend](./README.md) - Configuration générale

---

**Choix recommandé pour l'instant :** Utilisez `sync()` pour le développement, gardez les migrations pour plus tard quand vous déploierez en production.

# Portfolio de Geoffroy

Site statique, bilingue FR/EN. Tout le contenu est dans `data/site.json` : demandez à Claude de le modifier, ou modifiez-le vous-même.

## Voir le site en local

```
node tools/serve.mjs
```
puis ouvrir http://localhost:4400 (ajouter `?lang=fr` ou `?lang=en` pour forcer la langue).

## Mettre en ligne sur GitHub Pages (gratuit)

1. Sur GitHub, créer un dépôt **public** nommé exactement `GoodLadJeff.github.io`.
2. Dans ce dossier :
   ```
   git add -A
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/GoodLadJeff/GoodLadJeff.github.io.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings › Pages › Build and deployment** : Source = *Deploy from a branch*, branche `main`, dossier `/ (root)`.
4. Après une minute, le site est sur https://goodladjeff.github.io

Ensuite, chaque `git push` met le site à jour.

## Ajouter votre propre nom de domaine (plus tard)

1. Acheter le domaine (par ex. `geoffroybordenave.fr` chez OVHcloud, ou un `.com` chez Cloudflare).
2. Sur GitHub : **Settings › Pages › Custom domain** : saisir le domaine, enregistrer.
3. Chez le registrar, dans la zone DNS :
   - 4 enregistrements **A** pour le domaine nu : `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 1 enregistrement **CNAME** `www` → `goodladjeff.github.io`
4. Attendre que GitHub valide le DNS, puis cocher **Enforce HTTPS**.

## Vidéos

Elles sont dans `media/` : extraits courts sans son (`clips`), images d'aperçu (`posters`) et démos complètes (`reels`).
Les vidéos d'origine téléchargées depuis Canva sont dans `../Portfolio-sources/canva` : le site Canva peut être supprimé.

# Releasing

## Website

```bash
cd apps/web
npm ci
npm run build
npx wrangler pages deploy out --project-name readscript --branch main
```

This needs access to the project's Cloudflare account.

## Mac app

1. Set the new version in `apps/mac/package.json` and `apps/mac/package-lock.json` with `npm version <version> --no-git-tag-version`, and merge it to `main`.
2. Tag that commit and push the tag, for example `git tag v0.2.0 && git push origin v0.2.0`.
3. The release workflow checks the tag, builds `ReadScript.dmg` and `ReadScript-Intel.dmg`, and creates a **draft** release with their checksums.
4. Download the draft's installer, open it on a Mac and read a script with it.
5. Publish the draft.

The website's download button still points to [readscript-mac](https://github.com/sraodev/readscript-mac/releases), where the releases so far are. After the first release here, change `MAC_DOWNLOAD` in `apps/web/src/components/landing/parts.tsx` and the links in the README and in `docs/user/install.md`.

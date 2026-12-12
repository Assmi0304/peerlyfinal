# Push to GitHub (one time)

1. On github.com create a NEW PRIVATE repo named `peerlyfinal` (no README, no .gitignore).
2. In VS Code open this folder, open the terminal (Ctrl + `) and run:

```
git init
git add .
git commit -m "Peerly: step 2 baseline"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/peerlyfinal.git
git push -u origin main
```

3. Open the repo on GitHub, click the Actions tab. Two jobs run: `backend` and `frontend`.
   Green tick = passed. Red cross = click it, copy the error, and send it to Claude.

Never commit a `.env` file with secrets (it is git-ignored already).

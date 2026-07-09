# Deploy su GitHub Pages — Quiz Sedi Farmaceutiche

## Requisiti
- Account GitHub (gratuito)
- Git installato sul PC

## Passo 1: Crea la repository su GitHub
1. Vai su https://github.com e fai login
2. Clicca **New repository** (in alto a destra)
3. Nome: `quiz-sedi-farmaceutiche` (o quello che preferisci)
4. Pubblico (**Public**)
5. NON spuntare "Add a README file"
6. Clicca **Create repository**

## Passo 2: Push dei file
Apri un terminale (WSL o PowerShell) nella cartella `sito/`:

```bash
cd C:\JorioHub\quiz_sedi_farmaceutiche\sito

# Inizializza git
git init
git add .
git commit -m "Prima versione"

# Collega alla repo (sostituisci TUO_USERNAME)
git remote add origin https://github.com/TUO_USERNAME/quiz-sedi-farmaceutiche.git
git branch -M main
git push -u origin main
```

## Passo 3: Attiva GitHub Pages
1. Vai sulla pagina della repository su GitHub
2. **Settings** → **Pages** (menu a sinistra)
3. Sotto "Branch" seleziona `main` e cartella `/ (root)`
4. Clicca **Save**
5. Dopo 1-2 minuti l'app sarà online su:
   `https://TUO_USERNAME.github.io/quiz-sedi-farmaceutiche/`

## Aggiornamenti futuri
Ogni volta che modifichi i file nella cartella `sito/`:

```bash
cd C:\JorioHub\quiz_sedi_farmaceutiche\sito
git add .
git commit -m "Aggiornamento"
git push
```

GitHub Pages si aggiorna automaticamente in 1-2 minuti.

## Note
- I dati sono quiz ministeriali pubblici (nessun GDPR)
- L'app è completamente statica: nessun server, nessun backend
- Funziona su qualsiasi browser, anche mobile
- I risultati si scaricano come file .md e si salvano nella memoria del browser

# Getting Syncserity Online — Beginner Walkthrough

No prior experience needed. Follow in order. ~45 min, $0.

## PART 1 — GitHub (done: account + repo created)
Your repo: https://github.com/thefeenomenon/syncserity

## PART 2 — Push your code
1. Download and unzip the project into a folder called `syncserity`
2. Open a terminal in that folder:
   cd ~/Downloads/syncserity   (or wherever it landed)
3. Run: ./setup.sh
4. When asked, paste the repo URL WITH .git on the end:
   https://github.com/thefeenomenon/syncserity.git
5. When asked for a password, paste a Personal Access Token (not your password):
   GitHub -> profile pic -> Settings -> Developer settings ->
   Personal access tokens -> Tokens (classic) -> Generate new token (classic) ->
   check the "repo" box -> generate -> copy -> paste it when prompted.

## PART 3 — Deploy on Render (free hosting)
1. render.com -> Get Started -> Sign up with GitHub
2. New + -> Web Service -> connect your syncserity repo
3. render.yaml auto-fills the settings. Just confirm the Free plan -> Create.
4. ~3 min later you get a live URL like https://syncserity.onrender.com

Free tier sleeps after inactivity; first load takes ~30s to wake. Open it a
minute before showing anyone.

## If a step fails
Paste me the exact error text and I'll give you the plain-language fix.

# Santa's Workshop — Live Gift Debate

An interactive AI-powered gift debate web application built with **Next.js**, **Tailwind CSS**, and the **Google Gemini API**. Three elves (**Barnaby**, **Pip**, and **Ziggy**) pitch concrete gift ideas within a set budget, and **Santa** delivers the final verdict.

## Live Demo
- **Live URL:** https://demo-cyan-gamma-70.vercel.app/
- **Repository:** https://github.com/MosheSfez/demo

## Key Features
- **Live 3-Elf Debate:** Barnaby (Practical), Pip (Sentimental), and Ziggy (Chaotic) argue for specific gifts tailored to the recipient's interests and budget.
- **Santa's Verdict & Stage Animations:** Synchronized stage scenes, subtle focus/pulse motion, continuous falling snow, and celebration confetti when Santa picks the winner.
- **Bilingual Support (EN / HE):** Full interface and debate generation in English and Hebrew.
- **Scene Themes & Nice List:** Switch stage atmospheres (`Hearth`, `Aurora`, `Royal`), write a gift tag note, and save chosen gifts locally to the Nice List.

## Tech Stack
- **Framework:** Next.js (App Router) & React
- **Styling:** Tailwind CSS
- **AI:** Google Gemini API (`/api/debate`)
- **Hosting:** Vercel

## Environment Variables
To run live AI generation locally or on Vercel, set:
- `GEMINI_API_KEY` — Your Google Gemini API key.

---
title: Projects
description: Small software by Xin Ni, including Encore词卡, a WeChat flashcard app for teachers and students, and AI 每日雷达, an open-source daily digest.
---
Small tools, each made for one job.

## Software
### 2026 | Encore词卡 | WeChat mini-program, in testing {#encore}
Flashcards for a teacher and their class. The teacher uploads a word list and assigns it. Each student gets a daily set, chosen by how well they remember each card. The teacher can see who practised and for how long.

Review dates come from FSRS-6, an open-source algorithm that models how quickly a person forgets. Words already on the phone work without a connection, and students can delete their account and all their data.

It has been tested on real phones and is not public yet.

<div class="shots"><img src="/img/encore-1.webp" alt="Student's page: ten cards left today" width="640" height="1229" loading="lazy"><img src="/img/encore-2.webp" alt="A card for the word inevitable, with the choices know, unsure and forgot" width="640" height="1229" loading="lazy"><img src="/img/encore-3.webp" alt="Teacher's page: practice time for each student in a class" width="640" height="1229" loading="lazy"></div>

The app is in Chinese. Names and numbers in these screens are made up.

### 2026 | [AI 每日雷达](https://github.com/xin0109/ai-daily-radar) | Open source, runs every day {#radar}
A script that reads AI company blogs, GitHub, Hacker News and Hugging Face, then sends one e-mail each morning. It is written in Python with no third-party packages and runs on GitHub Actions, so it needs no server.

### 2026 | [This website](https://github.com/xin0109/xin0109.github.io) | Static pages {#site}
Every page is a text file. A short script turns the files into HTML when one of them changes.

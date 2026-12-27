# Personal Expense Tracker

**[Live Demo](https://expense-tracker-krishna-d67b.vercel.app)**

A simple expense tracker built with React, Tailwind CSS, and browser localStorage. I made this to practice React basics like state, props, forms, filtering, and localStorage without using a backend.

## Features

- Add, edit, and delete income or expense entries
- Shows total balance, total income, total expense, and savings rate
- Monthly budget limit with warning states when spending gets close
- Category-wise expense breakdown bars
- Search, month filter, type filter, category filter, and sorting
- Export filtered transactions to CSV
- Login / Register screen (demo only, stored in browser localStorage)
- Light and dark mode toggle

## Tech Stack

- HTML, CSS
- Tailwind CSS
- JavaScript (React + Vite)

## How to Run Locally

```bash
git clone https://github.com/krishna07514/expense-tracker.git
cd expense-tracker
npm install
npm run dev
```

Open the local URL shown in your terminal (usually `http://localhost:5173`).

## Note

Login/registration in this project is only for demo purposes using `localStorage`, so passwords are not securely hashed. For a real app, this should be connected to a backend with proper auth and a database.
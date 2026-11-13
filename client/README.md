# Client

React + Vite starter using Tailwind CSS v4 and shadcn/ui-compatible configuration.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Install and run

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Add shadcn/ui components

The project already includes `components.json`, Tailwind CSS v4, the `@` alias, and the shadcn utility dependencies.

```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add input
```

Use the Vite template init command only if you are creating a fresh project interactively:

```bash
npx shadcn@latest init -t vite
```

Do not run both `shadcn init` commands. This starter is already configured for the Vite + Tailwind v4 setup.

## Folder structure

```text
client/
├── public/
├── src/
│   ├── components/
│   │   └── ui/
│   ├── hooks/
│   ├── layout/
│   ├── lib/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── main.jsx
│   └── index.css
├── .env.example
├── components.json
├── eslint.config.js
├── index.html
├── jsconfig.json
├── package.json
└── vite.config.js
```

`App.jsx` and `App.css` are intentionally not included. Route configuration is in `src/routes/index.jsx`.

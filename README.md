# Spin The Wheel App

A beautifully designed, fully responsive, and highly customizable modern Spin the Wheel web application. Configure options, change visual weights, specify custom colors and pointers, and decide outcomes with style.

## Features

- **Customizable Slices**: Add, remove, and duplicate custom items.
- **Dynamic Weights**: Change the probability of each slice easily through dynamic weight mechanics.
- **Aesthetic Customization**: Choose your background gradient colors, center hub aesthetic, pointer color, and custom item colors.
- **Engaging Animations**: Smooth spinning mechanics, bouncy spring logic on the pointer, and a confetti explosion upon a winner.
- **Mobile First**: Built with responsive layouts fitting cleanly on both mobile screens and ultrawide desktops.

## Quick Start

### Installation

Prior to running the app locally, install the necessary dependencies:

```sh
npm install
```

### Local Development

Start the development server with Hot Module Replacement (HMR):

```sh
npm run dev
```

Visit the application at `http://localhost:3000`.

### Production Build

Create an optimized bundle for deployment:

```sh
npm run build
```

The output will be placed in the `/dist` directory.

## Tech Stack

- **Framework**: [React 19](https://react.dev/) using JSX patterns
- **UI Library**: [Tailwind CSS 4](https://tailwindcss.com/) for rapid styling
- **Animations**: [Motion](https://motion.dev/) (formerly Framer Motion) for smooth layout transitions and animations
- **Icons**: [Lucide React](https://lucide.dev/)
- **Visuals**: Canvas Confetti
- **Build tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

## Configuration Options
Settings can be customized directly in the live UI through the right-side configuration panel:
- Manage wheel items (add/duplicate/remove).
- Configure item names, slice colors, and selection weights.
- Configure pointer colors, center hub sizes, and background gradient profiles.

Enjoy making decisions!

# ISS Tracking Dashboard

A comprehensive web application that tracks the International Space Station in real-time, provides the latest news updates, and features an integrated AI assistant powered by Gemini.

## Demo

Live Deployment: https://foai-end-sem-rouge.vercel.app

## Features

- Real-Time ISS Tracking: Automatically fetches the International Space Station's location every 15 seconds.
- Interactive Map: Visualizes the ISS position and its trajectory path using Leaflet.
- People In Space: Displays the current number of individuals in space along with their names.
- Dynamic News Feed: Fetches top news headlines with category filtering and search functionality.
- AI Assistant: Integrated conversational interface utilizing Google's Gemini generative AI model, restricted to answering questions exclusively based on real-time dashboard data.
- Responsive Design: Adapts to various screen sizes and features a persistent dark/light mode toggle.

## Dependencies

- React: Component-based UI library.
- Vite: Fast frontend build tool.
- Leaflet & React-Leaflet: Interactive map rendering and components.
- Chart.js & React-Chartjs-2: Data visualization for speed metrics.
- @google/generative-ai: SDK for interacting with Gemini AI models.
- Lucide React: Iconography library.
- Framer Motion: Animation library for smooth UI transitions.

## Components

- App.jsx: The main application container that handles state distribution and layout.
- Map.jsx: Renders the interactive Leaflet map, ISS marker, trajectory path, and recenter controls.
- Charts.jsx: Displays a line chart of the ISS's recent speed history.
- News.jsx: Manages the news feed, search, sorting, and category selection.
- Chatbot.jsx: Provides the AI chat interface, handling history and prompt construction for Gemini.
- Navbar.jsx: Renders the top navigation bar, logo, and theme toggle.
- useISSData.js: Custom hook handling polling, data transformation, and distance calculations for the ISS API.
- useNewsData.js: Custom hook managing requests, caching, and state for the GNews API.
- useTheme.js: Custom hook for managing the dark/light mode persistence.

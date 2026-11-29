<!-- @format -->

# Cantarium

**A Digital Library for Gregorian Chant**

Cantarium is a digital library dedicated to the preservation, exploration, and accessibility of Gregorian Chant. It provides a structured collection of Gregorian chants with searchable metadata and readable musical notation.

The project aims to make Gregorian chant repertoire easier to discover, study, and access through a modern web interface, while preserving the original musical notation and its historical context.

## Overview

Gregorian Chant has a substantial repertoire distributed across different liturgical books, celebrations, and traditions. Finding a particular chant, identifying its liturgical function, and accessing its musical notation can be unnecessarily difficult.

Cantarium addresses this by bringing chant records into a unified, searchable catalogue.

Rather than being a notation editor, Cantarium focuses on **discovering, browsing, reading, and exporting Gregorian chant scores**.

### Core Features

- **Chant Library** — Browse a structured catalogue of Gregorian chants.
- **Search** — Find chants by incipit, title, or other available metadata.
- **Filtering** — Explore chants by liturgical function, mode, source, and tags.
- **Chant Details** — View individual chant information, including its original GABC notation and metadata.
- **Gregorian Notation** — Render chants as traditional square-note notation.
- **Not Angka** — Provide an Indonesian numerical notation representation of Gregorian melodies.
- **Multiple Notation Views** — Display Gregorian notation, not angka, or both.
- **Export** — Export rendered scores in PDF, PNG, and SVG formats.

## Technology Stack

| Technology   | Purpose                                  |
| ------------ | ---------------------------------------- |
| React        | User interface                           |
| Vite         | Development server and build tooling     |
| TypeScript   | Application logic and type safety        |
| Tailwind CSS | Styling                                  |
| React Router | Client-side routing                      |
| Lucide React | Interface icons                          |
| Exsurge      | Gregorian square-note notation rendering |
| JSON         | Local chant dataset                      |

The application is designed as a static, client-side application. It does not require a backend server, API, or database for its initial scope.

## Data Source

Cantarium currently uses a local JSON snapshot of **GregoBase**, a database of Gregorian chant transcriptions.

The dataset is bundled with the application and serves as its primary source of chant records.

## Musical Notation

One of Cantarium's central components is its ability to represent Gregorian chant in different notation systems.

### 1. Gregorian Square-Note Notation

Cantarium uses GABC (Gregorio ABC) as its underlying musical notation format.

GABC is a text-based notation format used to encode Gregorian chant, including musical pitches, neumes, lyrics, syllable alignment, clefs, accidentals, and musical markings.

For Gregorian notation rendering, Cantarium uses [Exsurge](https://github.com/vagdur/exsurge).

The rendering pipeline is:

```text
Original GABC
     |
     v
Exsurge GABC Parser
     |
     v
ChantScore
     |
     v
Musical Layout
     |
     v
SVG Generation
     |
     v
Gregorian Square-Note Notation
```

The generated SVG is rendered dynamically by the application rather than being stored in the original dataset.

### 2. Indonesian Numerical Notation (Not Angka)

Cantarium also aims to provide Gregorian melodies in Indonesian numerical notation.

Unlike Gregorian square-note notation, not angka represents pitches using numbers (1–7), making it more familiar to musicians accustomed to numerical notation.

This requires a separate conversion process that interprets the musical information encoded in GABC.

The conversion must preserve important musical characteristics, including:

- Relative pitch and melodic intervals.
- Clef and pitch interpretation.
- Neume grouping.
- Lyrics and syllable alignment.
- Accidentals.
- Musical markings and phrase divisions.

The resulting representation will use numerical notation conventions, including octave indicators where necessary.

Not angka is a derived representation, not a replacement for the original GABC notation.

### 3. Combined Notation

Users should be able to choose between:

- Gregorian notation only.
- Not angka only.
- Both representations displayed together.

The objective is to make Gregorian chant accessible to musicians with different levels of familiarity with traditional square-note notation.

## Application Architecture

Cantarium follows a data-driven architecture in which the original chant dataset is processed into structures suitable for browsing, searching, and rendering.

```text
             GregoBase JSON
                    |
                    v
           Data Preprocessing
                    |
                    v
          Catalogue and Indexes
                    |
          +---------+---------+
          |                   |
          v                   v
      Chant Search       Chant Details
                              |
                              v
                         Original GABC
                              |
                              v
                         GABC Parser
                              |
                              v
                    Musical Representation
                              |
                    +---------+---------+
                    |                   |
                    v                   v
                Exsurge           Not Angka
                    |             Converter
                    v                   |
              Gregorian SVG            v
                    |              Not Angka
                    |             Representation
                    +---------+---------+
                              |
                              v
                       Combined View
                              |
                              v
                         Score Export
```

The architecture separates data management, musical interpretation, notation rendering, and presentation.

This separation allows additional notation systems or rendering capabilities to be introduced without changing the original chant records.

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd cantarium
```

Install dependencies:

```bash
npm install
```

### Development

Start the Vite development server:

```bash
npm run dev
```

Open the local URL provided by Vite.

### Production Build

Build the application:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Credits and References

Cantarium builds upon existing work and resources from the Gregorian chant community.

- **[GregoBase](https://gregobase.selapa.net/)** — Source of the initial chant dataset and GABC transcriptions.
- **[Exsurge](https://github.com/vagdur/exsurge)** — Library for rendering Gregorian chant in square-note notation.
- **[Gregorio](https://gregorio-project.github.io/)** — Open-source project and ecosystem for Gregorian chant notation.

Please refer to the respective projects for their licensing, attribution, and usage requirements.

---

**Cantarium** — Preserving and making Gregorian Chant accessible through technology.

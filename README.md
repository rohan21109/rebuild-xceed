# rebuild-xceed

Classroom Portal redesign for **FE class (CY-202, RCA DC-I, Sem B.Tech-BT+MCE-SectionA5)**.

## Included Deliverables

### 1. Standalone Studio Portal (`code.html`)
Open `code.html` directly in any browser (no build step required):
- **3-Column Studio Campus Layout**: Collapsible left rail (`248px` expanded / `78px` icon rail with accordion groups and hover/click flyout submenus), center workspace with course highlight cards, and right Upcoming schedule rail.
- **Class Stream**: Search, category filters (`All`, `Pinned`, `Materials`, `Saved`), new post composer, likes, bookmarks, and comment replies.
- **Collaborative Notes Library**: Upload notes or previous-year question papers, filter by subject/semester/type, 5-star usefulness ratings, and bookmarks (`localStorage` persistence).
- **Interactive Modules**: Two-Port Network Lab (`Z` & `ABCD` T-network solver), Focus Timer, To-do checklist, Self-Study Quizzes, Anonymous Feedback, and Light/Dark mode toggle.

### 2. React + Vite + Three.js Portal (`src/`, `index.html`)
Full modular web application featuring a WebGL Three.js hero sculpture (`HeroScene3D.jsx`), Framer Motion transitions, and interactive course tools.

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Reference Files
- `ai_studio_code1.html`: Original classroom portal HTML export.
- `ai_studio_code.html`: Calm academic standalone HTML redesign.

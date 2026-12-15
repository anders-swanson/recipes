# Project guidance

## Website

Build a simple static recipe website with Vite. The site must render correctly and remain fully usable on desktop and mobile browsers. Verify layout and navigation at both viewport sizes.

## Code simplicity

Keep this website aggressively simple. Define each piece of logic and content once and reuse it where needed. Every piece of code must serve a current requirement. Write direct, readable code and avoid abstractions such as wrappers, indirection, and layers built for hypothetical reuse.

## Recipe and meal pages

Write all recipes and meals in Markdown and serve them as pages through Vite. The site has two page types.

- A recipe page presents a single recipe and links to the meals that include it.
- A meal page links to each recipe's page and shows the full recipes below the meal content in link order.

Store recipe posts in `content/recipes/` and meal posts in `content/meals/`. Start each post with a level-one title and an optional opening paragraph for the homepage preview. Link from meals to recipes using relative Markdown links.

Preserve the author's wording, voice, and details when editing recipes and meals. Limit edits to typos, grammar, and Markdown formatting unless the author explicitly requests a content change.

Use “Anders' Recipes” as the homepage title. Its Meals and Recipes tabs filter posts by type, with Meals selected by default.

## Node.js

Use NVM to manage Node.js. Run `nvm install` to install and activate the latest stable Node.js release selected by `.nvmrc`. Run `nvm use` in new shells and `npm install --global npm@latest` to update npm for the active Node.js version.

## Visual design

Use the temperate rainforest palette with solid fills and readable text contrast. Avoid gradients, neon colors, and flashy effects.

| Color | Hex | Use |
| --- | --- | --- |
| Forest fog | `#F6F5EC` | Page background |
| Deep forest | `#20392D` | Headings, body text, and tab labels |
| Evergreen | `#2C6045` | Links, focus rings, and the selected tab underline |
| Bright moss | `#B7D461` | Selected tab background |
| Autumn copper | `#9C472E` | Link hover |
| Filtered sunlight | `#F1DB8B` | Inactive tab hover background |

Use the system sans-serif stack throughout the site. Use bold headings, semibold tabs, and regular-weight recipe text.

Favor square-cornered containers. Keep layouts simple and include all information needed to use each page. Every component on screen must serve a clear purpose for reading, navigating, or using the content.

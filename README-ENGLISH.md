# 🎲 ETMOS RPG — Foundry VTT

Bring your **ETMOS RPG** adventures to Foundry VTT with a dedicated character sheet, a character generator, magical particle compendiums, and tools for composing Magical Phrases.

This is an **independent, unofficial implementation**. ETMOS RPG and the original work belong to **Rafa Reis and Editora Balde Galático**. This repository does not grant permission to distribute the book, its rules, texts, or other third-party materials.

## ✨ Why use it?

Create characters with their starting choices gathered in one window, drag particles from the compendiums into the Grimoire, and build spells using only the particles your character knows. The sheet tracks attributes, resources, Abilities, Concept, and Growth Milestones, while tests and spellcasting appear as chat cards.

## 🎯 Key features

- 🎨 **Arcana sheet** — A single character sheet featuring the ETMOS Particle glyphs (Phys, Imu and Ani on the attributes, a glyph beside each grimoire particle and particles drifting in the header), an enlarged portrait, interactive resource markers, particle search, and growth rings.
- 🎒 **Inventory tab** — Player-created roleplay items with quantities, and **ETMOS Totems**: the engraved magic phrase is shown with the particle glyphs, with optional uses and a Use button that posts the Totem to chat.
- 📝 **Notes tab** — A personal journal with Foundry's rich-text editor and links dragged from journals, actors and items.
- 📤 **Export and import the sheet** — JSON, PDF and Import buttons in the sheet header (and the window's ⋮ menu). The .json carries the full sheet with items; the A4 PDF shows attributes, resources, the grimoire with glyphs, skills, inventory, concept, milestones and notes, generated inside Foundry. Importing a .json replaces the sheet's data and items while keeping its owner and permissions, and offers to download a copy of the current sheet first.
- 🧭 **Character generator** — Attribute allocation and starting choices for particles, Origin traits, and Abilities.
- 📚 **Organized compendiums** — Functions, Objects, Characteristics, Complements by level, Origins, and Practical and Theoretical Abilities. Click an item to read its description or drag it onto a sheet.
- ✨ **Magical Phrase builder** — Select a Function, an Object, and other known particles; describe your intent and send the phrase to chat. The effect’s Complexity is determined by the table.
- 🎲 **Custom tests** — Roll 2d6 with an attribute, a known Ability bonus, and a situational modifier; repeatable Abilities add their bonuses together.
- 💬 **Custom chat cards** — Cards for tests, Magical Phrases, Origin traits, and Abilities.
- 📈 **Growth Milestones** — Five interactive boxes per category, progression bonus selection, and level advancement.
- 📝 **Concept** — Values, Behaviors, Future, Points of Importance, Appearance, and History/Background.

## ⚙️ Compatibility

| **Requirement** | **Version** |
| --- | --- |
| Foundry VTT | V13 or V14 Stable, targeting Build 367 |
| ETMOS for Foundry | 1.3.0 |
| Reference material | ETMOS RPG, by Rafa Reis and Editora Balde Galático |

This package is a **standalone Foundry game system** and does not require another system to be installed. Its structure has been validated through isolated tests; full functionality still needs to be confirmed in actual installations of both Foundry versions.

## 📦 Installation

### Manifest URL

```text
https://github.com/DMArkhron/EtmosRPG-UnofficialDMArkhron/releases/latest/download/system.json
```

### Manual installation

1. Download the `etmos.zip` package from a Release.
2. Close Foundry, extract the ZIP into a folder named `etmos`, and place that folder in `Data/systems/etmos`.
3. Make sure the manifest is located at `Data/systems/etmos/system.json`.
4. Open Foundry, create a world, and select **ETMOS RPG — Não Oficial**.

## 🎮 Getting started

- Every character and creature opens in the **Arcana sheet**. The classic sheet was removed in 1.2.0; actors that used it now open the Arcana sheet with their data intact.
The interface labels below are shown in Portuguese in the system.

- In the Actors directory, GMs and players can click **Gerar personagem ETMOS** (Generate ETMOS Character) to make level 1 choices. Players need Foundry's Create Actors permission to create a sheet, and each sheet they create belongs to them.
- Browse the particle, Origin, and Ability compendiums; click an item to read its description or drag it onto an existing sheet.
- On the sheet, open **Grimório → Conjurar** (Grimoire → Cast), build a phrase with known particles, and send your intent to chat.
- Use the **Rolar** (Roll) buttons beside the attributes to apply Abilities and modifiers to a test.
- Mark your **Marcos de Crescimento** (Growth Milestones) and select bonuses when a category is complete.

## 🔄 Updates

Before updating the system or migrating a world from Foundry V13 to V14, back up the world. For manual updates, replace the `etmos` folder and restart Foundry. Check the release notes for data changes and compatibility information.

## 🐛 Issues and suggestions

Open an [**Issue**](https://github.com/DMArkhron/EtmosRPG-UnofficialDMArkhron/issues) and include, whenever possible:

- A screenshot or console error message.
- Your Foundry and system versions.
- Steps to reproduce the problem.
- The modules enabled in the world.

## 👤 Credits and rights

**Unofficial Foundry VTT implementation developed by DM Arkhron.**

**ETMOS RPG is a work by Rafa Reis and Editora Balde Galático.** All rights to the original work, its texts, rules, artwork, and related materials remain with their respective rights holders. This project is not affiliated with, endorsed by, or officially published by Rafa Reis or Editora Balde Galático. Third-party materials remain subject to their respective rights.

- [Rafa Reis](https://linktr.ee/atavolaproducoes)
- [Editora Balde Galático](https://baldegalactico.com.br/jogo/etmos/)

**The Particle glyphs** (folder `assets/particulas`) are artwork from the ETMOS RPG book by Rafa Reis and Editora Balde Galático, used here in a free, non-commercial fan project. If the rights holders ask for removal, delete that folder and empty the `GLYPH_CODES` list in `module/glyphs.mjs`: the sheet will show the particle codes instead of the glyphs.

## License

[Arkhron Free Access and Distribution License v1.0](LICENSES/Arkhron.en.md)

Use in paid or commissioned games is permitted. Selling copies or charging for access to the module or system requires permission. These terms apply to DM Arkhron’s original materials. Third-party licenses and the terms of already distributed versions continue to apply. In this repository, the license covers only original implementation code owned by DM Arkhron. Game content, compendiums, fonts, trademarks, and materials governed by other licenses are outside this scope.

[Português (Brasil)](LICENSE.md) · [English](LICENSES/Arkhron.en.md) · [Español](LICENSES/Arkhron.es.md) · [Русский](LICENSES/Arkhron.ru.md) · [Deutsch](LICENSES/Arkhron.de.md) · [Français](LICENSES/Arkhron.fr.md) · [Italiano](LICENSES/Arkhron.it.md)

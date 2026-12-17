<div align="center">

# Pure Translate

![Release](https://img.shields.io/github/v/release/pei92/pure-translate) ![Downloads](https://img.shields.io/github/downloads/pei92/pure-translate/total)

![Pure Translate](assets/promotional/pure-translate-1200x510-en.png)

**[Download this fork for Chrome or Edge](https://github.com/pei92/pure-translate/releases/latest)**

Languages: [简体中文](README.md) · [English](README-en.md)

</div>

## Additions in this fork

This repository is a fork of [Liu-Bot24/pure-translate](https://github.com/Liu-Bot24/pure-translate). Version 1.2.0 adds three features.

- **Text translation in a separate tab.** Click the translation icon in the top-right corner of the popup to enter text and choose a target language and service.
- **Language swapping.** Click ⇄ to reverse the translation direction. If a translation is ready, the source and translated text switch places too.
- **Azure Translator.** Add Azure Translator under Settings → Providers & models and enter your key, endpoint and resource region. Global resources can leave the region blank.

To install, extract the ZIP for your browser. In the extensions manager, enable Developer mode, click Load unpacked and select the folder containing manifest.json.

## About

**Web translation, pure and simple.**

A lean alternative to Immersive Translate for Chrome and Edge, devoted to the page you're reading.

Free out of the box, with support for your own translation services and models.

## Screenshots

<p align="center">
  <img src="docs/images/bilingual-en.png" alt="Bilingual page" width="65%">
  <img src="docs/images/popup-en.png" alt="Toolbar popup" width="32.3%">
</p>

<p align="center">
  <img src="docs/images/styles-en.png" alt="Appearance" width="98%">
</p>

## Features

### Translate anywhere

- **Whole pages**: press `Alt+A` or use the context menu, then press again for the original.
- **Bilingual view**: read both languages or only the translation, switching with `Alt+W`.
- **Selections**: select text and press `Alt+S` to translate its paragraph in place.
- **Input fields**: `` Alt+` `` (`` Option+` `` on Mac, customizable) replaces typed text.
- **Hover**: hold a key to translate the paragraph under the pointer.
- **Images**: right-click an image to see the text in it translated alongside, with a model that reads images.
- **Selection popup and floating button**: switch on whichever suits the way you work.

### Read without distraction

- **Layout kept**: links, bold, italics, inline code and small icons stay where they were.
- **Translated as you read**: long pages and infinite scrolling translate as you scroll.
- **Clear of video**: players are detected, and nothing floats over fullscreen.
- **Appearance**: 11 styles with adjustable color, size and CSS.
- **Light and dark themes**: follow the system or choose one.

### Choose your models

- **Free translation**: Google and Microsoft work with no setup, and one takes over when the other fails.
- Supports OpenAI-compatible and Anthropic-compatible APIs, DeepL, DeepLX and Azure Translator. In Providers & models, add Azure Translator and enter the resource key, endpoint and region. Global resources can leave the region blank.
- **Model pools**: failover or round robin across several models.
- **Several API keys**: can take turns, and a failing key gives way to the next.
- **A model for each task**: pages, selections, input, images and page reading each use their own.

### Translate more accurately

- **Writing styles**: 11 built in for technical, academic, legal, medical and more, plus your own.
- **Smart context**: AI models learn the topic and key terms first, then translate with the preceding text in mind.

### Tailor every site

- **Automatic translation**: start by site or page language.
- **Site rules**: set the model, language, style, appearance and scope for each site.

### See what you use

- **Translation cache**: repeated content appears without spending your quota again.
- **Usage statistics**: calls, tokens and estimated cost by date, task and model.

### English and Chinese interface

- **Follows your browser**: English or Chinese from first use.
- **Switch any time**: choose a language in More settings, effective at once.

## Friends

- [Edge Extensions](
https://microsoftedge.microsoft.com/addons/detail/apleofjoficdecgbbmgbmdeeehaklako)

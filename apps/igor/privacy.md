---
title: "Igor's privacy"
description: "What the Igor app keeps on your iPad or iPhone, what it does with the microphone, camera and local network, and what it sends to its maker: nothing."
---

<!-- The privacy policy given to Apple for the app. The text is ios/privacy.md in bruhautomation/igor, word for word: change both together, and keep this address. -->

Igor runs on a device you own and speaks only to a Home Assistant server you run. Nothing is sent to the maker of
the app.

## What the app has on the device

The app keeps its settings in Apple's private folder for the app: your wake word model, the names of the Home
Assistant on the network, which camera is on, and how loud it is. No list of what you said, no list of what you
saw.

## What the app does with the microphone

The app listens for a wake word. When it hears one, it sends the voice that follows to the Home Assistant server,
which answers. The wake word model runs on the device. The orange dot at the top of the screen lights up while
the app listens, which Apple requires.

## What the app does with the camera

Off by default. When you turn it on in Igor's settings, the app sends the picture to the Home Assistant server,
which can show it on other screens.

## What the app does with the local network

The app asks Home Assistant and the other Igor devices on your Wi-Fi who they are. It speaks only to them.

## What the app sends to the maker

Nothing. The app has no analytics, no crash reporter, no advertising, no tracking.

## Children

The app is not meant for children, but it has no content and nothing for a child to buy.

## Contact

Open an issue at [github.com/bruhautomation/igor](https://github.com/bruhautomation/igor/issues), or write to the
address on the website.

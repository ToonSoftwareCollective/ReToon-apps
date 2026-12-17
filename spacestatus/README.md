# Spacestatus

Toont of een hackerspace open of dicht is, via de openbare SpaceAPI-feed van
die space ([spaceapi.io](https://spaceapi.io)). Bij Apps stel je een lijst
van spaces in; elke kaart kiest zelf welke daarvan hij toont. Een tik op de
kaart opent een volledig scherm met de hele lijst.

## Wat je ziet

- **Op de kaart:** één hackerspace (te kiezen per kaart), met een slotje dat
  groen is bij open en rood bij dicht, de naam, de status in woorden en
  "sinds HH:MM" — het tijdstip van de laatste statuswijziging uit de feed.
- **Op het volledige scherm:** de hele lijst tegelijk, met per space
  hetzelfde icoon, status en tijdstip.
- Lukt het ophalen van één space niet (adres fout, server onbereikbaar),
  dan blijft die space gewoon in de lijst staan met een grijs vraagteken, in
  plaats van de hele kaart te laten mislukken.
- De lijst wordt elke 2 minuten opnieuw opgehaald; bij meer dan 4 spaces
  gebeurt dat in groepjes van 4 tegelijk.

## Instellen

### De lijst (bij Apps, voor alle kaarten samen)

Onder **SpaceAPI-URL's** vul je een lijst van SpaceAPI JSON-adressen in,
gescheiden door komma's of elk op een eigen regel. Standaard staat er al een
aantal bekende Nederlandse hackerspaces in (Hack42, ACKspace, Bitlair,
Hackalot, Hackerspace Drenthe, Hermithive, Hackerspace Nijmegen, Maakplek,
NURDspace, Pixelbar, RevSpace, TkkrLab) — voeg toe of verwijder naar wens.

Zoek je het adres van een andere space: op
[directory.spaceapi.io](https://directory.spaceapi.io/) staat een overzicht,
of kijk op de eigen website van de space naar "SpaceAPI" of "spacestate".

### Welke space op deze kaart (per kaart)

Voeg een **App**-kaart toe, kies Spacestatus, en vul bij **Welke space op
deze kaart** (een deel van) de naam in zoals die in de feed staat, bijvoorbeeld
`Hack42`. Leeg laten toont de eerste space uit de lijst. Zo kun je meerdere
kaarten toevoegen die elk een andere space tonen, allemaal uit dezelfde lijst.

Tik op een kaart voor het volledige scherm met alle spaces uit de lijst.

## Bron

Elke hackerspace publiceert zelf een JSON-bestand volgens de
[SpaceAPI](https://spaceapi.io)-standaard, met onder meer `state.open`
(open/dicht) en `state.lastchange` (tijdstip van de laatste wijziging). Deze
app leest alleen die velden; er is geen account of token nodig.

## Beperkingen

- Een space zonder (werkende) SpaceAPI-feed kan niet getoond worden.
- Matcht de ingevulde naam geen enkele space uit de lijst, dan toont de
  kaart de eerste space uit de lijst.
- Met veel spaces in de lijst worden de rijen op het volledige scherm
  kleiner.

## Installeren vóór publicatie (via SSH)

Vanuit een kopie van ReToon-apps:

```sh
tools/push-app.sh <ip-van-de-toon> spacestatus
```

## Teststatus

Getest op een Toon 2 (1024×600, i.MX6 SoloX). Nog niet getest op een Toon 1
(800×480) — dat moet gebeuren voordat deze app naar de catalogus gaat.

## Licentie

GPL-2.0-or-later.

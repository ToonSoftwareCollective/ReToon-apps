# SnapshotCamera

Een of twee Home Assistant-camera's op een ReToon-kaart, met snapshots of optioneel bewegend beeld (MJPEG). Tik op een camera om dat beeld afzonderlijk te openen. De beeldmodus van de kaart en die van het detailscherm zijn onafhankelijk.

Vereist **ReToon 1.85 of hoger / app-API 13** en een werkende Home Assistant-systeemkoppeling. Er is geen apart camera-adres, HA-adres of token in de app nodig.

## Snel beginnen

1. Open in de webinterface **Apps → SnapshotCamera** en kies **Camera 1**. Een camera moet in Home Assistant als `camera`-entiteit beschikbaar zijn.
2. Vul eventueel een naam in. Zonder eigen naam gebruikt de app de vriendelijke naam uit Home Assistant.
3. Voor één camera: schakel **Twee camera's tonen** uit. Voor twee camera's: schakel dit in en kies ook **Camera 2**.
4. Voeg op een dashboardpagina een **App**-kaart toe en kies SnapshotCamera. Een lege lijst **Camera's van deze kaart** gebruikt de keuze onder Apps.
5. Begin met **Snapshots**. Controleer of het beeld werkt voordat je op de kaart of in details MJPEG inschakelt.

Tik bij twee camera's op het gewenste beeld: details toont die camera. Sluit details met de standaardknop van ReToon.

## Instellingen onder Apps

Deze waarden worden gedeeld door alle SnapshotCamera-kaarten, tenzij een kaart hieronder een eigen keuze biedt.

| Instelling | Standaard | Werking |
| --- | --- | --- |
| Camera 1 / Camera 2 | Leeg | De standaardcamera's. Kies bestaande HA-camera-entiteiten. |
| Naam camera 1 / Naam camera 2 | Leeg | Optionele eigen naam; leeg gebruikt de HA-naam. |
| Twee camera's tonen | Aan | Bepaalt hoeveel gedeelde camera's worden getoond. Heeft geen invloed op een kaart met een eigen cameralijst. |
| Snapshots verversen na seconden | 5 | Bereik 2–300 seconden. Geldt voor snapshots op de kaart en in details, niet voor MJPEG. |
| Bewegend beeld in detailscherm (MJPEG) | Uit | Standaardmodus voor details. Schakelt geen video op de kaart in. |
| Beelden per seconde bij MJPEG | 2 | Instelling 1–10, gedeeld door kaart en details. Dit verlaagt niet de fps of resolutie van de inkomende camerastream; zie Prestaties. |
| Rand rond het beeld (pixels) | 0 | Bereik 0–200. Extra ruimte binnen elk camerapaneel, zowel op de kaart als in details. De buitenmarges van de dashboardkaart worden door ReToon bepaald. |
| Uitvullen (links en rechts bijsnijden) | Uit | Alleen op de kaart. Uit: het hele beeld past, eventueel met lege balken. Aan: het beeld vult de beschikbare ruimte; afhankelijk van de verhoudingen vallen randen van het beeld af. Details blijft het hele beeld tonen. |

De standaardwaarden 0 pixels en 2 fps gelden vanaf 1.4.0. Eerder opgeslagen waarden, bijvoorbeeld rand 8 of 5 fps, worden niet overschreven.

## Instellingen per kaart

Bewerk de App-kaart op de dashboardpagina. De instellingen hieronder gelden alleen voor die kaart.

| Instelling | Standaard | Werking |
| --- | --- | --- |
| Camera's van deze kaart | Lege lijst | Leeg neemt de gedeelde camera’s en namen over. Met één of twee rijen bepaalt deze lijst zelf het aantal camera's. De optionele naam per rij vervangt de HA-naam; leeg gebruikt de HA-naam van die camera, niet de gedeelde eigen naam. |
| Beeld op de kaart | Snapshots | Kies snapshots of MJPEG op de kaart zelf. Dit staat los van de detailmodus. |
| Cameranaam en icoon op de kaart tonen | Aan | Uit verbergt zowel naam/icoon als de doorschijnende titelbalk. De naam blijft in details zichtbaar. |
| Statusbalk op de kaart tonen | Aan | Uit verbergt de snapshotinterval- of MJPEG-balk en de bijbehorende achtergrond. |
| Beeld in detailscherm | Instelling onder Apps volgen | Of kies voor deze kaart expliciet Snapshots of MJPEG. |

Bij een ontbrekende of onbeschikbare camera blijft de hulptekst zichtbaar, ook als titel en status zijn verborgen. De schakelaars verwijderen alleen de balken van de app: tijdstempels en namen die de camera zelf in het beeld zet, blijven zichtbaar.

Er blijft **4 pixels tussenruimte tussen twee camerapanels**, ook met rand 0. Zo lopen beelden en namen niet in elkaar over. De ingestelde beeldrand komt daar aan beide kanten bij.

## Voorbeelden

- **Groot beeld zonder appteksten:** rand 0, titel en status uit. Zet uitvullen aan als bijsnijden gewenst is. Ook op brede kaarten gebruikt uitvullen het hele beschikbare beeldoppervlak.
- **Rustige kaart, video na een tik:** Beeld op de kaart = Snapshots; Beeld in detailscherm = MJPEG.
- **Bewegend beeld op de kaart:** Beeld op de kaart = MJPEG. Begin met één camera, een kleine substream en een lage bron-fps. Details kan desgewenst op Snapshots blijven staan.
- **Verschillende camera's op verschillende kaarten:** vul op elke kaart de eigen cameralijst in. De camera's, namen en beeldmodi zijn per kaart; het snapshotinterval, de MJPEG-fps, de rand en uitvullen blijven gedeeld.

## Prestaties, vooral op een Toon 1

De fps-instelling van de app is bedoeld om het decoderen te beperken. De Toon moet de inkomende stream nog steeds ontvangen en verwerken. Alleen de app op 1 fps zetten maakt een camerastream van 10 fps daarom niet even licht als een bron die zelf 1 fps levert. De werkelijk getoonde snelheid hangt af van bron, instellingen en beschikbare processortijd.

**Aanbevolen startpunt voor een Toon 1:** één substream van 320 × 180 op 1 fps, ingesteld in de camera of de streamserver, en ook 1 fps onder Apps. Twee streams, grotere beelden of andere actieve kaarten kunnen meer belasting geven. Vergroot pas daarna stap voor stap de resolutie of snelheid. Snapshots zijn een alternatief; het minimuminterval daarvan is 2 seconden.

IgorYbema mat de MJPEG-speler op een Toon 1 met een teststream. In rust was ongeveer 66% van de processor vrij:

| Teststream en vermelde spelerinstelling | Getoonde beelden/s | Processor vrij |
| --- | --- | --- |
| 320 × 180, 1 beeld/s | 1,0 | 44% |
| 320 × 180, 2 beelden/s | 1,9 | 22% |
| 320 × 180, 10 beelden/s; speler op 1 fps | 1,3 | 14% |
| 640 × 360, 1 beeld/s | 1,0 | 19% |

Bron: [meting bij PR #55](https://github.com/ToonSoftwareCollective/ReToon-apps/pull/55#issuecomment-8189985798). Dit is een meting van de speler, geen prestatietest van het volledige SnapshotCamera-dashboard op iedere Toon 1. De cijfers zijn geen gegarandeerde framerate of resterende processortijd voor andere camera's. Ze laten vooral zien waarom een kleine, trage bron belangrijk is.

Zonder uitvullen begrenst de app de beeldbreedte op 640 pixels en de MJPEG-hoogte op 360. Een uitgevulde kaart gebruikt het volledige beschikbare kaartoppervlak, ook op bredere kaarten; dat kan meer decodeerwerk kosten. Deze weergavematen begrenzen de inkomende stream niet.

ReToon opent beelden en streams alleen terwijl ze zichtbaar zijn en regelt opnieuw verbinden. De app maakt geen eigen timer die frames blijft ophalen of voor elk frame de kaart opnieuw tekent.

## Beeldformaten en problemen oplossen

SnapshotCamera gebruikt de native beeldweergave van ReToon: baseline/progressive JPEG, PNG, GIF inclusief animatie, en MJPEG. Het moet het echte formaat zijn; een bestandsnaam of Content-Type aanpassen converteert geen beeld.

| Probleem | Controleer |
| --- | --- |
| Geen camera ingesteld | Kies een camera onder Apps, of vul de eigen cameralijst van de kaart in. Schakel een onnodige tweede gedeelde camera uit. |
| Wachten op camera / Controleer camerakeuze | Controleer de HA-systeemkoppeling en of de gekozen entiteit bestaat. Een nog onbekende entiteit wordt gevolgd, zodat het beeld kan verschijnen zodra HA de gegevens levert. |
| Camera niet beschikbaar | Controleer de beschikbaarheid in HA. De app probeert een als onbekend of onbeschikbaar gemelde camera niet als beeld te tonen. |
| Entiteit bestaat maar beeld blijft leeg | Controleer of HA van deze camera een snapshot of MJPEG kan leveren. De app heeft geen betrouwbare laad-/decodeerfoutcallback en schakelt niet automatisch van een mislukte stream naar snapshots terug. |
| Snapshots werken, MJPEG niet | Kies Snapshots voor de betreffende kaart/detailmodus. Niet iedere camera-integratie biedt MJPEG via HA aan. |
| MJPEG hapert of de Toon wordt traag | Verlaag eerst resolutie én fps van de bron; verlaag ook de app-fps, gebruik één camera of kies snapshots. |
| Lege balken rond het beeld | Bij passende weergave kan dat nodig zijn om het hele beeld te tonen. Rand 0 verwijdert de extra app-rand; uitvullen vult de beeldruimte door bij te snijden. |
| Tekst blijft zichtbaar na titel/status uit | Mogelijk zit die tekst al in het camerabeeld. Alleen de camera-instellingen kunnen die overlay verwijderen. |

WebRTC-only camera's worden via deze beeld-API niet ondersteund. De app is ook geen rechtstreekse RTSP- of ONVIF-client; laat Home Assistant een bruikbare camera-entiteit aanbieden.

### Buienradar en andere geanimeerde GIF's

De HA-Buienradarintegratie kan een geanimeerde GIF leveren, soms met een misleidende `image/jpeg`-header. Kies voor zowel kaart als details **Snapshots**. ReToon speelt de GIF zelf af; er is geen MJPEG-stream nodig.

GIF-animatie blijft ook in snapshotmodus bewegen. Het snapshotinterval bepaalt wanneer het bronbestand opnieuw wordt opgehaald, niet hoe snel de GIF afspeelt. De MJPEG-fps-instelling pauzeert of vertraagt een GIF niet. SnapshotCamera heeft geen eigen pauze- of stilstaand-frame-instelling voor GIF's. GIF-ondersteuning bestaat vanaf ReToon 1.59 / API 11 en valt dus binnen de minimumversie van deze app.

## Bijwerken

- Bestaande app- en kaartinstellingen blijven behouden. De nieuwe kaartopties veranderen een bestaande kaart niet automatisch in een stream en verbergen niet vanzelf de teksten.
- Bij twee camera's is de vaste tussenruimte in 1.4.1 4 pixels. De extra beeldrand blijft instelbaar.
- De app wijzigt zelf geen dashboardbestanden en voert geen verborgen migratie uit.

### Alleen voor gebruikers van de oude 1.2.0-testversie

Wie de testversie uit [PR #14](https://github.com/ToonSoftwareCollective/ReToon-apps/pull/14) gebruikte, kan nog oude velden in het dashboard hebben. Maak eerst een backup en wijzig alleen SnapshotCamera-kaarten:

- Met `useCardSettings` uit: verwijder deze schakelaar en de oude kaartvelden `camera1`, `camera2`, `name1`, `name2`, `twoCameras`, `every`, `stream` en `fps`; de kaart volgt dan de gedeelde waarden.
- Met `useCardSettings` aan: zet de gekozen camera's en namen om naar `cardCameras`, en `stream` naar `cardDetailMode` (`mjpeg` of `snapshot`). Verwijder daarna de oude velden en de schakelaar. Laat andere kaartgegevens en posities staan.
- Vergelijk oude kaartintervallen/fps eerst: die snelheid is nu gedeeld onder Apps. Een bewust lege oude camerakeuze moet handmatig worden beoordeeld, omdat een lege nieuwe lijst juist overerving betekent.

Voor gebruikers van de officiële releases zonder deze testvelden is deze handmatige omzetting niet nodig.

## Teststatus

- Eigen test van 1.4.0 op een Toon 2 met ReToon 1.124: losse titel/statusopties, één/twee camera's, veranderende MJPEG-beelden op de kaart, onafhankelijke detailmodus, selectie van de tweede camera, brede uitvulling, ontbrekende camera, bestaande rand-/pasmodus en herhaald wisselen.
- De maintainer heeft 1.4.0 daarnaast op een Toon 2 geprobeerd en de werking van de nieuwe opties bevestigd; zie de gekoppelde PR-reactie.
- 1.4.1: op de eigen Toon 2 met ReToon 1.124 gecontroleerd: twee beelden met 4 pixels tussenruimte, titel/status aan en uit, snapshots en bewegend beeld, één camera en het openen van de tweede camera in details. De oorspronkelijke configuratie is na de test hersteld.
- Een eigen Toon 1 was niet beschikbaar. De afzonderlijke Toon 1-spelermetingen hierboven komen van de maintainer.

## Ontwikkeling en privacy

Eén QuickJS-bestand (`main.js`) met `manifest.json`, deze README en LICENSE. Tile en details lezen het door ReToon samengevoegde `card.settings`. Het manifest staat configureerbare `camera.*`-entiteiten toe; de app gebruikt alleen de gekozen camera's. Er zijn geen aparte HA-services, zelf opgebouwde beeld-URL's of gelezen camera-access-tokens nodig.

De watch-lijst is de ontdubbelde unie van de getekende cameraselecties. Alleen wijzigingen van naam of beschikbaarheid veroorzaken een redraw; native beelden regelen de frames. Omdat de API geen kaart-verwijdercallback heeft, kunnen oude metadata-contexten tot een appinstellingswijziging of herstart gevolgd blijven. Dat start geen beelden voor verwijderde kaarten.

De app maakt geen opnamen of eigen logbestanden. ReToon en HA houden hun eigen cache- en foutafhandeling. Deel geen camerabeelden, ondertekende URL's, apparaatlogs of persoonlijke configuraties in issues of PR's.

GPL-2.0-or-later; zie [LICENSE](LICENSE).

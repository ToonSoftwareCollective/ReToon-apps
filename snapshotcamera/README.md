# SnapshotCamera

Een of twee camera's via de Home Assistant-systeemkoppeling. De kaart toont snapshots of optioneel MJPEG; tik op een camera voor alleen dat beeld in details, met een onafhankelijk instelbare beeldmodus. Een geanimeerde GIF kan ook op de overzichtskaart bewegen, zie Beeldformaten en problemen. Vereist ReToon 1.85 of hoger / app-API 13. Versie 1.3.0 is getest op een Toon 1 met ReToon 1.101; zie hieronder voor de teststatus van 1.4.0.

Sinds 1.2.3 gebruikt het overzicht de kaartkleur van het dashboard en de detailweergave de achtergrondkleur van het scherm. Zo blijven cameranamen en statustekst leesbaar in Dag en Nacht. Bestaande kaart- en appinstellingen blijven behouden.

Sinds 1.3.0 staan de naam en de status op een doorschijnende balk in de achtergrondkleur van het thema over het beeld, dus ook in Dag en Nacht leesbaar. De tegel heeft afgeronde hoeken. Twee instellingen onder Apps bepalen hoe het beeld op de tegel verschijnt:

| Instelling | Werking |
| --- | --- |
| Rand rond het beeld (pixels) | Afstand tussen de kaarrand en het beeld, standaard 0 vanaf 1.4.0. Met 0 reikt het beeld tot de kaarrand. |
| Uitvullen (links en rechts bijsnijden) | Standaard uit: het hele beeld past binnen het oppervlak, met eventueel lege balken. Aan: het beeld wordt rond het midden bijgesneden zodat het het oppervlak volledig vult. |

De combinatie rand 8 en uitvullen uit toont het hele beeld zoals in 1.2.3; voor een volledig gevulde tegel kies je rand 0 met uitvullen aan. De rand geldt ook voor het detailscherm; uitvullen werkt alleen op de tegel, want het detailscherm toont altijd het hele beeld, onder de banner met de appnaam en de Sluiten-knop. Door de hogere API-eis (13) is ReToon 1.85 of hoger nodig.

## Nieuw in 1.4.0

Naar aanleiding van [verzoek #54](https://github.com/ToonSoftwareCollective/ReToon-apps/issues/54): titel/icoon en statusbalk kunnen per kaart uit, en MJPEG is optioneel op de kaart zelf. Bewegend beeld staat standaard uit. Er is geen vaste tussenruimte meer tussen twee camerapanels; de ingestelde beeldrand levert zo nodig de scheiding. Uitvullen gebruikt nu ook op brede kaarten de hele beeldruimte.

Nieuwe standaardinstellingen gebruiken rand 0 en maximaal 2 fps. Eerder opgeslagen rand- en fps-waarden blijven behouden. De naam- en statusbalk blijven standaard zichtbaar, dus een bestaande kaart schakelt niet vanzelf over naar een naamloos beeld of een stream. De minimumversie blijft ReToon 1.85 / API 13.

Voor een rustig, groot beeld: kies rand 0, zet uitvullen aan als bijsnijden gewenst is en schakel titel/status op de kaart uit. De buitenmarges van de dashboardkaart worden door ReToon bepaald. Voor bewegend beeld op een Toon 1: begin met één kleine substream en 1 fps. Twee gelijktijdige streams kunnen het apparaat zwaarder belasten. De app maakt geen eigen beeldtimer; ReToon opent de stream alleen terwijl het beeld zichtbaar is en regelt opnieuw verbinden.

**Teststatus 1.4.0:** getest op een fysieke Toon 2 met ReToon 1.124: titel en status afzonderlijk verbergen, één/twee camera's, MJPEG op de kaart, onafhankelijke detailmodus en selectie van de tweede camera, brede uitvulling, ontbrekende camera en de bestaande rand-/pasmodus. De oorspronkelijke configuratie is na de test hersteld. Een Toon 1 was niet beschikbaar; daarvoor is geen framerate gemeten.

## Instellen

Kies onder **Apps → SnapshotCamera** de standaardcamera's en namen, één/twee beelden, het snapshotinterval en de standaard voor detailvideo. Het interval (2–300 seconden, standaard 5) en de maximale MJPEG-snelheid (1–10 fps, standaard 2 vanaf 1.4.0) zijn gedeeld voor alle kaarten.

Voeg op een pagina een **App**-kaart toe en kies SnapshotCamera. De kaarteditor heeft deze instellingen:

| Instelling | Gedrag |
| --- | --- |
| Camera's van deze kaart | Lege lijst gebruikt de standaardcamera's en namen onder Apps. Voeg één of twee camera's toe voor een onafhankelijke kaart. Elke rij heeft een optionele naam; leeg gebruikt de vriendelijke HA-naam van die eigen camera. |
| Beeld in detailscherm | Kies **Instelling onder Apps volgen**, **Snapshots** of **Bewegend beeld (MJPEG)**. Zo kan één kaart video expliciet uitschakelen terwijl de gedeelde instelling aan staat, of andersom. |
| Cameranaam en icoon op de kaart tonen | Standaard aan. Uit verbergt zowel naam/icoon als de doorschijnende titelbalk. Het detailscherm behoudt de naam. Tekst die de camera zelf in het beeld zet, blijft zichtbaar. |
| Statusbalk op de kaart tonen | Standaard aan. Uit verbergt de snapshotinterval- of MJPEG-balk en de bijbehorende achtergrond. Configuratie- en beschikbaarheidsmeldingen blijven zichtbaar. |
| Beeld op de kaart | **Snapshots** (standaard) of **Bewegend beeld (MJPEG)**. Staat los van de detailmodus. |

Het aantal eigen rijen bepaalt het aantal beelden: één rij geeft één camera, twee rijen geven twee camera's. Er is geen aparte hoofdschakelaar voor kaartinstellingen. Bij een lege lijst erft de kaart de volledige standaardselectie inclusief de bestaande namen. De overzichtskaart gebruikt haar eigen beeldmodus, onafhankelijk van de detailmodus. Sluit details met de standaardknop van ReToon.

Geen apart HA-adres of token nodig: ReToon regelt de serververbinding en authenticatie. Alle persoonlijke publieke defaults zijn leeg. Kaartconfiguraties staan in dashboarddata; zet er geen geheimen in.

## Wijzigingen naar aanleiding van de review

1. **Native kaartinstellingen:** tile en screen lezen rechtstreeks het door ReToon geleverde card.settings. De eigen schakelaar useCardSettings en settingsFor zijn verwijderd.
2. **Geen botsende defaults:** settings bevat de gedeelde velden; cardSettings gebruikt uitsluitend cardCameras (default []) en cardDetailMode (default ""). De schema's hebben geen gedeelde sleutels. Leeg betekent overnemen van de standaard, niet leegmaken van de globale camerakeuze. Dit volgt het lijstpatroon van Sonos/cardPlayers.
3. **Gedeelde snelheid:** interval en fps staan uitsluitend onder Apps. Kaarten hebben eigen camera's/namen/detailmodus, niet elk een aparte beeldsnelheid.
4. **Meerdere kaarten:** klikselectie gebruikt de effectieve cameralijst en detailmodus. De watch-lijst blijft de ontdubbelde unie van de waargenomen camera's. Tekenen van een andere kaart verandert de geselecteerde detailcamera niet.

## Upgrade en eerdere testkaarten

Gebruikers van de officiële 1.1.2-release behouden hun bestaande appinstellingen. Zij hebben nog geen oude kaartvelden uit de eerdere kaartinstellingen-PR en hoeven niets te migreren. De documentatie-update 1.2.2 wijzigt de werking en instellingen van 1.2.1 niet.

Wie de eerdere 1.2.0-testversie uit [PR #14](https://github.com/ToonSoftwareCollective/ReToon-apps/pull/14) gebruikte, moet de opgeslagen kaartinstellingen omzetten voordat de nieuwe versie wordt gebruikt. De oude velden kunnen anders appwaarden blijven overschrijven, ook als het formulier ze niet meer toont. Maak eerst een backup en wijzig uitsluitend SnapshotCamera-kaarten:

- Met oude useCardSettings uit: verwijder useCardSettings en de oude kaartvelden camera1, camera2, name1, name2, twoCameras, every, stream en fps. De kaart volgt weer de gedeelde waarden.
- Met oude useCardSettings aan: zet de daadwerkelijk gekozen camera's en namen om naar cardCameras, en zet stream om naar cardDetailMode (mjpeg of snapshot). Verwijder daarna de negen oude velden. Behoud alle andere kaartgegevens en posities.
- Afwijkende kaartintervallen/fps worden voortaan vervangen door de gedeelde Apps-waarden. Vergelijk ze vóór omzetting; overschrijf de globale waarden niet stilzwijgend. Een bewust lege oude camerakeuze vereist handmatige beoordeling, omdat een lege nieuwe lijst juist overerving betekent.

De app kan zelf geen dashboardbestanden schrijven en voert geen verborgen migratie uit. De eerdere hoofdschakelaar blijft niet als compatibiliteitslaag in de runtime aanwezig.

## Ontwikkelaars

Eén QuickJS-bestand, main.js, plus manifest.json, README.md en LICENSE. De callbacks krijgen het native samengevoegde card.settings en geven dit expliciet door. Een pure camerafunctie kiest de eigen lijst of de gedeelde camera1/name1 en eventueel camera2/name2 uit datzelfde object; er wordt geen tweede configuratiebron beheerd.

Het manifest declareert cameras: ["camera.*"] voor de configureerbare selectie. De app volgt en tekent alleen de gekozen camera's. Snapshots gebruiken el.image met camera en every; kaart en details gebruiken optioneel stream en fps. Geen extra HA-services, URL-constructie, eigen fetch- of tekentimers, tokens of beeld-URL-attributen.

Watch-registratie wordt na tekenen samengevoegd; één kaart schrijft de andere niet uit. Alleen effectieve namen en beschikbaarheid veroorzaken een redraw. Omdat de API geen kaart-verwijdercallback heeft, kunnen metadata-contexten tot appinstellingswijziging of appherstart gevolgd blijven. Dit start geen beelden voor verwijderde kaarten: ReToon beheert alleen zichtbare afbeeldingen en streams.

## Beeldformaten en problemen

ReToon ondersteunt baseline/progressive JPEG en PNG, en MJPEG voor bewegend beeld. Vanaf **ReToon 1.59 / app-API 11** worden ook GIF-afbeeldingen ondersteund, inclusief animatie. Dit is een uitbreiding van ReToons decoder: SnapshotCamera gebruikt dezelfde native `el.image({ camera: ... })`-functie en heeft geen eigen GIF-decoder, URL of extra token nodig.

De algemene minimumversie van de app is sinds 1.3.0 ReToon 1.85 / API 13; oudere versies laden de app niet. GIF-ondersteuning bestaat al sinds ReToon 1.59 / API 11 en is daarmee in elke versie van deze app beschikbaar. Alleen een extensie of Content-Type aanpassen converteert geen beeld.

**Buienradar:** de Home Assistant-integratie levert een geanimeerde GIF, soms met de misleidende HTTP-header `image/jpeg`. Met ReToon 1.59 of hoger hoeft die niet meer vooraf te worden geconverteerd. Selecteer de radar als gewone camera en kies voor de kaart en het detailscherm **Snapshots**: ReToon kan de GIF zelf afspelen, zonder er een MJPEG-stream van te maken.

**GIF-animatie is geen MJPEG.** De detailvideo-instelling bepaalt of SnapshotCamera een MJPEG-stream aanvraagt. Zij zet animatie in een GIF niet uit: een bewegende GIF kan dus ook op de overzichtskaart bewegen wanneer die snapshotverzoeken gebruikt. Het snapshotinterval bepaalt het opnieuw ophalen van het bronbestand; de app biedt geen eigen pauze- of stilstaand-frame-instelling voor GIF. De gedeelde fps-instelling wordt alleen bij een MJPEG-verzoek meegegeven, op de kaart én in details.

De [release-opmerkingen van 1.59](https://github.com/ToonSoftwareCollective/ReToon-images/releases/tag/1.59) noemen de GIF-ondersteuning expliciet, inclusief Buienradar in SnapshotCamera. Deze documentatie-update voegt zelf geen beeldformaatondersteuning toe.

WebRTC-only camera's worden via deze API niet ondersteund. Er is geen rechtstreekse RTSP-/ONVIF-client. Zonder uitvullen begrenst de app de beeldbreedte op 640 pixels en de MJPEG-hoogte op 360. Een uitgevulde kaart gebruikt het volledige beschikbare kaartoppervlak, ook op bredere kaarten; dat kan meer decodeerwerk kosten. Dit begrenst niet de inkomende streamresolutie of bandbreedte: kies daarvoor een kleinere substream in Home Assistant. De fps is een bovengrens voor decoderen, geen garantie. Verlaag fps of kies snapshots bij haperingen.

Bij een leeg beeld: controleer HA-systeemkoppeling, camerakeuze en het echte beeldformaat. De image-API geeft geen betrouwbare laad-/foutcallback aan de app; er is daarom geen automatische stream-terugval of bevestiging van decodering op het scherm.

De app maakt zelf geen opnamen of logbestanden. ReToon en Home Assistant houden hun eigen netwerk-/cache-/foutafhandeling. Deel geen camerabeelden, ondertekende URL's, apparaatlogs of persoonlijke instellingen bij publicatie.

## Licentie

GPL-2.0-or-later; zie LICENSE.

Een ontbrekende camera-entiteit krijgt een aparte melding om de camerakeuze te controleren. Tijdens het verbinden wacht de kaart op de entiteitsgegevens; zodra die beschikbaar zijn verschijnt het beeld automatisch.

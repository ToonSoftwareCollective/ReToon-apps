# Pakketten

Shows the parcels from PostNL, DHL, DPD, PDN Express, Dragonfly, GLS and
Amazon that are on their way, with the delivery window, and gives a message
on the Toon when something changes. The app and its settings are in Dutch.

- **Card**: the parcels under way, with sender and expected time.
- **Full screen** (tap the card): all parcels, and those already delivered.
- **Messages**: the courier is on the way, a parcel is delivered, ready for
  pickup, or has a problem; optionally also for a new parcel. No sound
  between 22:00 and 7:00.

## Setup

1. In Home Assistant, install the integrations for the carriers you use from
   the Marketplace (HACS) and restart:
   - [PostNL](https://github.com/ha-parcel-integrations/ha-postnl)
   - [DHL NL](https://github.com/ha-parcel-integrations/ha-dhl-nl)
     (not "DHL", which is a different integration)
   - [DPD](https://github.com/ha-parcel-integrations/ha-dpd)
   - [PDN Express](https://github.com/ha-parcel-integrations/ha-pdn-express)
   - [Dragonfly](https://github.com/ha-parcel-integrations/ha-dragonfly)
   - [GLS](https://github.com/ha-parcel-integrations/ha-gls)
   - [Amazon](https://github.com/ha-parcel-integrations/ha-amazon)
2. Add them under Settings, Devices & services, and log in or enter your
   tracking details.
3. Install the app on the Toon and add an **App** card with Pakketten.

The app finds the sensors by their standard names, except for GLS: its names
contain your postcode, so pick the two GLS sensors under Apps in the web
interface yourself. Do the same for another carrier when its parcels do not
show up, for example because you renamed its sensors.

## Good to know

- The integrations check the carriers now and then (PostNL and DHL every 15
  to 45 minutes, hardly at night), so a message can come a
  little later than in the carrier's app.
- After a restart of the screen the app first remembers what is there; it
  only reports changes after that.
- The app itself connects to nothing but Home Assistant and holds no
  account details.
- The integrations are unofficial and not affiliated with the carriers.

Needs ReToon 1.40 or later (API level 9).

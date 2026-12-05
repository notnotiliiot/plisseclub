# Productafspraken

Werknaam voor de repository: Wardrobe. Plissé Club is een naamvoorstel.

## Gewenste ervaring

Snel foto's toevoegen, door de kast filteren en in onafhankelijke rijen door tops, onderstukken en schoenen swipen. Outfits bewaren en plannen. Een visueel hangrek met favorieten samenstellen. Outfits en rekjes gericht delen. Voor reizen daglooks, een categorieoverzicht en een afvinkbare paklijst voorzien. Wishlist met latere prijsdalingsmeldingen en vergelijking van dezelfde variant bij winkels. Zoeken naar soortgelijke artikelen start op verzoek van de gebruiker.

## Bevestigd door de producteigenaar

| ID | Afspraak |
|---|---|
| BR-01 | Eén kledingstuk kan in meerdere outfits en tegelijk op het favoriete rek hangen. |
| BR-02 | Bewaren en plannen zijn afzonderlijke acties. Dezelfde outfit kan op meerdere dagen staan. |
| BR-03 | Eén dag kan meerdere outfits bevatten. |
| BR-04 | Verwijderen uit een outfit of rek behoudt het kledingstuk in de kast. |
| BR-05 | Een eigen kledingstuk dat in meerdere reisoutfits zit, komt één keer op de paklijst. Elke paklijstregel heeft per reis één vinkje voor de volledige hoeveelheid. Als een aangevinkt kledingstuk uit alle reisoutfits verdwijnt, blijft het onder ‘Niet meer nodig’ staan totdat de gebruiker bevestigt dat het uit de valies is gehaald. Een uitgevinkt kledingstuk verdwijnt direct zonder herinnering. Bij losse benodigdheden kan de gebruiker een hoeveelheid opgeven. |
| BR-06 | De gebruiker voegt een wishlistitem toe via de URL van de productpagina en kan de voorgestelde productfoto gebruiken of zelf een foto kiezen. De oorspronkelijke productlink blijft bij het item bewaard. Een wishlistitem wordt eigen kleding zodra de gebruiker de aankoop bevestigt. |
| BR-07 | De eigenaar deelt per outfit of rekje. Alleen de eigenaar mag de inhoud aanpassen en de toegang intrekken. |
| BR-08 | Bij het opslaan van een gewijzigde bewaarde outfit vraagt een popup of de gebruiker de bestaande outfit wil bijwerken of als nieuwe outfit wil opslaan. |
| BR-09 | Een geplande outfit verwijst via de ID naar de bewaarde outfit. Bij het bekijken van een dag toont de kalender de laatste opgeslagen samenstelling. |
| BR-10 | De combinatie van kalenderdatum en `SavedOutfit`-ID is uniek. Opnieuw plannen maakt geen tweede planning; verplaatsen controleert de bronplanning en maakt geen duplicaat op de doeldatum. |
| BR-11 | Een reisplanning verwijst via de ID naar de bewaarde outfit. Bij het uitlezen van een reisdag toont de reisplanning de laatste opgeslagen samenstelling. |

## Voorbeelden bij BR-08

Eva vervangt de sneakers door laarzen in haar bewaarde outfit Vrijdag.
- Bestaande bijwerken: Vrijdag behoudt haar identiteit en bevat nu de laarzen.
- Als nieuwe bewaren: de nieuwe outfit krijgt een eigen identiteit. Vrijdag bevat nog de sneakers.
- Voorgestelde UX bij sluiten van de popup: geen schrijfactie. Of de lokale bewerking zichtbaar blijft, is nog te kiezen.

## Open productvragen

Wat ziet een ontvanger van een eerder gedeelde outfit? Hoe wordt de paklijst bijgewerkt als de gebruiker al begon af te vinken? Behandel de popupkeuze en deze gevolgen als aparte beslissingen. Voor de gewone kalender is vastgelegd in BR-09 en voor reisplanning in BR-11 dat bestaande geplande verwijzingen bij het bekijken de laatste opgeslagen samenstelling tonen.

## Implementatiestatus bij de start

Alleen het samenvoegen van eigen kledingstukken over reisoutfits heen uit BR-05 heeft uitvoerbare code. Losse hoeveelheden, reisopslag en checklist volgen in eigen stories. Overige regels zijn productafspraken. De frontend komt na het domein.

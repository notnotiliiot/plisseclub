# Domeintaal — Plissé Club

Dit is een bespreekbaar modelvoorstel op basis van `docs/product.md`. Engelse codenamen zijn voorstellen voor het domeinmodel; ze zijn nog geen implementatiecontract.

## Begrippen

| Nederlandse domeinterm | Voorgestelde Engelse codenaam | Korte definitie | Herkenbaar voorbeeld |
|---|---|---|---|
| Kledingstuk | `Garment` | Eén fysiek bezitbaar item in de kast, met een eigen identiteit. Twee visueel identieke items zijn dus twee kledingstukken. | Mijn twee identieke witte T-shirts zijn twee afzonderlijke `Garment`-objecten. |
| Kledingcategorie | `GarmentCategory` | De functionele soort waarin een kledingstuk wordt ingedeeld, zodat de kast en outfitkeuzes kunnen filteren. | `Top`, `Bottom` en `Shoes`; een T-shirt valt onder `Top`. |
| Bewaarde outfit | `SavedOutfit` | Een outfitcompositie die de gebruiker één keer als herbruikbare outfit bewaart. De outfit heeft een eigen identiteit en verwijst naar kledingstukken. | `Vrijdag` bevat een wit T-shirt, jeans en sneakers. |
| Geplande outfit | `PlannedOutfit` | Een outfit die voor een specifieke dag is gepland. Zij kan rechtstreeks uit kledingstukken worden samengesteld of verwijzen naar een bewaarde outfit; bewaren en plannen zijn afzonderlijke acties volgens BR-02. | `Vrijdag` staat gepland op maandag en dinsdag, of ik plan voor woensdag rechtstreeks een T-shirt, rok en laarzen. |
| Favorietenrekje | `FavoriteRack` | Een door de gebruiker samengesteld visueel rek met favoriete kledingstukken. Het rek bevat geen outfits en creëert geen nieuwe kledingstukken. BR-01 staat toe dat één kledingstuk tegelijk op meerdere outfits en het rek staat. | Mijn favoriete witte T-shirt hangt op het favorietenrek en zit ook in `Vrijdag`. |
| Wishlistitem | `WishlistItem` | Een gewenst artikel dat nog geen eigen kledingstuk in de kast is. Het bewaart de oorspronkelijke productlink en de door de gebruiker gekozen afbeeldingsreferentie; na bevestigde aankoop wordt het volgens BR-06 eigen kleding. | Een opgeslagen groene jas met `https://shop.example/green-jacket` en een geaccepteerde webshopfoto of eigen uploadreferentie. |
| Reis | `Trip` | Een afgebakende reis waarvoor de gebruiker daglooks en benodigdheden samenstelt. | `Weekend Antwerpen`, van vrijdag tot zondag. |
| Reisoutfit | `TripOutfit` | De outfitkeuze voor een specifieke reisdag binnen een reis. Zij gebruikt kledingstukken en kan dezelfde kledingstukken bevatten als andere reisoutfits. | De vrijdaglook van `Weekend Antwerpen` gebruikt mijn witte T-shirt. |
| Paklijst | `PackingList` | Een lijst waarin de applicatie benodigde kledingstukken uit reisoutfits afleidt en samenvoegt, plus losse benodigdheden die de gebruiker toevoegt. De gebruiker vinkt de regels zelf af. Een aangevinkt kledingstuk dat niet meer nodig is blijft tijdelijk zichtbaar onder `noLongerNeeded`. | Een T-shirt in drie reisoutfits wordt één voorgestelde regel; na vervangen uit alle outfits staat een eerder ingepakt T-shirt onder ‘Niet meer nodig’ totdat ik het uit de valies haal. |
| Paklijstregel | `PackingListLine` | Een door de applicatie afgeleide of door de gebruiker toegevoegde afvinkbare regel voor een kledingstuk of losse benodigdheid. De regel heeft per reis één vinkje voor de volledige hoeveelheid; de hoeveelheid blijft behouden bij aanvinken en uitvinken. | `Wit T-shirt — 1 — niet ingepakt` wordt door de reis afgeleid; `Sokken — hoeveelheid 3 — ingepakt` voeg ik zelf toe en vink ik als één volledige regel af. |

**BR-04-verwijdervoorbeeld:** als ik het witte T-shirt uit `Vrijdag` of van het favorietenrekje verwijder, verdwijnt het alleen uit die outfit of dat rekje. Het kledingstuk blijft in mijn kast beschikbaar.

## Identiteit en gebruik

### 1. Twee identieke T-shirts en drie reisdagen

**Begintoestand:** ik bezit twee fysiek verschillende, maar identieke witte T-shirts. Ze hebben elk een eigen `Garment`-identiteit, bijvoorbeeld `white-tshirt-1` en `white-tshirt-2`. Dat is nodig om bezit, gebruik, verwijderen en eventueel wassen of beschikbaarheid niet ten onrechte aan één abstracte soort te koppelen.

**Actie:** ik gebruik één van de twee T-shirts in de reisoutfits van drie reisdagen.

**Observeerbare uitkomst — hetzelfde stuk drie keer:** dezelfde `Garment`-identiteit wordt drie keer gebruikt. De paklijst bevat dat kledingstuk één keer, niet drie keer, volgens BR-05. Het andere identieke T-shirt blijft een afzonderlijk kledingstuk en verschijnt niet automatisch op de paklijst.

**Observeerbare uitkomst — beide fysieke stukken nodig:** als ik beide T-shirts nodig heb, worden beide `Garment`-identiteiten in de reis gebruikt. De paklijst moet dan twee kledingstukken voorstellen, ook al hebben ze dezelfde naam, kleur en categorie. Een naïeve implementatie die op naam of kleur groepeert zou de twee bezittingen ten onrechte tot één regel samenvoegen.

### 2. `Vrijdag` bewaren en twee dagen plannen

**Begintoestand:** ik maak een combinatie van kledingstukken en sla die op als `SavedOutfit` met de naam `Vrijdag`.

**Actie:** ik plan `Vrijdag` op twee verschillende dagen.

**Observeerbare uitkomst:** er bestaat één bewaarde outfit met één identiteit en twee afzonderlijke `PlannedOutfit`-toepassingen, één per dag. Elke planning verwijst via de `SavedOutfit`-ID naar `Vrijdag`; bij het bekijken van een dag toont de kalender de laatste opgeslagen samenstelling. De combinatie van datum en outfit-ID is uniek: opnieuw plannen op dezelfde datum maakt geen tweede planning. Dit volgt BR-02, BR-09 en BR-10; BR-03 staat bovendien toe dat één dag meerdere verschillende outfits bevat.

### 3. Sneakers vervangen door laarzen

**Begintoestand:** `Vrijdag` bevat sneakers. Ik maak lokaal een gewijzigde versie waarin de sneakers door laarzen zijn vervangen.

**Actie:** bij het opslaan kies ik in de popup uit BR-08 één van de twee expliciete acties.

**Observeerbare uitkomst bij bijwerken:** `Vrijdag` behoudt dezelfde `SavedOutfit`-identiteit, maar de inhoud bevat nu de laarzen. Bestaande gewone kalenderplanningen en reisplanningen verwijzen naar diezelfde ID en tonen daarom bij uitlezen de laarzen, volgens BR-09 en BR-11.

**Observeerbare uitkomst bij nieuw bewaren:** de nieuwe outfit krijgt een eigen `SavedOutfit`-identiteit en bevat de laarzen. `Vrijdag` blijft dezelfde outfit met de sneakers. De bestaande planning van `Vrijdag` verwijst niet daardoor automatisch naar de nieuwe outfit.

Een naïeve implementatie zou de lokale wijziging direct overschrijven voordat de gebruiker de popupkeuze maakt. Dat maakt “als nieuwe outfit bewaren” of sluiten zonder schrijfactie onbetrouwbaar. De UI vraagt de keuze; de applicatie voert daarna óf een update óf een creatie uit.

## Verantwoordelijkheden en consistentie

- **Gebruiker en UI:** tonen de lokale outfitbewerking en vragen bij BR-08 expliciet om `bijwerken` of `als nieuw bewaren`. UX-voorstel: sluiten van de popup voert geen schrijfactie uit; of de lokale bewerking daarna zichtbaar blijft, is nog open.
- **Applicatie:** voert de gekozen update of creatie uit en bewaakt dat nieuw bewaren een nieuwe outfitidentiteit oplevert.
- **Outfitmodel:** bewaakt de identiteit en samenstelling van een `SavedOutfit`.
- **Planningmodel:** bewaakt dagtoepassingen en de koppeling met een bewaarde outfit; de gevolgen van latere outfitupdates zijn nog niet bevestigd.
- **Paklijstberekening:** kan als afgeleide berekening worden gemodelleerd: verzamel de gebruikte kledingstukidentiteiten uit alle `TripOutfit`-objecten en maak per identiteit één voorgestelde `PackingListLine`. De applicatie leidt dus benodigde regels af; de gebruiker voegt losse benodigdheden of hoeveelheden toe en vinkt per reis de volledige regel af. De vinkstatus hoort bij de paklijst van die reis, niet bij het kledingstuk zelf.
- **Eigenaarschap en delen:** volgens BR-07 deelt de eigenaar per outfit of favorietenrekje. Alleen de eigenaar mag de inhoud van het gedeelde object aanpassen en de toegang tot dat object intrekken. BR-07 bepaalt niet wie een paklijst of reis mag aanpassen, en bepaalt ook niet hoe een ontvanger versies van een eerder gedeelde outfit ziet.

## Open beslissingen

1. Wat ziet een ontvanger van een eerder gedeelde outfit na een update: de actuele outfit of de eerder gedeelde versie? (BR-07 maakt eigenaarschap relevant, maar bepaalt deze versiebetekenis nog niet.)
2. Hoe wordt een paklijst bijgewerkt nadat de gebruiker al regels heeft afgevinkt en een onderliggende reisoutfit verandert? **Beslist:** een nog gebruikte regel blijft aangevinkt; een niet meer gebruikte aangevinkte kledingregel komt onder ‘Niet meer nodig’ en verdwijnt na bevestiging dat zij uit de valies is gehaald. Een uitgevinkte regel verdwijnt zonder herinnering.
3. Hoe geeft de gebruiker aan dat een extra reservestuk nodig is naast het kledingstuk dat al uit de reisoutfits is afgeleid, bijvoorbeeld een tweede identiek wit T-shirt?
4. Blijft een lokale outfitbewerking zichtbaar wanneer de gebruiker de BR-08-popup sluit zonder te schrijven? Het voorstel in dit document is dat sluiten geen schrijfactie uitvoert; de zichtbaarheid van de lokale bewerking blijft nog te kiezen.

Deze termen en beslissingen moeten door de producteigenaar worden beoordeeld voordat ze als commitbare domeintaal gelden.

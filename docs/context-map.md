# Eerste DDD-contextmap — Plissé Club

Dit is een eerste modelvoorstel op basis van `docs/product.md` en `docs/domeintaal.md`. De bounded contexts zijn kandidaatgrenzen voor verantwoordelijkheden, niet voor technische services, databases of TypeScript-klassen.

## Actor, object en actie

De gebruiker bezit kledingstukken, stelt outfits samen, bewaart of plant die, maakt reizen met reisoutfits en pakt de benodigde spullen in. De applicatie bewaakt per context de bijbehorende regels; de gebruiker kiest expliciet wanneer een outfit wordt bijgewerkt of als nieuwe outfit wordt opgeslagen en vinkt paklijstregels af.

## Kandidaat-bounded-contexts

### Contexten en hun beslissingen

| Kandidaat-context | Beslissingen die deze context neemt | Bevestigde productregels |
|---|---|---|
| **Kledingkast** (`Wardrobe`) | Wat één fysiek kledingstuk is, welke categorie het heeft en of het in de kast bestaat. Verwijderen uit een gebruikscontext verwijdert het bezit niet. | BR-04: verwijderen uit een outfit of rek behoudt het kledingstuk in de kast. BR-06: een gekocht wishlistitem wordt eigen kleding. |
| **Outfit** (`Outfits`) | Welke kledingstukken samen een bewaarde outfit vormen en of een wijziging de bestaande outfit bijwerkt of een nieuwe identiteit maakt. | BR-01: een kledingstuk mag in meerdere outfits zitten. BR-08: de gebruiker kiest bij opslaan tussen bijwerken en als nieuw bewaren. |
| **Planning** (`Planning`) | Welke geplande outfits op welke dagen staan. Een geplande outfit kan zelfstandig uit kledingstukken zijn samengesteld of een bewaarde outfit gebruiken. | BR-02: bewaren en plannen zijn afzonderlijke acties; dezelfde outfit kan op meerdere dagen staan. BR-03: één dag kan meerdere outfits bevatten. |
| **Favorietenrekje** (`FavoriteRack`) | Welke kledingstukken op het visuele favorietenrekje hangen en welke eigenaar de inhoud beheert. Het rekje bevat geen outfitcomposities. | BR-01: één kledingstuk kan tegelijk in outfits en op het rek hangen. BR-04: verwijderen van het rek behoudt het kledingstuk in de kast. BR-07: de eigenaar deelt en beheert het rekje. |
| **Reis en inpakken** (`Travel`) | Welke reisdagen en reisoutfits bij een reis horen, welke kledingstukken voor die reis nodig zijn en welke paklijstregels zijn afgevinkt. De reis berekent kledingstukregels over haar eigen reisoutfits heen. | BR-03: een dag kan meerdere outfits bevatten. BR-05: een kledingstuk in meerdere reisoutfits komt één keer op de paklijst; voor losse benodigdheden kan een hoeveelheid worden opgegeven. |
| **Wishlist** (`Wishlist`) | Welke nog niet-bezitte winkelitems gewenst zijn, welke oorspronkelijke productlink en afbeeldingsreferentie zij bewaren en wanneer een aankoopbevestiging de overgang naar eigen kleding veroorzaakt. | BR-06: een wishlistitem wordt eigen kleding na bevestigde aankoop. |
| **Delen** (`Sharing`) | Welke eigenaar een outfit of favorietenrekje deelt, wie toegang heeft en wanneer toegang wordt ingetrokken. Deze context wijzigt niet zelfstandig de inhoud. | BR-07: delen gebeurt per outfit of rekje; alleen de eigenaar mag de inhoud aanpassen en toegang intrekken. |
| **Prijsopvolging** (`PriceTracking`) — toekomstig | Welke wishlistvariant bij welke winkel gevolgd wordt en wanneer een prijsdaling gemeld zou worden. Deze context is toekomstig en bezit geen kledingstuk. | De gewenste ervaring noemt prijsdalingsmeldingen en vergelijking van dezelfde variant; hiervoor is nog geen afzonderlijke bevestigde BR vastgelegd. |

## Waarom deze grenzen?

### Favorietenrekje en kleerkast: verwant, maar niet hetzelfde

De **Kledingkast** is de bron van bezit: zij geeft ieder fysiek kledingstuk een eigen identiteit en houdt het beschikbaar nadat het uit een outfit of rek is verwijderd. Het **Favorietenrekje** is een selectie van die kledingstukken voor snelle visuele toegang. Daarom delen ze informatie over kledingstukidentiteiten, maar beslissen ze iets anders:

- de kast beslist *wat ik bezit*;
- het rekje beslist *wat ik als favoriet toon*;
- verwijderen uit het rekje verandert het bezit niet (BR-04);
- hetzelfde kledingstuk kan ook in meerdere outfits zitten en tegelijk op het rek hangen (BR-01).

Een naïeve samenvoeging zou “niet meer op het rek” kunnen verwarren met “niet meer in de kast”. De eigen verantwoordelijkheid van het rekje voorkomt die fout. Het rekje bevat volgens dit voorstel alleen kledingstukken, geen bewaarde of geplande outfits.

### Outfit bewaren tegenover outfit plannen

**Outfit** beheert een herbruikbare compositie met een eigen identiteit. **Planning** beheert een gebruik van een outfit op een dag. Bewaren is dus een levenscyclusbeslissing voor een compositie; plannen is een plaatsingsbeslissing voor een dag. BR-02 maakt deze acties expliciet afzonderlijk.

Een planning hoeft volgens het huidige domeintaalvoorstel niet eerst een `SavedOutfit` te hebben: de gebruiker kan rechtstreeks kledingstukken voor een dag kiezen. Als de planning naar een bewaarde outfit verwijst, gebruikt zij de outfitinformatie; zij wordt daardoor nog geen tweede bewaarde outfit. Dit onderscheid voorkomt dat twee dagen automatisch twee outfitkopieën maken.

De popup van BR-08 hoort bij opslaan in **Outfit**, niet bij het plaatsen op een dag in **Planning**. Of een update van een bewaarde outfit bestaande planningen of reislooks volgt, is open.

### Wat beheert een reis zelf?

**Reis en inpakken** beheert de reisperiode, dagen, reisoutfits, losse benodigdheden en de afvinkstatus van de paklijst. De reis heeft geen eigendom over de kledingstukken: zij gebruikt identiteiten uit **Kledingkast** en eventueel compositie-informatie uit **Outfit** of **Planning**.

De reis leidt uit haar eigen reisoutfits af welke kledingstukken nodig zijn. Dezelfde fysieke jeans in twee reisoutfits levert één kledingstukregel op volgens BR-05. De gebruiker beslist vervolgens zelf of die regel is ingepakt. Een wijziging in een outfit buiten de reis mag niet stilzwijgend als wijziging van de reis worden aangenomen; de gevolgen voor bestaande reislooks en al afgevinkte paklijsten zijn open.

## Contextmap

```mermaid
flowchart LR
	W["Kledingkast<br/>Wardrobe"]
	O["Outfit<br/>Outfits"]
	P["Planning"]
	F["Favorietenrekje<br/>FavoriteRack"]
	T["Reis en inpakken<br/>Travel"]
	L["Wishlist"]
	S["Delen<br/>Sharing"]
	PT["Prijsopvolging<br/>PriceTracking"]

	W -->|"kledingstukidentiteit, categorie, bezit"| O
	W -->|"kledingstukidentiteit"| F
	W -->|"kledingstukidentiteit, beschikbaar bezit"| T
	O -->|"bewaarde outfitidentiteit en samenstelling"| P
	O -->|"outfitsamenstelling voor gekozen reislook"| T
	P -->|"geplande dagoutfit voor reisdag, indien gebruikt"| T
	L -->|"wishlistitem, winkelvariant, aankoopbevestiging"| W
	L -->|"te volgen winkelvariant"| PT
	O -->|"deelbaar outfitobject en eigenaar"| S
	F -->|"deelbaar rekje en eigenaar"| S
```

### Pijlbetekenis

Een pijl betekent: de context aan de linkerkant levert informatie die de context aan de rechterkant nodig heeft om haar eigen beslissing te nemen. De pijl betekent geen eigendomsoverdracht en geen automatische synchronisatie van alle wijzigingen.

- **Kledingkast → Outfit:** Outfit gebruikt fysieke kledingstukidentiteiten en categorieën om een samenstelling te maken; de kast blijft eigenaar van het bezit.
- **Kledingkast → Favorietenrekje:** het rekje gebruikt kledingstukidentiteiten om een selectie te tonen.
- **Kledingkast → Reis en inpakken:** de reis gebruikt identiteit en bezit om reisoutfits en paklijstregels te onderscheiden; identieke kledingstukken blijven verschillend.
- **Outfit → Planning:** Planning gebruikt de identiteit en samenstelling van een bewaarde outfit wanneer de gebruiker die plant.
- **Outfit → Reis en inpakken:** een reis kan een bewaarde outfitsamenstelling gebruiken als reislook; de reis beslist zelf hoe zij die in haar reiscontext toepast.
- **Planning → Reis en inpakken:** de reis kan een geplande dagoutfit gebruiken wanneer die deel wordt van de reis; dit is geen verplichting dat elke geplande outfit een reisoutfit wordt.
- **Wishlist → Kledingkast:** een bevestigde aankoop levert de informatie waarmee de kast een eigen kledingstuk kan registreren (BR-06). Het bewaren van een wishlistitem wijzigt de kast nog niet.
- **Wishlist → Prijsopvolging:** prijsopvolging gebruikt de gewenste winkelvariant, niet het fysieke bezit.
- **Outfit/Favorietenrekje → Delen:** delen gebruikt het deelbare object en de eigenaar; Delen krijgt niet daardoor de bevoegdheid om de inhoud te wijzigen (BR-07).

## Scenario: dezelfde jeans, afvinken en daarna wijzigen

### Normaal scenario

| Stap | Actie en observeerbare uitkomst | Verantwoordelijke context |
|---|---|---|
| 1. Reisoutfits maken | De gebruiker kiest dezelfde fysieke jeans in reisoutfit A en reisoutfit B. Beide reisoutfits verwijzen naar dezelfde `Garment`-identiteit. | **Reis en inpakken** legt de reisoutfits vast; **Kledingkast** levert de identiteit. |
| 2. Paklijst afleiden | De applicatie verzamelt de kledingstukidentiteiten uit alle reisoutfits en maakt voor de jeans één voorgestelde paklijstregel. | **Reis en inpakken** berekent; **Kledingkast** blijft bron van de kledingstukidentiteit. Dit volgt BR-05. |
| 3. Inpakken | De gebruiker stopt de jeans in de valies en vinkt de jeansregel af. | De gebruiker voert de handeling uit; **Reis en inpakken** bewaart de afvinkstatus. |
| 4. Eén outfit wijzigen | De gebruiker wijzigt outfit A, bijvoorbeeld door de jeans uit outfit A te verwijderen of door een ander onderstuk te kiezen. | **Reis en inpakken** beheert de reisoutfit als die direct bij de reis hoort. **Outfit** is verantwoordelijk als het om een bewaarde outfit gaat. BR-04 betekent dat verwijderen het kledingstuk in de kast behoudt. |
| 5. Gevolg tonen | De applicatie zou de afgeleide paklijst opnieuw kunnen berekenen; de status van de eerder afgevinkte jeansregel kan daardoor veranderen of behouden blijven. | **Reis en inpakken** bepaalt de afleiding en toont de status, maar de precieze productregel is open. |

### Waar een naïeve implementatie fout gaat

Als de paklijst alleen een tekstregel “jeans” opslaat, kan zij niet onderscheiden dat twee reisoutfits naar dezelfde fysieke jeans verwijzen. Dan ontstaan ten onrechte twee regels. Als zij daarna de outfitwijziging automatisch als verwijdering van het kledingstuk interpreteert, kan zij bovendien een kledingstuk uit de kast laten verdwijnen of een al afgevinkte regel stilzwijgend verliezen. De contexten moeten daarom kledingstukidentiteit, reisgebruik en afvinkstatus onderscheiden.

## Open productvragen

1. Als een bewaarde outfit wordt bijgewerkt, volgen bestaande dagplanningen en reisoutfits de nieuwe samenstelling, of behouden zij een snapshot?
2. Als één reisoutfit wijzigt nadat een gedeeld kledingstuk is afgevinkt, wordt de paklijstregel verwijderd, behouden, opnieuw voorgesteld of als wijziging gemarkeerd? Dit is de kernonzekerheid in het scenario.
3. Kan de gebruiker in een reis expliciet een extra reservestuk toevoegen naast de uit reisoutfits afgeleide kledingstukken, en wordt dat een aparte paklijstregel?
4. Wat ziet een ontvanger van een eerder gedeelde outfit of rekje na een update: de actuele inhoud of een eerdere versie?
5. Welke bevoegdheden heeft een ontvanger op een reis en paklijst? BR-07 bevestigt alleen de reikwijdte van delen per outfit of rekje.
6. Welke precieze prijsdaling, variantidentiteit en meldingslevenscyclus horen bij toekomstige prijsopvolging?

Deze contextmap is een voorstel ter beoordeling; zij legt nog geen technische architectuur of implementatie vast.

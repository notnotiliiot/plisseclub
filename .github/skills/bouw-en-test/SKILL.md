---
name: bouw-en-test
description: Implementeer één bevestigde regel en voer regressietests, typecontrole en de volledige suite uit. Gebruik bij een implementatie, bugfix of testopdracht.
---

1. Lees de scope en zoek bestaande tests en aanroepplaatsen. Draai npm ci als de dependencies ontbreken. Voer npm run check uit als nulmeting en benoem een bestaande fout apart.
2. Kies een waarneembaar voorbeeld dat de nieuwe regel onderscheidt van het oude gedrag. Schrijf de kleinste test en draai deze gericht, bijvoorbeeld node --test tests/packing-list.test.mjs. Controleer dat de mislukking de bedoelde gedragsafwijking aantoont. Als het gedrag al correct is, meld dat en controleer de regressiewaarde van de test.
3. Implementeer de kleinste samenhangende wijziging via het normale aanroeppad. Domeinregels horen in TypeScript. Voeg een adaptertest toe zodra de story werkelijk opslag of een externe dienst gebruikt. Test autorisatie via de applicatiegrens bij delen of bewerken.
4. Draai dezelfde test opnieuw, daarna npm run check. Controleer dat nieuwe tests door npm test ontdekt worden. Kies concrete orakels: bij als-nieuw controleer je de nieuwe identiteit én de inhoud van het origineel. Bij paklijsten test je fysieke identiteit met twee op elkaar lijkende stukken.
5. Bekijk de uiteindelijke diff op wijzigingen buiten de story, kwetsbare aannames en verzwakte assertions. Rapporteer aantallen, failures en overgeslagen tests apart. Als een check niet liep, vermeld commando en oorzaak. Volg commit-uitleg. Maak geen commit uit eigen beweging.

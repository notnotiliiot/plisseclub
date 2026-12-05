---
name: modelleer-regel
description: Vertaal een scopevraag of Azure Boards-story naar een bespreekbaar DDD-voorstel met voorbeelden, verantwoordelijkheden en open beslissingen.
---

Lees de aangehaalde BR in docs/product.md en noteer de actor, het object en de actie in de woorden van de gebruiker. Schrijf één normaal scenario en één scenario waarin een naïeve implementatie fout zou gaan. Geef per scenario de begintoestand, actie en observeerbare uitkomst.

Bepaal welke gegevens samen consistent moeten veranderen. Stel alleen een aggregate voor wanneer identiteit, levenscyclus of een regel over meerdere wijzigingen dat motiveert. Voor een afgeleide paklijst kan een pure berekening volstaan. Laat zien wie een regel bewaakt en welke gegevens die nodig heeft. Markeer ontwerpen als voorstel en citeer de BR voor bevestigde regels.

Lever een kort modelvoorstel, voorbeelden voor acceptatietests en maximaal de open vragen die deze story blokkeren. Bij een modelleervraag blijven broncode en bestanden ongemoeid tenzij de gebruiker vraagt het voorstel op te slaan.

Voorbeeld: bij “bewaar deze gewijzigde outfit als nieuw” krijgt de kopie een nieuwe identiteit. De eerdere outfit blijft bruikbaar. De invloed van een update op een bestaande reisplanning staat open; onderscheid beide scenario's.

---
name: commit-uitleg
description: Geef Ilise op verzoek na één stap of voor een commit een korte Nederlandstalige uitleg van de wijziging, redenen, bewijs en resterende beslissingen.
---

Bepaal eerst wat beoordeeld wordt. Voor één stap gebruik je de gevraagde regel en betrokken bestanden. Voor een commit controleer je git status --short, git diff en git diff --cached. Lees relevante nieuwe, untracked bron- en testbestanden ook afzonderlijk. Benoem staged, unstaged en nieuw wanneer het onderscheid het advies beïnvloedt. Bij een lege diff meld je dat er niets te beoordelen is.

Lees de betrokken BR, gewijzigde code, tests en aanroepplaatsen. Controleer elke feitelijke ontwerpclaim aan de diff of een vastgelegde beslissing. Benoem een afgeleide motivatie als interpretatie. Leg uit welke fout de gekozen oplossing voorkomt met één voorbeeld uit de kast of reis. Meld relevante ontbrekende tests, neveneffecten of open productvragen met hun impact op deze wijziging.

Draai npm run check voor een commitadvies. Bij deels gestagede wijzigingen valideert die run de werkmap. Geef expliciet aan als de beoogde commit afwijkt van de geteste versie. Geef bij ontbrekende Git-basis, andere inhoud of een niet-uitgevoerde vereiste check een voorwaardelijk oordeel. Laat bestanden, index, commits en remote intact. Bij een zuivere uitleg van een stap mag je recente logs voor exact dezelfde inhoud aanhalen; vermeld wanneer je geen nieuwe run deed.

Antwoord in maximaal circa 150 woorden met deze vijf regels:
- **Wijziging** — story/BR, gebruikersgedrag en relevante bestanden.
- **Waarom** — concrete ontwerpkeuze en gevolg, met een klein voorbeeld.
- **Bewijs** — commando, uitslag en één belangrijke assertion.
- **Open** — blokkade, onzekerheid of resterende vraag, met impact.
- **Commitadvies** — klaar, eerst aanpassen of onvoldoende bewijs, met één reden. Ilise beslist.

Een onbeantwoorde vraag over gedeelde outfits blokkeert een geïsoleerde test voor de paklijst alleen als die diff ook delen raakt. Keur nooit goed op basis van alleen testnamen, de implementatiesamenvatting of een eerder groen resultaat voor andere code.

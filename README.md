# Wardrobe · starten in Visual Studio

Dit is een repository-startpakket voor de digitale kleerkast. Open docs/product.md voor scope, bevestigde regels en open vragen. De projectnaam is voorlopig.

## Eenmalig op Windows en Azure DevOps

1. Gebruik een Azure DevOps-project met **Azure Repos Git**. Kies bij een nieuw project het Agile-proces als je met *User Stories* wilt werken. Open Repos, initialiseer een lege repo eventueel met een README en kopieer de HTTPS-clone-URL.
2. Kies in Visual Studio **Git > Clone Repository** en clone met je Azure-account. Pak dit pakket apart uit. Kopieer de inhoud van de map wardrobe naar de root van je clone, inclusief .github en .gitignore. Voeg bij bestaande bestanden de inhoud bewust samen. Open die root via **File > Open > Folder**.
3. Gebruik Node.js 24 LTS en een recente Visual Studio 2026 met GitHub Copilot en aangemelde Copilot-account. Versie 18.11 documenteert ook projectskills. Voer in de terminal vanuit de root uit:

   ```powershell
   node --version
   npm ci
   npm run check
   ```

4. Open Copilot Chat, selecteer **Wardrobe Engineer** in de agentkiezer en probeer de onderstaande prompts. Als de agent ontbreekt, controleer de geopende root, de IDE-versie en het pad .github/agents/wardrobe-engineer.agent.md. Controleer of de actieve skill in de chat zichtbaar is. Bij ontbrekende skillondersteuning kun je het bijbehorende SKILL.md expliciet laten lezen. Sta terminalgebruik toe als je de agent tests wilt laten uitvoeren.
5. Beoordeel de initiële bestanden in **Git Changes**, commit de goedgekeurde basis en push naar je eigen Azure Repo. Bij een al beveiligde main gebruik je een aparte branch en een PR. De agent commit alleen na jouw concrete opdracht.
6. Kies **Pipelines > New pipeline > Azure Repos Git > jouw repo > Existing Azure Pipelines YAML file**, selecteer de branch met het bestand en /azure-pipelines.yml. Start één handmatige run. Hiervoor heeft de organisatie een beschikbare Microsoft-hosted Linux-agent nodig of pas de pool aan voor een eigen Linux-agent met Node-ondersteuning.
7. Kies **Repos > Branches > main > Branch policies > Build validation > +**. Selecteer de pipeline, **Automatic** en **Required**. Test met een conceptwijziging via een gewone PR naar main. De YAML gebruikt trigger: none zodat een push naar dezelfde storybranch geen tweede CI-run start naast PR-validatie.

## Dagelijks werken

Koppel je Azure Boards-story aan de branch of PR. Mogelijke branchnamen zijn stories/story123-outfit-kopieren en bugs/bug124-dubbel-kledingstuk. Houd criteria bij de story en permanente productbeslissingen in docs/product.md. Laat elke story eindigen in een reviewbare wijziging.

- Modelleren: “Gebruik modelleer-regel voor BR-08. Toon het verschil tussen de identiteit van een bijgewerkte en een nieuwe outfit. Geef twee acceptatievoorbeelden en houd de code ongemoeid.”
- Implementeren: “Gebruik bouw-en-test voor deze bevestigde story. Schrijf eerst een test voor het foutgevoelige scenario, implementeer de regel en voer npm run check uit.”
- Beslissen: “Gebruik commit-uitleg op mijn huidige wijzigingen. Leg me in maximaal 150 woorden uit wat ik ga committen, waarom deze keuze gemaakt is en welk gedrag de tests bewijzen.”

## Wat de voorbeeldcode bewijst

De pure functie in src/travel/packing-list.ts combineert de kledingstuk-ID's uit de gekozen reisoutfits. tests/packing-list.test.mjs bevat drie uitvoerbare voorbeelden. npm run check controleert de TypeScript-bron en draait de Node-tests. Azure publiceert dezelfde suite als JUnit. De complete wishlist, planner en frontend staan nog op de backlog.

## Latere overdracht aan Claude

Geef Claude de relevante story, een schermreferentie, het contract van de use-case en de acceptatietests. Laat de UI bij BR-08 na de popup de expliciete update- of creatieactie aanroepen. Beslis de gevolgen voor bestaande planningen eerst met de producteigenaar. Voeg dan een interactietest per knop en een integratietest tussen UI en use-case toe.

## Documentatie

- [Microsoft over Copilot-agents in Visual Studio](https://learn.microsoft.com/visualstudio/ide/copilot-specialized-agents)
- [Visual Studio 2026 release notes met projectskills](https://learn.microsoft.com/visualstudio/releases/2026/release-notes-v18.11)
- [Azure Repos branch policies](https://learn.microsoft.com/azure/devops/repos/git/branch-policies)
